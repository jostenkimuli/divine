import assert from "node:assert/strict";
import test from "node:test";

process.env.ENCRYPTION_KEY = "a".repeat(64);

const {
  decryptSensitive,
  encryptSensitive,
  generateToken,
  hashPassword,
  hashToken,
  verifyPassword,
} = await import("../src/lib/crypto.ts");

test("password hashes verify correctly and reject wrong passwords", () => {
  const hash = hashPassword("CorrectHorseBatteryStaple");
  assert.match(hash, /^scrypt\$/);
  assert.equal(verifyPassword("CorrectHorseBatteryStaple", hash), true);
  assert.equal(verifyPassword("wrong-password", hash), false);
});

test("session tokens are stored as SHA-256 hashes", () => {
  const token = generateToken();
  assert.equal(hashToken(token), hashToken(token));
  assert.notEqual(token, hashToken(token));
  assert.equal(hashToken(token).length, 64);
});

test("sensitive values round-trip through authenticated encryption", () => {
  const encrypted = encryptSensitive("+256712345678");
  assert.notEqual(encrypted, "+256712345678");
  assert.equal(decryptSensitive(encrypted), "+256712345678");
});

test("tampered ciphertext is rejected", () => {
  const encrypted = encryptSensitive("confidential");
  const parts = encrypted.split(":");
  parts[3] = `${parts[3]}AA`;
  assert.throws(() => decryptSensitive(parts.join(":")));
});
