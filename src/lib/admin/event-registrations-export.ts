import { buildXlsx, type XlsxCellValue } from "@/lib/excel/xlsx";
import { normalizeRegistrationFields } from "@/lib/validation";
import {
  collectCustomColumns,
  eventRegistrationExportFilename,
  formatCustomAnswer,
  formatRegistrationDate,
  registrationStatusLabel,
  type EventRegistrationItem,
} from "@/lib/admin/event-registrations";

export const XLSX_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const BASE_HEADERS = [
  "Event",
  "Name",
  "Phone",
  "WhatsApp Number",
  "Email",
  "Place of Residence",
  "Status",
  "Registered At",
] as const;

const BASE_WIDTHS = [30, 26, 18, 18, 30, 24, 15, 21];

function uniqueLabel(base: string, usedLower: Set<string>): string {
  let label = base;
  let suffix = 2;
  while (usedLower.has(label.toLowerCase())) {
    label = `${base} (${suffix})`;
    suffix += 1;
  }
  usedLower.add(label.toLowerCase());
  return label;
}

export function buildEventRegistrationsXlsx({
  eventTitle,
  eventSlug,
  registrationFields,
  registrations,
  now,
}: {
  eventTitle: string;
  eventSlug: string;
  registrationFields: unknown;
  registrations: EventRegistrationItem[];
  now?: Date;
}): { bytes: Uint8Array; filename: string; headers: string[] } {
  const normalizedFields = normalizeRegistrationFields(registrationFields);
  const customColumns = collectCustomColumns(normalizedFields, registrations);

  const usedLower = new Set<string>(BASE_HEADERS.map((header) => header.toLowerCase()));
  const customHeaders = customColumns.map((column) =>
    uniqueLabel(column.label, usedLower),
  );
  const headers = [...BASE_HEADERS, ...customHeaders];

  const rows: XlsxCellValue[][] = registrations.map((row) => [
    eventTitle,
    row.name,
    row.phone ?? "",
    row.whatsappNumber ?? "",
    row.email ?? "",
    row.placeOfResidence ?? "",
    registrationStatusLabel(row.status),
    row.createdAt ? formatRegistrationDate(row.createdAt) : "",
    ...customColumns.map((column) => formatCustomAnswer(row.customAnswers[column.key])),
  ]);

  const columnWidths = [...BASE_WIDTHS, ...customColumns.map(() => 24)];

  return {
    bytes: buildXlsx({
      sheetName: eventTitle,
      headers,
      rows,
      columnWidths,
    }),
    filename: eventRegistrationExportFilename(eventSlug, now),
    headers,
  };
}
