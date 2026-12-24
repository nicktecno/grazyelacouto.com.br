function normalizeForGemini(messages) {
  let systemText = "";
  const contents = [];

  for (const m of messages || []) {
    if (!m || typeof m.content !== "string" || !m.content.trim()) continue;
    if (m.role === "system") {
      systemText += (systemText ? "\n\n" : "") + m.content.trim();
      continue;
    }
    if (m.role === "user") {
      contents.push({ role: "user", parts: [{ text: m.content.trim() }] });
      continue;
    }
    if (m.role === "assistant") {
      contents.push({ role: "model", parts: [{ text: m.content.trim() }] });
    }
  }

  if (!contents.length) {
    throw new Error("Nenhuma mensagem de conversa para o Gemini.");
  }

  const last = contents[contents.length - 1];
  if (last.role === "model") {
    contents.push({
      role: "user",
      parts: [{ text: "(continue a conversa conforme as instruções do sistema.)" }],
    });
  }

  return { systemText, contents };
}

/**
 * Chat multi-turn via Gemini Flash Lite (fallback do CNPJ_HACK).
 * @param {Array<{role: string, content: string}>} messages
 */
export async function chatWithGeminiFlashLite(messages, options = {}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY não configurada no servidor.");
  }

  const { systemText, contents } = normalizeForGemini(messages);
  const temperature = options.temperature ?? 0.25;
  const maxOutputTokens = options.max_tokens ?? 2800;

  const candidates = [
    process.env.GEMINI_FLASH_LITE_MODEL?.trim() || "gemini-3.1-flash-lite",
    "gemini-2.5-flash-lite",
  ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

  let lastErr = "";
  for (const model of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
      const res = await fetch(url, {
        method: "POST",
        signal: AbortSignal.timeout(22000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(systemText
            ? { systemInstruction: { parts: [{ text: systemText }] } }
            : {}),
          contents,
          generationConfig: {
            temperature,
            maxOutputTokens,
          },
        }),
      });

      const raw = await res.text();
      if (!res.ok) {
        let msg = raw.slice(0, 200);
        try {
          const parsed = JSON.parse(raw);
          msg = parsed?.error?.message || msg;
        } catch {
          // noop
        }
        lastErr = `Gemini ${model} HTTP ${res.status}: ${msg}`;
        continue;
      }

      const data = JSON.parse(raw);
      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text)
          .filter(Boolean)
          .join("\n") || "";
      if (text) {
        return {
          text: String(text),
          modelUsed: model,
          providerUsed: "gemini-flash-lite",
        };
      }
      lastErr = `Gemini ${model} retornou resposta vazia.`;
    } catch (err) {
      lastErr = err?.message || String(err);
    }
  }

  throw new Error(lastErr || "Falha ao consultar Gemini Flash Lite.");
}