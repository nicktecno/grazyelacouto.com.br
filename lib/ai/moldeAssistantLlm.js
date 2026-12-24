import { getFlowConfig } from "./flow-jwt";
import { chatWithFlowHaiku } from "./flowHaiku";
import { chatWithGeminiFlashLite } from "./geminiFlashLite";

function redactReason(err) {
  return String(err?.message || err)
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .slice(0, 240);
}

/**
 * Flow Haiku (primário) com fallback Gemini Flash Lite — mesmo padrão do CNPJ_HACK.
 */
export async function chatMoldeAssistant(messages, options = {}) {
  const flow = getFlowConfig();

  if (flow) {
    try {
      const out = await chatWithFlowHaiku(messages, options);
      return {
        ...out,
        fallbackUsed: false,
        fallbackReason: undefined,
      };
    } catch (flowErr) {
      const reason = redactReason(flowErr);
      try {
        const out = await chatWithGeminiFlashLite(messages, options);
        return {
          ...out,
          fallbackUsed: true,
          fallbackReason: reason,
        };
      } catch {
        throw flowErr;
      }
    }
  }

  try {
    const out = await chatWithGeminiFlashLite(messages, options);
    return {
      ...out,
      fallbackUsed: true,
      fallbackReason:
        "Configuração do Flow ausente (FLOW_TENANT / FLOW_CLIENT_SECRET ou JWT).",
    };
  } catch (geminiErr) {
    const geminiMsg = redactReason(geminiErr);
    throw new Error(
      `Flow não configurado e Gemini indisponível: ${geminiMsg}`
    );
  }
}