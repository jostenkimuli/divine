import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const SCRYPT_KEY_LENGTH = 64;
const ENCRYPTION_PREFIX = "adwmi-v1";

export function generateToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, stored: string) {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const [, salt, expectedHex] = parts;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function getEncryptionKey() {
  const configured = process.env.ENCRYPTION_KEY;
  if (configured && /^[0-9a-fA-F]{64}$/.test(configured)) {
    return Buffer.from(configured, "hex");
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("ENCRYPTION_KEY must be a 64-character hex string in production.");
  }

  const fallback = process.env.AUTH_SECRET ?? "adwmi-local-development-only-change-me";
  return createHash("sha256").update(fallback).digest();
}

export class EncryptionUnavailableError extends Error {}

export function encryptSensitive(value: string) {
  if (!value) {
    return value;
  }

  let key: Buffer;
  try {
    key = getEncryptionKey();
  } catch {
    throw new EncryptionUnavailableError("Encryption is not configured.");
  }

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    ENCRYPTION_PREFIX,
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(":");
}

export function decryptSensitive(value: string | null | undefined) {
  if (!value) {
    return value ?? null;
  }

  const parts = value.split(":");
  if (parts.length !== 4 || parts[0] !== ENCRYPTION_PREFIX) {
    return value;
  }

  let key: Buffer;
  try {
    key = getEncryptionKey();
  } catch {
    throw new EncryptionUnavailableError("Decryption is not configured.");
  }

  const [, ivPart, tagPart, ciphertextPart] = parts;
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(ivPart, "base64url"));
  decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertextPart, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

export function generateNumericCode(length = 8) {
  return randomUUID().replaceAll("-", "").slice(0, length).toUpperCase();
}
