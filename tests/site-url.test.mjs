import assert from "node:assert/strict";
import test from "node:test";

const { resolvePublicSiteOrigin, eventRegistrationUrl } = await import("../src/lib/site-url.ts");

function headers(map) {
  const lower = Object.fromEntries(Object.entries(map).map(([k, v]) => [k.toLowerCase(), v]));
  return { get: (name) => lower[name.toLowerCase()] ?? null };
}

test("production QR origin uses canonical APP_URL even when request URL and Host are localhost/127.0.0.1", () => {
  const origin = resolvePublicSiteOrigin(
    {
      headers: headers({ host: "127.0.0.1:4000" }),
      requestUrl: "http://localhost:4000/api/public/events/test/qr",
    },
    { NODE_ENV: "production", APP_URL: "https://adwmi.org/" },
  );
  assert.equal(origin, "https://adwmi.org");
});

test("production QR origin ignores localhost APP_URL and derives https domain from proxy headers", () => {
  const origin = resolvePublicSiteOrigin(
    {
      headers: headers({
        host: "127.0.0.1:3000",
        "x-forwarded-host": "www.adwmi.org",
        "x-forwarded-proto": "https",
      }),
      requestUrl: "http://127.0.0.1:3000/api/public/events/test/qr",
    },
    { NODE_ENV: "production", APP_URL: "http://localhost:3000", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" },
  );
  assert.equal(origin, "https://www.adwmi.org");
});

test("production host header alone resolves to https domain when X-Forwarded-Proto is missing", () => {
  const origin = resolvePublicSiteOrigin(
    {
      headers: headers({ host: "adwmi.org" }),
      requestUrl: "http://localhost:3000/events/test",
    },
    { NODE_ENV: "production" },
  );
  assert.equal(origin, "https://adwmi.org");
});

test("local development defaults to http localhost and respects LAN host for phone testing", () => {
  assert.equal(
    resolvePublicSiteOrigin(
      { headers: headers({ host: "localhost:3000" }), requestUrl: "http://localhost:3000/" },
      { NODE_ENV: "development", APP_URL: "http://localhost:3000" },
    ),
    "http://localhost:3000",
  );

  assert.equal(
    resolvePublicSiteOrigin(
      { headers: headers({ host: "192.168.1.50:3000" }), requestUrl: "http://192.168.1.50:3000/" },
      { NODE_ENV: "development", APP_URL: "http://localhost:3000" },
    ),
    "http://192.168.1.50:3000",
  );
});

test("invalid or malicious host headers are ignored and eventRegistrationUrl encodes slug", () => {
  const source = {
    headers: headers({ host: "evil.com/path", "x-forwarded-host": "bad host" }),
    requestUrl: "http://127.0.0.1:3000/api/public/events/x/qr",
  };
  assert.equal(
    resolvePublicSiteOrigin(source, { NODE_ENV: "production", APP_URL: "https://adwmi.org" }),
    "https://adwmi.org",
  );

  assert.equal(
    eventRegistrationUrl("kampala outreach", { headers: headers({ host: "adwmi.org" }) }, { NODE_ENV: "production" }),
    "https://adwmi.org/events/kampala%20outreach#register",
  );
});
