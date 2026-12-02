import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let r2Client = null;
let r2UploadSigner = null;

function createR2Client(config, options = {}) {
  return new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    ...options,
  });
}

export function getR2Config() {
  const accountId = (
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    process.env.R2_ACCOUNT_ID ||
    ""
  ).trim();
  const accessKeyId = (
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ||
    process.env.R2_ACCESS_KEY_ID ||
    ""
  ).trim();
  const secretAccessKey = (
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ||
    process.env.R2_SECRET_ACCESS_KEY ||
    ""
  ).trim();
  const bucketName = (
    process.env.CLOUDFLARE_R2_BUCKET_NAME ||
    process.env.R2_BUCKET_NAME ||
    "moldes-grazyela"
  ).trim();
  const publicUrl = (
    process.env.CLOUDFLARE_R2_PUBLIC_URL ||
    process.env.R2_PUBLIC_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const digitalBucketName = (process.env.R2_DIGITAL_BUCKET_NAME || "").trim();

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl, digitalBucketName };
}

export function getR2Client() {
  const config = getR2Config();
  if (!config) return null;

  if (!r2Client) {
    r2Client = createR2Client(config);
  }

  return { client: r2Client, config };
}

export async function uploadToR2({ buffer, filename, contentType }) {
  const r2 = getR2Client();
  if (!r2) return null;

  const { client, config } = r2;

  await client.send(
    new PutObjectCommand({
      Bucket: config.bucketName,
      Key: filename,
      Body: buffer,
      ContentType: contentType,
    })
  );

  const fileUrl = config.publicUrl
    ? `${config.publicUrl}/${filename}`
    : `https://${config.bucketName}.${config.accountId}.r2.cloudflarestorage.com/${filename}`;

  return {
    url: fileUrl,
    key: filename,
    filename,
  };
}

export async function getSignedR2UploadUrl({ key, contentType }) {
  const r2 = getR2Client();
  if (!r2) return null;

  const { config } = r2;
  if (!config.digitalBucketName || config.digitalBucketName === config.bucketName) {
    return null;
  }
  if (!r2UploadSigner) {
    r2UploadSigner = createR2Client(config, {
      requestChecksumCalculation: "WHEN_REQUIRED",
    });
  }
  const command = new PutObjectCommand({
    Bucket: config.digitalBucketName,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(r2UploadSigner, command, {
    expiresIn: 300,
    signableHeaders: new Set(["content-type"]),
  });
}

export function extractR2KeyFromUrl(url) {
  if (!url || typeof url !== "string") return null;
  const config = getR2Config();
  if (!config) return null;

  const trimmed = url.trim();
  if (config.publicUrl && trimmed.startsWith(`${config.publicUrl}/`)) {
    return decodeURIComponent(trimmed.slice(config.publicUrl.length + 1));
  }

  const r2EndpointPrefix = `https://${config.bucketName}.${config.accountId}.r2.cloudflarestorage.com/`;
  if (trimmed.startsWith(r2EndpointPrefix)) {
    return decodeURIComponent(trimmed.slice(r2EndpointPrefix.length));
  }

  return null;
}

export async function getSignedR2DownloadUrl({
  key,
  filename,
  storage = "",
  expiresInSeconds = 300,
}) {
  const r2 = getR2Client();
  if (!r2 || !key) return null;

  const { client, config } = r2;
  if (storage && storage !== "r2-digital") {
    throw new Error("Tipo de armazenamento de arquivo inválido.");
  }
  const bucketName = storage === "r2-digital"
    ? config.digitalBucketName
    : config.bucketName;
  if (!bucketName) {
    throw new Error("Bucket privado de arquivos não configurado.");
  }
  const safeDownloadName = String(filename || key.split("/").pop() || "molde.pdf")
    .replace(/["\r\n]/g, "")
    .trim();

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
    ResponseContentDisposition: `attachment; filename="${safeDownloadName}"`,
  });

  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}
