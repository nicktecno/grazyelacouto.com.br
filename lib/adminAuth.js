import crypto from "crypto";

const ADMIN_SECRET =
  process.env.ADMIN_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  "grazyela-couto-atelier-auth-secret-token";

export function getExpectedToken() {
  const pwd = (process.env.ADMIN_PASSWORD || "").trim();
  if (!pwd) return "";
  return crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(pwd)
    .digest("hex");
}

export function verifyPassword(password) {
  const expected = (process.env.ADMIN_PASSWORD || "").trim();
  if (!expected) {
    console.warn("Aviso: Variável ADMIN_PASSWORD não definida no ambiente.");
    return false;
  }
  if (!password || typeof password !== "string") return false;
  return password.trim() === expected;
}

export function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader) return list;

  cookieHeader.split(";").forEach((cookie) => {
    let [name, ...rest] = cookie.split("=");
    name = name?.trim();
    if (!name) return;
    const value = rest.join("=").trim();
    list[name] = decodeURIComponent(value);
  });

  return list;
}

export function isAdminAuthenticated(req) {
  const expected = getExpectedToken();
  if (!expected) return false;

  // 1. Checar header Authorization
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7).trim();
    if (token === expected) {
      return true;
    }
  }

  // 2. Checar cookie admin_token
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.admin_token && cookies.admin_token === expected) {
    return true;
  }

  return false;
}
