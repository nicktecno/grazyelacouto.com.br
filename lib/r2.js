import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

let r2Client = null;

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
  ).trim().replace(/\/+$/, "");

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return { accountId, accessKeyId, secretAccessKey, bucketName, publicUrl };
}

export function getR2Client() {
  const config = getR2Config();
  if (!config) return null;

  if (!r2Client) {
    r2Client = new S3Client({
      region: "auto",
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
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
    filename,
  };
}
