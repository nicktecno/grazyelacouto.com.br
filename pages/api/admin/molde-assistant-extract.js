import { isAdminAuthenticated } from "../../../lib/adminAuth";
import { extractManyUploads } from "../../../lib/ai/extractUploadText";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "25mb",
    },
  },
};

function decodeDataUri(data, filename) {
  if (!data || typeof data !== "string") return null;
  if (
    data.startsWith("http://") ||
    data.startsWith("https://") ||
    data.startsWith("/")
  ) {
    return null;
  }
  const matches = data.match(/^data:([^;]+);base64,(.+)$/);
  if (matches && matches.length === 3) {
    return Buffer.from(matches[2], "base64");
  }
  if (/^[A-Za-z0-9+/=\s]+$/.test(data) && data.length > 80) {
    try {
      return Buffer.from(data.replace(/\s/g, ""), "base64");
    } catch {
      return null;
    }
  }
  if (data.length < 500_000 && !data.includes(" ")) {
    try {
      return Buffer.from(data, "base64");
    } catch {
      // noop
    }
  }
  void filename;
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }

  try {
    const { files } = req.body || {};
    if (!Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: "Nenhum arquivo enviado." });
    }
    if (files.length > 8) {
      return res.status(400).json({ error: "Máximo de 8 arquivos por vez." });
    }

    const normalized = [];
    for (const f of files) {
      const filename = String(f?.filename || "arquivo").slice(0, 200);
      const buffer = decodeDataUri(f?.data, filename);
      if (!buffer || buffer.length === 0) continue;
      if (buffer.length > 20 * 1024 * 1024) {
        return res.status(400).json({
          error: `Arquivo "${filename}" excede 20 MB.`,
        });
      }
      normalized.push({ filename, buffer });
    }

    if (!normalized.length) {
      return res.status(400).json({
        error: "Não foi possível ler os arquivos (use base64 ou data URI).",
      });
    }

    const { combinedText, fileNames } = await extractManyUploads(normalized);

    return res.status(200).json({
      success: true,
      fileNames,
      extractedText: combinedText,
    });
  } catch (err) {
    console.error("molde-assistant-extract:", err);
    return res.status(500).json({
      success: false,
      error: String(err?.message || err).slice(0, 300),
    });
  }
}