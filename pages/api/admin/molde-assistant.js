import { isAdminAuthenticated } from "../../../lib/adminAuth";
import { chatMoldeAssistant } from "../../../lib/ai/moldeAssistantLlm";
import {
  getMoldeAssistantSystemPrompt,
  parseMoldeDraftFromAssistant,
} from "../../../lib/ai/moldeAssistantPrompt";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "2mb",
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
    const { messages, fileContext } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Envie o histórico de mensagens." });
    }

    const system = getMoldeAssistantSystemPrompt();
    const contextBlock =
      typeof fileContext === "string" && fileContext.trim()
        ? `\n\n--- Contexto extraído dos arquivos enviados ---\n${fileContext.trim().slice(0, 180_000)}`
        : "";

    const apiMessages = [
      { role: "system", content: system + contextBlock },
      ...messages
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string"
        )
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, 24_000),
        })),
    ];

    const out = await chatMoldeAssistant(apiMessages);
    const parsed = parseMoldeDraftFromAssistant(out.text);

    return res.status(200).json({
      success: true,
      reply: parsed.visibleText || out.text,
      draft: parsed.draft,
      modelUsed: out.modelUsed,
      providerUsed: out.providerUsed,
      fallbackUsed: Boolean(out.fallbackUsed),
      fallbackReason: out.fallbackReason || undefined,
    });
  } catch (err) {
    console.error("molde-assistant:", err);
    const msg = String(err?.message || err).slice(0, 400);
    return res.status(502).json({
      success: false,
      error: msg || "Falha ao consultar o assistente.",
    });
  }
}