const crypto = require("node:crypto");
const { loadEnvConfig } = require("@next/env");
const { neon } = require("@neondatabase/serverless");
const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");

function parseEmbeddedFile(url, filename = "") {
  const match = url.match(/^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw new Error("Arquivo incorporado inválido.");
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.toString("base64") !== match[2]) {
    throw new Error("Arquivo incorporado contém base64 inválido.");
  }
  const contentType = match[1].toLowerCase();
  if (!/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(contentType)) {
    throw new Error("Tipo de arquivo incorporado inválido.");
  }
  const extension = filename.match(/\.([a-z0-9]{1,10})$/i)?.[1]?.toLowerCase() ||
    (contentType === "application/pdf" ? "pdf" :
      contentType === "application/zip" || contentType === "application/x-zip-compressed"
        ? "zip" : "bin");
  const hash = crypto.createHash("sha256").update(buffer).digest("hex");
  return { buffer, contentType, key: `moldes-arquivos/migrado-${hash}.${extension}`, hash };
}

async function migrateFiles(files, store) {
  if (!Array.isArray(files)) return { files, changed: false };
  let changed = false;
  const migrated = [];
  for (const file of files) {
    if (!file || typeof file.url !== "string" || !file.url.startsWith("data:")) {
      migrated.push(file);
      continue;
    }
    if (file.key) {
      throw new Error("Arquivo possui uma chave R2 e dados incorporados; revise-o manualmente.");
    }
    const embedded = parseEmbeddedFile(file.url, file.filename || "");
    await store(embedded);
    migrated.push({ ...file, url: "", key: embedded.key, storage: "r2-digital" });
    changed = true;
  }
  return { files: migrated, changed };
}

async function migrateSource(source, store) {
  if (!source || typeof source !== "object") return { source, changed: false };
  let files = source.files;
  let changed = false;
  const legacyEmbedded = typeof source.pdfFile === "string" && source.pdfFile.startsWith("data:");
  if (legacyEmbedded && !(Array.isArray(files) && files.some((f) => f && (f.url || f.key)))) {
    files = [{
      id: "file-1",
      label: "Molde PDF (A4)",
      type: "a4",
      url: source.pdfFile,
      key: "",
      filename: "",
    }];
  }
  const result = await migrateFiles(files, store);
  changed = result.changed || legacyEmbedded;
  if (!changed) return { source, changed: false };
  return {
    source: {
      ...source,
      files: result.files,
      ...(legacyEmbedded ? { pdfFile: "" } : {}),
    },
    changed: true,
  };
}

async function migrateCatalog(data, store) {
  const root = await migrateSource(data, store);
  let changed = root.changed;
  let result = root.source;
  if (Array.isArray(data.variations)) {
    const variations = [];
    for (const variation of data.variations) {
      const migrated = await migrateSource(variation, store);
      variations.push(migrated.source);
      changed = changed || migrated.changed;
    }
    if (changed) result = { ...result, variations };
  }
  return { data: result, changed };
}

async function migrateDatabase(sql, store, apply) {
  let catalogCount = 0;
  let orderCount = 0;
  let cursor = "";
  while (true) {
    const rows = await sql`SELECT id, data FROM moldes_catalog WHERE id > ${cursor} ORDER BY id LIMIT 1`;
    if (!rows.length) break;
    const row = rows[0];
    cursor = row.id;
    const result = await migrateCatalog(row.data, store);
    if (!result.changed) continue;
    if (apply) {
      const updated = await sql`
        UPDATE moldes_catalog SET data = ${JSON.stringify(result.data)}::jsonb, updated_at = NOW()
        WHERE id = ${row.id} AND data = ${JSON.stringify(row.data)}::jsonb RETURNING id
      `;
      if (!updated.length) throw new Error(`Catálogo ${row.id} alterado durante a migração; execute novamente.`);
    }
    catalogCount++;
  }

  cursor = "";
  while (true) {
    const rows = await sql`SELECT id, files FROM order_items WHERE id > ${cursor} ORDER BY id LIMIT 1`;
    if (!rows.length) break;
    const row = rows[0];
    cursor = row.id;
    const result = await migrateFiles(row.files, store);
    if (!result.changed) continue;
    if (apply) {
      const updated = await sql`
        UPDATE order_items SET files = ${JSON.stringify(result.files)}::jsonb
        WHERE id = ${row.id} AND files = ${JSON.stringify(row.files)}::jsonb RETURNING id
      `;
      if (!updated.length) throw new Error(`Item ${row.id} alterado durante a migração; execute novamente.`);
    }
    orderCount++;
  }
  return { catalogCount, orderCount };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some((arg) => arg !== "--apply") || args.length > 1) {
    throw new Error("Uso: node scripts/migrate-moldes-r2.cjs [--apply]");
  }
  const apply = args.includes("--apply");
  loadEnvConfig(process.cwd());
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.R2_DIGITAL_BUCKET_NAME;
  const oldBucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME || process.env.R2_BUCKET_NAME || "moldes-grazyela";
  if (!databaseUrl) throw new Error("Configure DATABASE_URL para acessar o banco correto.");
  if (apply && (!accountId || !accessKeyId || !secretAccessKey || !bucketName || bucketName === oldBucketName)) {
    throw new Error("Configure as credenciais R2 e um R2_DIGITAL_BUCKET_NAME privado e separado.");
  }

  const sql = neon(databaseUrl);
  const client = apply ? new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  }) : null;
  const saved = new Set();
  const store = async (embedded) => {
    if (saved.has(embedded.key)) return;
    if (apply) {
      let existing;
      try {
        existing = await client.send(new GetObjectCommand({ Bucket: bucketName, Key: embedded.key }));
      } catch (err) {
        if (err.$metadata?.httpStatusCode !== 404) throw err;
      }
      if (!existing) {
        await client.send(new PutObjectCommand({
          Bucket: bucketName,
          Key: embedded.key,
          Body: embedded.buffer,
          ContentType: embedded.contentType,
        }));
        existing = await client.send(new GetObjectCommand({ Bucket: bucketName, Key: embedded.key }));
      }
      const bytes = await existing.Body.transformToByteArray();
      const actualHash = crypto.createHash("sha256").update(bytes).digest("hex");
      if (actualHash !== embedded.hash) throw new Error("Verificação de integridade do R2 falhou.");
    }
    saved.add(embedded.key);
  };

  console.log(apply ? "Migrando arquivos incorporados..." : "Simulação: nenhum dado será alterado.");
  const { catalogCount, orderCount } = await migrateDatabase(sql, store, apply);
  console.log(`Catálogo: ${catalogCount}; itens de pedidos: ${orderCount}; arquivos distintos: ${saved.size}.`);
  if (apply) {
    console.log("Migração concluída. Execute novamente uma simulação para identificar alterações concorrentes.");
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error("Migração interrompida:", err.message);
    process.exitCode = 1;
  });
}

module.exports = { parseEmbeddedFile, migrateFiles, migrateSource, migrateCatalog, migrateDatabase };
