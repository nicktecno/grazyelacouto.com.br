import {
  clearFlowAccessTokenCache,
  fetchFlowAccessToken,
  getFlowConfig,
  getFlowCredentials,
} from "./flow-jwt";

function normalizeMessages(messages) {
  return (messages || [])
    .filter(
      (m) =>
        m &&
        (m.role === "system" || m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .map((m) => ({ role: m.role, content: m.content.trim() }));
}

/**
 * Chat completion via CI&T Flow (Claude Haiku), mesma stack do CNPJ_HACK.
 * @param {Array<{role: string, content: string}>} messages
 */
export async function chatWithFlowHaiku(messages, options = {}) {
  const flow = getFlowConfig();
  if (!flow) {
    throw new Error(
      "Credenciais do Flow não configuradas (FLOW_TENANT, FLOW_CLIENT_SECRET ou FLOW_JWT)."
    );
  }

  const creds = getFlowCredentials();
  const temperature = options.temperature ?? 0.25;
  const max_tokens = options.max_tokens ?? 2800;

  const modelCandidates = [
    process.env.FLOW_HAIKU_MODEL?.trim() || "claude-3-5-haiku",
    "claude-3-5-haiku",
    "gpt-4o-mini",
  ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

  const normalized = normalizeMessages(messages);
  if (!normalized.length) {
    throw new Error("Nenhuma mensagem para enviar ao assistente.");
  }

  const targets = [];
  const seenTargets = new Set();
  const addTarget = (t) => {
    const k = `${t.url}|${t.token.slice(0, 12)}`;
    if (!seenTargets.has(k)) {
      seenTargets.add(k);
      let pathLabel = t.url;
      try {
        pathLabel = new URL(t.url).pathname;
      } catch {
        // keep full url
      }
      targets.push({ ...t, pathLabel });
    }
  };

  if (flow.mode === "official") {
    const tokenCtx = await fetchFlowAccessToken(false);
    addTarget({
      url: `${tokenCtx.orchestrationUrl}/chat/completions`,
      token: tokenCtx.accessToken,
      tenant: tokenCtx.tenant,
      flowAgent: tokenCtx.flowAgent,
      allowRefresh: true,
    });
    addTarget({
      url: "https://flow.ciandt.com/flow-llm-proxy/v1/chat/completions",
      token: tokenCtx.accessToken,
      tenant: tokenCtx.tenant,
      flowAgent: tokenCtx.flowAgent,
      allowRefresh: true,
    });
    if (creds.litellmBaseUrl) {
      addTarget({
        url: `${creds.litellmBaseUrl.replace(/\/$/, "")}/chat/completions`,
        token: tokenCtx.accessToken,
        tenant: tokenCtx.tenant,
        flowAgent: tokenCtx.flowAgent,
        allowRefresh: true,
      });
    }
    if (creds.directJwt) {
      addTarget({
        url: "https://flow.ciandt.com/flow-llm-proxy/v1/chat/completions",
        token: creds.directJwt,
        tenant: creds.tenant,
        flowAgent: creds.flowAgent,
      });
    }
  } else {
    addTarget({
      url: `${flow.baseUrl.replace(/\/$/, "")}/chat/completions`,
      token: flow.apiKey,
      tenant: flow.tenant,
      flowAgent: creds.flowAgent,
    });
  }

  const routeErrors = [];

  for (const target of targets) {
    let activeToken = target.token;

    for (let mIdx = 0; mIdx < modelCandidates.length; mIdx++) {
      const model = modelCandidates[mIdx];
      const sendReq = (authToken) =>
        fetch(target.url, {
          method: "POST",
          redirect: "manual",
          signal: AbortSignal.timeout(14000),
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...(target.tenant ? { FlowTenant: target.tenant } : {}),
            ...(target.flowAgent ? { FlowAgent: target.flowAgent } : {}),
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            stream: false,
            model,
            messages: normalized,
            temperature,
            max_tokens,
          }),
        });

      let res;
      try {
        res = await sendReq(activeToken);
        if (res.status === 401 && target.allowRefresh) {
          clearFlowAccessTokenCache();
          const refreshed = await fetchFlowAccessToken(true);
          activeToken = refreshed.accessToken;
          res = await sendReq(activeToken);
        }
      } catch (netErr) {
        routeErrors.push(
          `[${target.pathLabel} -> ${netErr?.message || "network"}]`
        );
        break;
      }

      if (res.status >= 300 && res.status < 400) {
        routeErrors.push(
          `[${target.pathLabel} -> HTTP ${res.status} (redirect)]`
        );
        break;
      }

      const raw = await res.text();
      const looksLikeHtml = /^\s*</.test(raw);

      if (!res.ok) {
        if (looksLikeHtml) {
          routeErrors.push(
            `[${target.pathLabel} -> HTTP ${res.status} (HTML)]`
          );
          break;
        }
        let msg = raw.slice(0, 140);
        try {
          const parsed = JSON.parse(raw);
          msg = parsed?.error?.message || parsed?.message || msg;
        } catch {
          // texto puro
        }
        routeErrors.push(
          `[${target.pathLabel} (${model}) -> HTTP ${res.status}: ${msg}]`
        );
        const isModelIssue = /model|not found|unsupported|deployment|invalid.*model/i.test(
          msg
        );
        if (isModelIssue && mIdx < modelCandidates.length - 1) continue;
        break;
      }

      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        routeErrors.push(
          `[${target.pathLabel} -> HTTP ${res.status} (não-JSON)]`
        );
        break;
      }

      const text = data?.choices?.[0]?.message?.content;
      if (text) {
        return {
          text: String(text),
          modelUsed: model,
          providerUsed: "flow-haiku",
        };
      }
      routeErrors.push(`[${target.pathLabel} -> resposta vazia]`);
      break;
    }
  }

  throw new Error(
    routeErrors.join(" | ") || "Flow indisponível em todos os endpoints."
  );
}