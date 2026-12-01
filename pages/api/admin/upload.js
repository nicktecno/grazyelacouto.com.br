import fs from "fs";
import path from "path";
import { isAdminAuthenticated } from "../../../lib/adminAuth";
import { slugify } from "../../../lib/moldesStorage";
import { uploadToR2 } from "../../../lib/r2";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "25mb",
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }

  try {
    const { data, filename, scope } = req.body || {};

    if (!data || typeof data !== "string") {
      return res.status(400).json({ error: "Dados do arquivo não fornecidos" });
    }

    // Match base64 data URI format (suporta imagens, PDF e ZIP)
    const matches = data.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      if (
        data.startsWith("http://") ||
        data.startsWith("https://") ||
        data.startsWith("/")
      ) {
        return res.status(200).json({ success: true, url: data, key: "" });
      }
      return res.status(400).json({ error: "Formato de arquivo inválido" });
    }

    const mimeType = matches[1];
    const base64Content = matches[2];
    const buffer = Buffer.from(base64Content, "base64");

    const lowerName = String(filename || "").toLowerCase();
    let ext = "png";
    if (mimeType.includes("pdf") || lowerName.endsWith(".pdf")) ext = "pdf";
    else if (mimeType.includes("zip") || lowerName.endsWith(".zip")) ext = "zip";
    else if (mimeType.includes("jpeg") || mimeType.includes("jpg") || lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) ext = "jpg";
    else if (mimeType.includes("webp") || lowerName.endsWith(".webp")) ext = "webp";
    else if (mimeType.includes("svg") || lowerName.endsWith(".svg")) ext = "svg";
    else if (mimeType.includes("avif") || lowerName.endsWith(".avif")) ext = "avif";
    else if (mimeType.includes("png") || lowerName.endsWith(".png")) ext = "png";

    const cleanBaseName = filename
      ? slugify(path.parse(filename).name).slice(0, 48)
      : "molde";

    const isDigitalFile = ext === "pdf" || ext === "zip" || scope === "digital";
    const prefix = isDigitalFile ? "moldes-arquivos/" : "moldes-imagens/";
    const finalFilename = `${cleanBaseName}-${Date.now()}.${ext}`;
    const objectKey = `${prefix}${finalFilename}`;

    // 1. Upload direto no Cloudflare R2 se configurado
    try {
      const r2Result = await uploadToR2({
        buffer,
        filename: objectKey,
        contentType: mimeType || (ext === "zip" ? "application/zip" : "application/octet-stream"),
      });

      if (r2Result && r2Result.url) {
        return res.status(200).json({
          success: true,
          url: r2Result.url,
          key: r2Result.key || objectKey,
          filename: finalFilename,
          storage: "cloudflare_r2",
        });
      }
    } catch (r2Err) {
      console.warn(
        "Aviso ao enviar para Cloudflare R2, tentando fallback local:",
        r2Err.message
      );
    }

    // 2. Fallback: salvar no disco local
    const uploadsDir = path.join(process.cwd(), "public", "uploads");

    try {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, finalFilename);
      fs.writeFileSync(filePath, buffer);

      return res.status(200).json({
        success: true,
        url: `/uploads/${finalFilename}`,
        key: "",
        filename: finalFilename,
      });
    } catch (fsErr) {
      console.warn(
        "Aviso: Filesystem somente leitura, retornando data URI:",
        fsErr.message
      );
      return res.status(200).json({
        success: true,
        url: data,
        key: "",
        filename: finalFilename,
      });
    }
  } catch (error) {
    console.error("Erro no upload de arquivo:", error);
    return res
      .status(500)
      .json({ error: "Falha ao processar upload", details: error.message });
  }
}
