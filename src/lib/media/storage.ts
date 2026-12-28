import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { GetObjectCommand, PutObjectCommand, DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";

const LOCAL_ROOT = process.env.MEDIA_ROOT
  ? path.resolve(process.env.MEDIA_ROOT)
  : path.join(process.cwd(), ".data", "uploads");
const SAFE_KEY = /^[a-zA-Z0-9/_-]+\.[a-zA-Z0-9]+$/;

let s3Client: S3Client | undefined;

function getS3Config() {
  const bucket = process.env.S3_BUCKET;
  const region = process.env.S3_REGION ?? "us-east-1";
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;

  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error("S3 media storage is not configured.");
  }

  return { bucket, region, accessKeyId, secretAccessKey };
}

function getClient() {
  if (!s3Client) {
    const config = getS3Config();
    s3Client = new S3Client({
      region: config.region,
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "1",
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }
  return s3Client;
}

function shouldUseS3() {
  return process.env.MEDIA_DRIVER === "s3" || Boolean(process.env.S3_BUCKET);
}

function localPath(objectKey: string) {
  if (!SAFE_KEY.test(objectKey) || objectKey.includes("..")) {
    throw new Error("Invalid media object key.");
  }
  return path.join(LOCAL_ROOT, ...objectKey.split("/"));
}

export async function storeObject(objectKey: string, body: Uint8Array, contentType: string) {
  if (shouldUseS3()) {
    await getClient().send(
      new PutObjectCommand({
        Bucket: getS3Config().bucket,
        Key: objectKey,
        Body: body,
        ContentType: contentType,
        CacheControl: "private, max-age=0, no-store",
      }),
    );
    return;
  }

  const target = localPath(objectKey);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
}

export async function readObject(objectKey: string) {
  if (shouldUseS3()) {
    const result = await getClient().send(
      new GetObjectCommand({ Bucket: getS3Config().bucket, Key: objectKey }),
    );
    if (!result.Body) return null;
    return {
      body: Buffer.from(await result.Body.transformToByteArray()),
      contentType: result.ContentType ?? null,
    };
  }

  try {
    return { body: await readFile(localPath(objectKey)), contentType: null };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function deleteObject(objectKey: string) {
  if (shouldUseS3()) {
    await getClient().send(
      new DeleteObjectCommand({ Bucket: getS3Config().bucket, Key: objectKey }),
    );
    return;
  }

  try {
    await unlink(localPath(objectKey));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}
