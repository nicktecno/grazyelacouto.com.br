import fs from "fs";
import path from "path";
import { isAdminAuthenticated } from "../../../lib/adminAuth";
import { slugify } from "../../../lib/moldesStorage";
import { uploadToR2 } from "../../../lib/r2";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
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
    const { data, filename } = req.body || {};

    if (!data || typeof data !== "string") {
      return res.status(400).json({ error: "Dados da imagem não fornecidos" });
    }

    // Match base64 data URI format
    const matches = data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      // Se já for uma URL padrão (http ou /images), apenas devolve
      if (data.startsWith("http://") || data.startsWith("https://") || data.startsWith("/")) {
        return res.status(200).json({ success: true, url: data });
      }
      return res.status(400).json({ error: "Formato de imagem inválido" });
    }

    const mimeType = matches[1];
    const base64Content = matches[2];
    const buffer = Buffer.from(base64Content, "base64");

    // Determinar extensão
    let ext = "png";
    if (mimeType.includes("pdf") || (filename && filename.toLowerCase().endsWith(".pdf"))) ext = "pdf";
    else if (mimeType.includes("jpeg") || mimeType.includes("jpg")) ext = "jpg";
    else if (mimeType.includes("webp")) ext = "webp";
    else if (mimeType.includes("svg")) ext = "svg";
    else if (mimeType.includes("avif")) ext = "avif";

    const cleanBaseName = filename
      ? slugify(path.parse(filename).name).slice(0, 40)
      : "molde";

    const finalFilename = `${cleanBaseName}-${Date.now()}.${ext}`;

    // 1. Tentar upload direto no Cloudflare R2 se configurado
    try {
      const r2Result = await uploadToR2({
        buffer,
        filename: finalFilename,
        contentType: mimeType,
      });

      if (r2Result && r2Result.url) {
        return res.status(200).json({
          success: true,
          url: r2Result.url,
          filename: finalFilename,
          storage: "cloudflare_r2",
        });
      }
    } catch (r2Err) {
      console.warn("Aviso ao enviar para Cloudflare R2, tentando fallback local:", r2Err.message);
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
        filename: finalFilename,
      });
    } catch (fsErr) {
      // Em ambientes com filesystem somente-leitura (Vercel Serverless sem blob),
      // retorna o próprio data URL para que a imagem funcione perfeitamente
      console.warn("Aviso: Filesystem somente leitura, retornando data URI:", fsErr.message);
      return res.status(200).json({
        success: true,
        url: data,
        filename: finalFilename,
      });
    }
  } catch (error) {
    console.error("Erro no upload de imagem:", error);
    return res
      .status(500)
      .json({ error: "Falha ao processar upload", details: error.message });
  }
}
