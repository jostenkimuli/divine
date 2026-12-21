import assert from "node:assert/strict";
import test from "node:test";

const {
  contactSubmissionSchema,
  loginSchema,
  newsletterSubscriptionSchema,
  prayerRequestSchema,
} = await import("../src/lib/validation.ts");

test("contact submissions require consent and a meaningful message", () => {
  assert.equal(
    contactSubmissionSchema.safeParse({
      name: "Test User",
      email: "",
      phone: "",
      subject: "Hello",
      message: "A sufficiently detailed message.",
      consent: true,
    }).success,
    true,
  );

  assert.equal(
    contactSubmissionSchema.safeParse({
      name: "T",
      subject: "Hi",
      message: "short",
      consent: false,
    }).success,
    false,
  );
});

test("prayer requests require contact details when a reply is requested", () => {
  const base = {
    requestText: "Please pray for our family during this season.",
    consent: true,
  };

  assert.equal(
    prayerRequestSchema.safeParse({ ...base, contactMethod: "none", contactValue: "" }).success,
    true,
  );
  assert.equal(
    prayerRequestSchema.safeParse({ ...base, contactMethod: "email", contactValue: "" }).success,
    false,
  );
  assert.equal(
    prayerRequestSchema.safeParse({
      ...base,
      contactMethod: "email",
      contactValue: "not-an-email",
    }).success,
    false,
  );
});

test("newsletter and login schemas reject invalid input", () => {
  assert.equal(newsletterSubscriptionSchema.safeParse({ email: "bad" }).success, false);
  assert.equal(newsletterSubscriptionSchema.safeParse({ email: "a@b.org" }).success, true);
  assert.equal(loginSchema.safeParse({ email: "a@b.org", password: "" }).success, false);
});
