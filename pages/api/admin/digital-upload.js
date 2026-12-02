import crypto from "crypto";
import { isAdminAuthenticated } from "../../../lib/adminAuth";
import { isDatabaseConfigured } from "../../../lib/db";
import { slugify } from "../../../lib/moldesStorage";
import { getSignedR2DownloadUrl, getSignedR2UploadUrl } from "../../../lib/r2";

export default async function handler(req, res) {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado." });
  }

  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    const { key, storage = "" } = req.query;
    if (typeof key !== "string" || !key.startsWith("moldes-arquivos/") ||
      typeof storage !== "string" || (storage && storage !== "r2-digital")) {
      return res.status(400).json({ error: "Chave de arquivo inválida." });
    }

    try {
      const url = await getSignedR2DownloadUrl({ key, storage });
      if (!url) {
        return res.status(503).json({ error: "Cloudflare R2 não configurado." });
      }
      return res.redirect(302, url);
    } catch (err) {
      console.error("Erro ao gerar link de arquivo no R2:", err);
      return res.status(500).json({ error: "Erro ao abrir arquivo no R2." });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  if (process.env.R2_DIRECT_UPLOAD_ENABLED !== "true") {
    return res.status(200).json({ directUpload: false });
  }

  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      error: "Banco de dados não configurado para arquivos protegidos.",
    });
  }

  const { filename } = req.body || {};
  if (typeof filename !== "string") {
    return res.status(400).json({ error: "Nome do arquivo é obrigatório." });
  }
  const match = filename.match(/\.([a-z0-9]+)$/i);
  const extension = match?.[1].toLowerCase();
  if (extension !== "pdf" && extension !== "zip") {
    return res.status(400).json({ error: "Envie um arquivo PDF ou ZIP." });
  }

  const base = slugify(filename.slice(0, -match[0].length)).slice(0, 48) || "molde";
  const key = `moldes-arquivos/${base}-${crypto.randomUUID()}.${extension}`;
  const contentType = extension === "pdf" ? "application/pdf" : "application/zip";

  try {
    const uploadUrl = await getSignedR2UploadUrl({ key, contentType });
    if (!uploadUrl) {
      return res.status(503).json({ error: "Bucket privado do Cloudflare R2 não configurado." });
    }
    return res.status(200).json({ directUpload: true, uploadUrl, key, storage: "r2-digital", contentType });
  } catch (err) {
    console.error("Erro ao autorizar upload no R2:", err);
    return res.status(500).json({ error: "Não foi possível autorizar o upload no R2." });
  }
}
