import { getAuthenticatedCustomer } from "../../../lib/customerAuth";
import {
  getOrderItemForCustomer,
  isDatabaseConfigured,
  logCustomerDownload,
} from "../../../lib/db";
import { getMoldes } from "../../../lib/moldesStorage";
import { getEffectiveFiles } from "../../../lib/moldeUtils";
import { extractR2KeyFromUrl, getSignedR2DownloadUrl } from "../../../lib/r2";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { itemId, fileIndex = "0", session_id: sessionId = "" } = req.query;

  if (!itemId || typeof itemId !== "string") {
    return res.status(400).json({ error: "itemId é obrigatório." });
  }

  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      error: "Banco de dados não configurado para downloads protegidos.",
    });
  }

  try {
    const customer = await getAuthenticatedCustomer(req);
    if (!customer && !sessionId) {
      const params = new URLSearchParams({
        downloadItemId: itemId,
        downloadFileIndex:
          typeof fileIndex === "string" ? fileIndex : "0",
      });
      res.setHeader("Cache-Control", "no-store");
      return res.redirect(302, `/minha-conta?${params.toString()}`);
    }

    const item = await getOrderItemForCustomer({
      orderItemId: itemId,
      customerId: customer?.id || "",
      customerEmail: customer?.email || "",
      stripeSessionId: typeof sessionId === "string" ? sessionId : "",
    });

    if (!item) {
      return res.status(403).json({
        error:
          "Você não tem permissão para baixar este arquivo ou o pedido ainda não foi confirmado.",
      });
    }

    let files = Array.isArray(item.files) ? item.files : [];

    // Fallback: se o pedido antigo não tinha files snapshot, busca do catálogo atual
    if (files.length === 0 && item.molde_id) {
      const moldes = await getMoldes();
      const molde = moldes.find((m) => m.id === item.molde_id);
      if (molde) {
        const variation = item.variation_id
          ? (molde.variations || []).find((v) => v.id === item.variation_id)
          : null;
        files = getEffectiveFiles(molde, variation);
      }
    }

    const idx = Math.max(0, parseInt(String(fileIndex), 10) || 0);
    const targetFile = files[idx] || files[0];

    if (!targetFile || (!targetFile.key && !targetFile.url)) {
      return res.status(404).json({
        error: "Arquivo digital não encontrado para este item.",
      });
    }

    let embeddedFile = null;
    if (!targetFile.key && targetFile.url?.startsWith("data:")) {
      const match = targetFile.url.match(
        /^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/
      );
      if (!match) {
        console.error("Arquivo digital incorporado inválido:", item.id);
        return res.status(500).json({ error: "Arquivo digital inválido." });
      }

      const buffer = Buffer.from(match[2], "base64");
      if (buffer.toString("base64") !== match[2]) {
        console.error("Arquivo digital incorporado inválido:", item.id);
        return res.status(500).json({ error: "Arquivo digital inválido." });
      }

      const mimeType = match[1].toLowerCase();
      const extension = mimeType === "application/pdf" ? ".pdf" :
        mimeType === "application/zip" || mimeType === "application/x-zip-compressed"
          ? ".zip" : "";
      const filename = String(targetFile.filename || `${item.molde_title || "molde"}${extension}`)
        .split(/[\\/]/).pop()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .replace(/^[.-]+/, "")
        .slice(0, 150) || `molde${extension}`;

      embeddedFile = { buffer, filename, mimeType };
    }

    const r2Key = targetFile.key || extractR2KeyFromUrl(targetFile.url);
    const ip =
      String(req.headers["x-forwarded-for"] || "")
        .split(",")[0]
        .trim() ||
      req.socket?.remoteAddress ||
      "";

    // Registra log de download de forma assíncrona (não bloqueia em caso de falha)
    logCustomerDownload({
      customerId: customer?.id || item.customer_id || null,
      orderItemId: item.id,
      fileIndex: idx,
      fileLabel: targetFile.label || "",
      fileKey: r2Key || (embeddedFile ? "[arquivo incorporado]" : targetFile.url || ""),
      ipAddress: ip,
    }).catch((err) => console.error("Erro ao registrar download_log:", err));

    if (embeddedFile) {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Type", embeddedFile.mimeType === "application/pdf"
        ? "application/pdf"
        : "application/octet-stream");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${embeddedFile.filename}"`
      );
      res.setHeader("Content-Length", embeddedFile.buffer.length);
      return res.status(200).send(embeddedFile.buffer);
    }

    // Gera URL assinada temporária (5 minutos) no Cloudflare R2
    if (r2Key) {
      const extMatch = r2Key.match(/(\.[a-z0-9]+)$/i);
      const ext = extMatch ? extMatch[1] : ".pdf";
      const safeTitle = `${item.molde_title || "molde"}${
        item.variation_label ? `-${item.variation_label}` : ""
      }`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60);

      const downloadName = targetFile.filename || `${safeTitle || "molde"}${ext}`;
      const signedUrl = await getSignedR2DownloadUrl({
        key: r2Key,
        filename: downloadName,
        storage: targetFile.storage || "",
        expiresInSeconds: 300,
      });

      if (signedUrl) {
        res.setHeader("Cache-Control", "no-store");
        return res.redirect(302, signedUrl);
      }
      console.error("R2 não configurado para download protegido:", item.id);
      return res.status(503).json({
        error: "Armazenamento de arquivos não configurado.",
      });
    }

    // Fallback para arquivos locais (/downloads/..., /uploads/...) ou URLs externas
    res.setHeader("Cache-Control", "no-store");
    return res.redirect(302, targetFile.url);
  } catch (err) {
    console.error("Erro no download protegido:", err);
    return res.status(500).json({ error: "Erro ao gerar link de download." });
  }
}
