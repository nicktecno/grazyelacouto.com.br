import crypto from "crypto";

const DEFAULT_FLOW_ORCHESTRATION_URL =
  "https://flow.ciandt.com/ai-orchestration-api/v1/openai";
const FLOW_AUTH_V2_URL =
  "https://flow.ciandt.com/auth-engine-api/v2/api-key/token";
const FLOW_AUTH_V1_URL =
  "https://flow.ciandt.com/auth-engine-api/v1/api-key/token";

let cachedAccessToken = null;

function base64UrlEncode(str) {
  return Buffer.from(str, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64").toString("utf8");
}

export function decodeFlowJwtPayload(jwt) {
  const clean = (jwt || "").trim();
  const parts = clean.split(".");
  if (parts.length !== 3) return null;
  try {
    const parsed = JSON.parse(base64UrlDecode(parts[1]));
    if (parsed && typeof parsed === "object") {
      return {
        clientId:
          typeof parsed.clientId === "string" ? parsed.clientId.trim() : undefined,
        clientSecret:
          typeof parsed.clientSecret === "string"
            ? parsed.clientSecret.trim()
            : undefined,
        tenant:
          typeof parsed.tenant === "string" ? parsed.tenant.trim() : undefined,
      };
    }
  } catch {
    // JWT não decodificável
  }
  return null;
}

export function buildFlowJwt(
  clientId,
  clientSecret,
  tenant,
  hmacSecret = ""
) {
  const header = { alg: "HS256", typ: "JWT" };
  const payload = { clientId, clientSecret, tenant };
  const h = base64UrlEncode(JSON.stringify(header));
  const p = base64UrlEncode(JSON.stringify(payload));
  const data = `${h}.${p}`;
  const sig = crypto
    .createHmac("sha256", hmacSecret)
    .update(data)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `${data}.${sig}`;
}

export function resolveFlowApiKey() {
  const direct =
    process.env.FLOW_JWT?.trim() ||
    process.env.FLOW_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim() ||
    process.env.ANTHROPIC_AUTH_TOKEN?.trim() ||
    "";
  if (direct) return direct;

  const id = process.env.FLOW_CLIENT_ID?.trim();
  const sec = process.env.FLOW_CLIENT_SECRET?.trim();
  const tenant = process.env.FLOW_TENANT?.trim();
  if (id && sec && tenant) {
    const hmac = process.env.FLOW_JWT_HS256_SECRET ?? "";
    return buildFlowJwt(id, sec, tenant, hmac);
  }
  return "";
}

export function getFlowCredentials() {
  const directJwt =
    process.env.FLOW_JWT?.trim() ||
    process.env.FLOW_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim() ||
    process.env.ANTHROPIC_AUTH_TOKEN?.trim() ||
    "";
  const decoded = decodeFlowJwtPayload(directJwt);

  const clientId =
    process.env.FLOW_CLIENT_ID?.trim() || decoded?.clientId || "";
  const clientSecret =
    process.env.FLOW_CLIENT_SECRET?.trim() || decoded?.clientSecret || "";
  const tenant = process.env.FLOW_TENANT?.trim() || decoded?.tenant || "";
  const flowAgent = process.env.FLOW_AGENT?.trim() || "semya-consultor";
  const orchestrationUrl = (
    process.env.FLOW_ORCHESTRATION_URL?.trim() || DEFAULT_FLOW_ORCHESTRATION_URL
  ).replace(/\/+$/, "");

  let litellmBaseUrl = (process.env.OPENAI_BASE_URL?.trim() || "").replace(
    /\/+$/,
    ""
  );
  const proxy = (process.env.FLOW_LITELLM_PROXY?.trim() || "").replace(
    /\/+$/,
    ""
  );
  if (proxy) {
    litellmBaseUrl = proxy.endsWith("/v1") ? proxy : `${proxy}/v1`;
  }

  return {
    clientId,
    clientSecret,
    tenant,
    flowAgent,
    orchestrationUrl,
    litellmBaseUrl,
    directJwt,
  };
}

export function clearFlowAccessTokenCache() {
  cachedAccessToken = null;
}

function extractTokenResponse(parsed) {
  const accessToken =
    parsed?.access_token || parsed?.accessToken || parsed?.token || "";
  if (!accessToken || typeof accessToken !== "string") return null;
  const expiresSec = Number(parsed?.expires_in || parsed?.expiresIn || 1800);
  const safeSec =
    Number.isFinite(expiresSec) && expiresSec > 120 ? expiresSec - 60 : 1500;
  return { accessToken, ttlMs: safeSec * 1000 };
}

export async function fetchFlowAccessToken(forceRefresh = false) {
  const creds = getFlowCredentials();
  if (!creds.tenant || !creds.clientSecret) {
    throw new Error(
      "Credenciais do Flow incompletas (FLOW_TENANT e FLOW_CLIENT_SECRET)."
    );
  }

  const cacheKey = `${creds.tenant}:${creds.clientSecret.slice(0, 12)}`;
  if (
    !forceRefresh &&
    cachedAccessToken &&
    cachedAccessToken.cacheKey === cacheKey &&
    Date.now() < cachedAccessToken.expiresAtMs
  ) {
    return {
      accessToken: cachedAccessToken.accessToken,
      tenant: creds.tenant,
      flowAgent: creds.flowAgent,
      orchestrationUrl: creds.orchestrationUrl,
    };
  }

  const attempts = [
    {
      label: "auth-engine v2",
      url: FLOW_AUTH_V2_URL,
      body: { clientSecret: creds.clientSecret },
    },
  ];
  if (creds.clientId) {
    attempts.push({
      label: "auth-engine v1",
      url: FLOW_AUTH_V1_URL,
      body: {
        clientId: creds.clientId,
        clientSecret: creds.clientSecret,
        appToAccess: "llm-api",
      },
    });
  }

  let lastErr = "";
  for (const att of attempts) {
    try {
      const res = await fetch(att.url, {
        method: "POST",
        redirect: "manual",
        signal: AbortSignal.timeout(7000),
        headers: {
          accept: "*/*",
          "Content-Type": "application/json",
          FlowTenant: creds.tenant,
        },
        body: JSON.stringify(att.body),
      });

      const raw = await res.text();
      if (!res.ok) {
        let msg = raw.slice(0, 180);
        try {
          const j = JSON.parse(raw);
          msg = j?.message || j?.error || msg;
        } catch {
          // noop
        }
        lastErr = `Flow ${att.label} HTTP ${res.status}: ${msg}`;
        continue;
      }

      const parsed = JSON.parse(raw);
      const tokenInfo = extractTokenResponse(parsed);
      if (tokenInfo) {
        cachedAccessToken = {
          accessToken: tokenInfo.accessToken,
          expiresAtMs: Date.now() + tokenInfo.ttlMs,
          cacheKey,
        };
        return {
          accessToken: tokenInfo.accessToken,
          tenant: creds.tenant,
          flowAgent: creds.flowAgent,
          orchestrationUrl: creds.orchestrationUrl,
        };
      }
      lastErr = `Flow ${att.label} não retornou access_token.`;
    } catch (err) {
      lastErr = `Flow ${att.label}: ${err?.message || String(err)}`;
    }
  }

  throw new Error(lastErr || "Falha ao obter access_token no CI&T Flow.");
}

export function getFlowConfig() {
  if (
    process.env.FLOW_ENABLED === "false" ||
    process.env.DISABLE_FLOW === "true"
  ) {
    return null;
  }
  const creds = getFlowCredentials();
  const forceLiteLlm =
    process.env.FLOW_AUTH_MODE?.trim().toLowerCase() === "litellm";
  const hasDirectJwt = Boolean(creds.directJwt);

  if (!forceLiteLlm && creds.tenant && creds.clientSecret) {
    return {
      mode: "official",
      baseUrl: creds.orchestrationUrl,
      apiKey: creds.clientSecret,
      tenant: creds.tenant,
      litellmBaseUrl: creds.litellmBaseUrl || undefined,
      hasDirectJwt,
    };
  }

  const apiKey = resolveFlowApiKey();
  if (!creds.litellmBaseUrl || !apiKey) return null;
  return {
    mode: "litellm",
    baseUrl: creds.litellmBaseUrl,
    apiKey,
    tenant: creds.tenant || undefined,
    litellmBaseUrl: creds.litellmBaseUrl,
    hasDirectJwt,
  };
}