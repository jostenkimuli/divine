import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { inflateRawSync } from "node:zlib";

const root = process.cwd();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const base = path.join(root, "src", specifier.slice(2));
      for (const candidate of [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
        try {
          return nextResolve(pathToFileURL(candidate).href, context);
        } catch {
          // try next candidate
        }
      }
    }
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (
        (specifier.startsWith("./") || specifier.startsWith("../")) &&
        context.parentURL?.startsWith("file:")
      ) {
        return nextResolve(new URL(`${specifier}.ts`, context.parentURL).href, context);
      }
      throw error;
    }
  },
});

const { buildXlsx } = await import("../src/lib/excel/xlsx.ts");
const { buildEventRegistrationsXlsx, XLSX_CONTENT_TYPE } = await import(
  "../src/lib/admin/event-registrations-export.ts"
);
const {
  collectCustomColumns,
  formatCustomAnswer,
  formatRegistrationDate,
  matchesRegistrationQuery,
  toEventRegistrationItem,
} = await import("../src/lib/admin/event-registrations.ts");

function crc32Reference(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function unzipVerified(uint8) {
  const buffer = Buffer.from(uint8.buffer, uint8.byteOffset, uint8.byteLength);
  assert.equal(buffer.readUInt32LE(0), 0x04034b50, "starts with local file header (PK\\x03\\x04)");

  const eocdOffset = buffer.length - 22;
  assert.equal(buffer.readUInt32LE(eocdOffset), 0x06054b50, "EOCD signature present");
  const entryCount = buffer.readUInt16LE(eocdOffset + 10);
  const cdSize = buffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
  assert.equal(cdOffset + cdSize, eocdOffset, "central directory size and offset consistent");

  const entries = new Map();
  let cursor = cdOffset;
  for (let i = 0; i < entryCount; i += 1) {
    assert.equal(buffer.readUInt32LE(cursor), 0x02014b50, "central directory entry signature");
    const method = buffer.readUInt16LE(cursor + 10);
    const expectedCrc = buffer.readUInt32LE(cursor + 16);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const uncompressedSize = buffer.readUInt32LE(cursor + 24);
    const nameLength = buffer.readUInt16LE(cursor + 28);
    const extraLength = buffer.readUInt16LE(cursor + 30);
    const commentLength = buffer.readUInt16LE(cursor + 32);
    const localOffset = buffer.readUInt32LE(cursor + 42);
    const name = buffer.subarray(cursor + 46, cursor + 46 + nameLength).toString("utf8");

    assert.equal(buffer.readUInt32LE(localOffset), 0x04034b50, `local header for ${name}`);
    const localNameLength = buffer.readUInt16LE(localOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
    assert.equal(method, 8, `${name} uses deflate`);
    const content = inflateRawSync(compressed);
    assert.equal(content.length, uncompressedSize, `${name} uncompressed size matches`);
    assert.equal(crc32Reference(content), expectedCrc, `${name} CRC32 matches`);
    entries.set(name, content.toString("utf8"));

    cursor += 46 + nameLength + extraLength + commentLength;
  }
  assert.equal(cursor, eocdOffset, "central directory walk ends at EOCD");
  return entries;
}

test("buildXlsx produces a valid 6-part Open XML zip with CRCs, styles, and frozen header", () => {
  const bytes = buildXlsx({
    sheetName: "Attendees",
    headers: ["Name", "Count"],
    rows: [["Jane", 3]],
  });
  assert.ok(bytes instanceof Uint8Array);
  const parts = unzipVerified(bytes);
  assert.deepEqual([...parts.keys()].sort(), [
    "[Content_Types].xml",
    "_rels/.rels",
    "xl/_rels/workbook.xml.rels",
    "xl/styles.xml",
    "xl/workbook.xml",
    "xl/worksheets/sheet1.xml",
  ]);
  assert.match(parts.get("[Content_Types].xml"), /spreadsheetml\.sheet\.main\+xml/);
  assert.match(parts.get("xl/workbook.xml"), /<sheet name="Attendees" sheetId="1" r:id="rId1"\/>/);
  const sheet = parts.get("xl/worksheets/sheet1.xml");
  assert.match(sheet, /<dimension ref="A1:B2"\/>/);
  assert.match(sheet, /<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"\/>/);
  assert.match(sheet, /<c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">Name<\/t><\/is><\/c>/);
  assert.match(sheet, /<c r="B2"><v>3<\/v><\/c>/);
});

test("buildXlsx stores formula-like strings as literal inlineStr text and escapes XML", () => {
  const malicious = [
    "=SUM(A1:A2)",
    "+1+1",
    "-2+3",
    "@SUM(A1)",
    "=HYPERLINK(\"http://evil.example\",\"click\")",
  ];
  const bytes = buildXlsx({
    sheetName: "Worship & Prayer: Live/Stream [Test] *Very Long Sheet Name*",
    headers: ["Formula", "Markup & text", "Numbers", "Boolean"],
    rows: [
      [malicious[0], 'Tom & Jerry <script>"q"</script> \'ok\'', 42, true],
      [malicious[1], "line1\nline2", NaN, false],
      [malicious[2], "ctrl\u0000\u0007end", -12.5, null],
      [malicious[3], "", undefined, ""],
      [malicious[4], "trailing  spaces  ", 0, undefined],
    ],
    columnWidths: [999, -5],
  });
  const parts = unzipVerified(bytes);
  const sheet = parts.get("xl/worksheets/sheet1.xml");
  const workbook = parts.get("xl/workbook.xml");

  // Never a formula tag anywhere in the sheet
  assert.equal(sheet.includes("<f>"), false);
  assert.equal(sheet.includes("<f "), false);

  for (const text of malicious) {
    const escaped = text.replaceAll('"', "&quot;");
    assert.ok(
      sheet.includes(`<is><t xml:space="preserve">${escaped}</t></is>`),
      `literal text present for ${text}`,
    );
    // Must be inside t="inlineStr" cell, not plain <v>
    assert.ok(
      sheet.includes(`t="inlineStr"><is><t xml:space="preserve">${escaped}</t></is></c>`),
      `inlineStr cell for ${text}`,
    );
  }

  assert.ok(sheet.includes("Tom &amp; Jerry &lt;script&gt;&quot;q&quot;&lt;/script&gt; &apos;ok&apos;"));
  assert.equal(sheet.includes("<script>"), false);
  assert.ok(sheet.includes("ctrlend"), "control characters stripped");
  assert.ok(sheet.includes('<c r="C2"><v>42</v></c>'), "finite number stored numerically");
  assert.ok(sheet.includes('<c r="C3" t="inlineStr"><is><t xml:space="preserve">NaN</t></is></c>'), "NaN stored as text");
  assert.ok(sheet.includes('<c r="C4"><v>-12.5</v></c>'), "negative number stored numerically");
  assert.ok(sheet.includes(">Yes</t>"), "boolean true -> Yes");
  assert.ok(sheet.includes(">No</t>"), "boolean false -> No");
  assert.ok(sheet.includes('width="60"'), "column widths clamped to max 60");

  const nameMatch = workbook.match(/<sheet name="([^"]+)" /);
  assert.ok(nameMatch, "sheet element present");
  assert.ok(nameMatch[1].includes("&amp;"), "sheet name XML-escaped");
  const decodedName = nameMatch[1]
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
  assert.ok(decodedName.length <= 31, `decoded sheet name <= 31 chars (got ${decodedName.length}: ${decodedName})`);
  assert.equal(/[\[\]:*?/\\]/.test(decodedName), false, "no invalid sheet-name characters");
});

test("buildXlsx column references advance past Z", () => {
  const headers = Array.from({ length: 28 }, (_, index) => `H${index + 1}`);
  const bytes = buildXlsx({ headers, rows: [headers.map((_, index) => `v${index}`)] });
  const sheet = unzipVerified(bytes).get("xl/worksheets/sheet1.xml");
  assert.ok(sheet.includes('r="Z1"'));
  assert.ok(sheet.includes('r="AA1"'));
  assert.ok(sheet.includes('r="AB1"'));
  assert.ok(sheet.includes('r="AB2"'));
  assert.ok(sheet.includes('<dimension ref="A1:AB2"/>'));
});

test("buildEventRegistrationsXlsx exports clean columns, custom labels, and safe filename", () => {
  const eventId = "11111111-2222-4333-8444-555555555555";
  const registrationId = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
  const registrationFields = [
    { key: "bringing_guests", label: "Bringing guests?", type: "checkbox", required: false },
    { key: "tshirt_size", label: "T-shirt size", type: "select", options: ["S", "M", "L"] },
    { key: "vip_note", label: "Name", type: "text" },
  ];

  const rawRow = {
    id: registrationId,
    eventId,
    memberId: "99999999-8888-4777-8666-555555555555",
    name: "Auma Grace",
    email: "grace@example.org",
    phone: "+256700000001",
    whatsappNumber: "+256700000002",
    placeOfResidence: "Mbarara",
    status: "attended",
    createdAt: new Date("2027-01-01T21:30:00.000Z"), // 00:30 next day in Africa/Kampala (UTC+3)
    customAnswers: {
      bringing_guests: true,
      tshirt_size: "L",
      vip_note: "=SUM(1,2)",
      dietary_notes: "No nuts",
    },
  };

  const item = toEventRegistrationItem(
    {
      ...rawRow,
      createdAt: rawRow.createdAt.toISOString(),
      updatedAt: "2027-01-01T20:00:00.000Z",
    },
    true,
  );

  const { bytes, filename, headers } = buildEventRegistrationsXlsx({
    eventTitle: 'New Year "Glory" & Praise',
    eventSlug: "new-year-glory-2027",
    registrationFields,
    registrations: [item],
    now: new Date("2027-01-02T05:00:00.000Z"),
  });

  assert.equal(filename, "new-year-glory-2027-registrations-2027-01-02.xlsx");
  assert.equal(XLSX_CONTENT_TYPE, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

  assert.deepEqual(headers.slice(0, 8), [
    "Event",
    "Name",
    "Phone",
    "WhatsApp Number",
    "Email",
    "Place of Residence",
    "Status",
    "Registered At",
  ]);
  assert.ok(headers.includes("Bringing guests?"));
  assert.ok(headers.includes("T-shirt size"));
  assert.ok(headers.includes("Dietary notes"), "extra answer keys appended");
  assert.ok(headers.includes("Name (2)"), "colliding custom label deduplicated");

  for (const forbidden of ["ID", "Id", "Event ID", "Event Id", "Member ID", "Member Id"]) {
    assert.equal(headers.includes(forbidden), false, `must not export ${forbidden} column`);
  }

  const parts = unzipVerified(bytes);
  const sheet = parts.get("xl/worksheets/sheet1.xml");
  const workbook = parts.get("xl/workbook.xml");

  assert.equal(sheet.includes(registrationId), false, "registration UUID never written to sheet");
  assert.equal(sheet.includes(eventId), false, "event UUID never written to sheet");
  assert.equal(sheet.includes("99999999-8888"), false, "member UUID never written to sheet");
  assert.ok(sheet.includes("New Year &quot;Glory&quot; &amp; Praise"));
  assert.ok(sheet.includes("<t xml:space=\"preserve\">Attended</t>"), "status label humanized");
  assert.ok(/2 Jan 2027.*00:30/.test(sheet), "Kampala UTC+3 time and date rollover used");
  assert.ok(sheet.includes('<t xml:space="preserve">=SUM(1,2)</t>'), "formula-like answer stored as literal text");
  assert.equal(sheet.includes("<f>"), false);
  assert.ok(workbook.includes('name="New Year &quot;Glory&quot; &amp; Praise"'));
});

test("toEventRegistrationItem never leaks sensitive fields when revealSensitive is false", () => {
  const serialized = {
    id: "11111111-2222-4333-8444-555555555555",
    eventId: "22222222-3333-4444-8555-666666666666",
    name: "Kintu John",
    email: "john@example.org",
    phone: "adwmi-v1:iv:tag:cipher",
    whatsappNumber: "decrypted-wa",
    placeOfResidence: "Gulu",
    customAnswers: { tshirt_size: "M" },
    status: "registered",
    createdAt: "2027-01-01T10:00:00.000Z",
  };
  const hidden = toEventRegistrationItem(serialized, false);
  assert.equal(hidden.email, null);
  assert.equal(hidden.phone, null);
  assert.equal(hidden.whatsappNumber, null);
  assert.equal(hidden.placeOfResidence, null);
  assert.deepEqual(hidden.customAnswers, {});
  assert.equal(hidden.name, "Kintu John");
  assert.equal("eventId" in hidden, false, "eventId not needed on client item");
});

test("registration search, custom formatting, and date formatting behave deterministically", () => {
  const row = {
    id: "1",
    name: "Jane Nakitto",
    email: "jane@example.org",
    phone: "+256 772 123456",
    whatsappNumber: null,
    placeOfResidence: "Kampala",
    customAnswers: { bringing_guests: true },
    status: "waitlisted",
    createdAt: "2027-01-01T10:30:00.000Z",
  };
  assert.equal(matchesRegistrationQuery(row, "jane"), true);
  assert.equal(matchesRegistrationQuery(row, "NAKITTO kampala"), true);
  assert.equal(matchesRegistrationQuery(row, "+256 772"), true);
  assert.equal(matchesRegistrationQuery(row, "waitlist"), false, "search matches visible card columns only");
  assert.equal(matchesRegistrationQuery(row, "jane@example"), false, "hidden email is not matched on card search");
  assert.equal(matchesRegistrationQuery(row, "Yes"), false, "hidden custom answers are not matched on card search");
  assert.equal(matchesRegistrationQuery(row, "gulu"), false);
  assert.equal(matchesRegistrationQuery(row, "   "), true);

  assert.equal(formatCustomAnswer(false), "No");
  assert.equal(formatCustomAnswer(true), "Yes");
  assert.equal(formatCustomAnswer(null), "");
  assert.equal(formatCustomAnswer(["a", "b"]), "a, b");

  const columns = collectCustomColumns(
    [
      { key: "bringing_guests", label: "Bringing guests?", type: "checkbox" },
      { key: "bringing_guests", label: "Duplicate ignored", type: "checkbox" },
    ],
    [row, { customAnswers: { extra_key: "x" } }],
  );
  assert.deepEqual(columns, [
    { key: "bringing_guests", label: "Bringing guests?", type: "checkbox" },
    { key: "extra_key", label: "Extra key" },
  ]);

  const kampala = formatRegistrationDate("2027-01-01T10:30:00.000Z", "Africa/Kampala");
  assert.ok(/13:30/.test(kampala), `UTC+3 expected in ${kampala}`);
  assert.ok(kampala.includes("2027"));
  assert.equal(formatRegistrationDate(""), "—");
  assert.equal(formatRegistrationDate("not-a-date"), "—");
});
