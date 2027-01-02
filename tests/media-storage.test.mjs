import assert from "node:assert/strict";
import { mkdtemp, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const { storeObject, readObject, deleteObject } = await import("../src/lib/media/storage.ts");

const ENV_KEYS = ["MEDIA_DRIVER", "MEDIA_ROOT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"];

function saveEnv() {
  return Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));
}

function restoreEnv(saved) {
  for (const [key, value] of Object.entries(saved)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

test("local media storage works even when placeholder S3_BUCKET is present in .env", async () => {
  const saved = saveEnv();
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "adwmi-media-"));
  const objectKey = "2027-01/test-image.png";
  const payload = Buffer.from("fake-png-bytes");

  try {
    // Reproduces .env copied from old .env.example: MEDIA_DRIVER=local plus S3_BUCKET placeholder and empty keys.
    process.env.MEDIA_DRIVER = "local";
    process.env.MEDIA_ROOT = tempDir;
    process.env.S3_BUCKET = "adwmi-media";
    process.env.S3_ACCESS_KEY_ID = "";
    process.env.S3_SECRET_ACCESS_KEY = "";

    await storeObject(objectKey, payload, "image/png");
    const fileStat = await stat(path.join(tempDir, "2027-01", "test-image.png"));
    assert.equal(fileStat.isFile(), true);

    const read = await readObject(objectKey);
    assert.ok(read);
    assert.equal(read.body.toString(), payload.toString());

    assert.equal(await readObject("2027-01/missing.png"), null);

    await deleteObject(objectKey);
    assert.equal(await readObject(objectKey), null);

    // Invalid keys are rejected (no path traversal).
    await assert.rejects(() => storeObject("../escape.png", payload, "image/png"));
  } finally {
    restoreEnv(saved);
    await rm(tempDir, { recursive: true, force: true });
  }
});
