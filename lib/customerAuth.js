import crypto from "crypto";
import { parseCookies } from "./adminAuth";
import { ensureSchema, findCustomerById, generateId, getSql } from "./db";

const CUSTOMER_COOKIE_NAME = "grazyela_customer_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 dias

function getSessionSecret() {
  return (
    process.env.CUSTOMER_SESSION_SECRET ||
    process.env.ADMIN_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.STRIPE_SECRET_KEY ||
    "grazyela-couto-customer-session-secret-v1"
  );
}

export function hashPassword(password) {
  const clean = String(password || "");
  if (clean.length < 6) {
    throw new Error("A senha deve ter pelo menos 6 caracteres.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(clean, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordHash(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== "string") return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;

  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function createCustomerSessionToken(customer) {
  const payload = {
    cid: customer.id,
    email: String(customer.email || "").toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyCustomerSessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!parsed?.cid || !parsed?.email) return null;
    if (parsed.exp && parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setCustomerSessionCookie(res, customer) {
  const token = createCustomerSessionToken(customer);
  const isProd = process.env.NODE_ENV === "production";
  const cookieParts = [
    `${CUSTOMER_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) cookieParts.push("Secure");

  const prev = res.getHeader("Set-Cookie");
  const nextCookie = cookieParts.join("; ");
  if (Array.isArray(prev)) {
    res.setHeader("Set-Cookie", [...prev, nextCookie]);
  } else if (prev) {
    res.setHeader("Set-Cookie", [prev, nextCookie]);
  } else {
    res.setHeader("Set-Cookie", nextCookie);
  }
}

export function clearCustomerSessionCookie(res) {
  const isProd = process.env.NODE_ENV === "production";
  const cookieParts = [
    `${CUSTOMER_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isProd) cookieParts.push("Secure");
  res.setHeader("Set-Cookie", cookieParts.join("; "));
}

export async function getAuthenticatedCustomer(req) {
  const cookies = parseCookies(req.headers?.cookie);
  const token = cookies[CUSTOMER_COOKIE_NAME];
  const session = verifyCustomerSessionToken(token);
  if (!session) return null;

  const customer = await findCustomerById(session.cid);
  if (!customer) return null;
  return customer;
}

function hashCode(email, code) {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(`${String(email).toLowerCase()}:${String(code).trim()}`)
    .digest("hex");
}

export async function createEmailLoginCode(email) {
  const ready = await ensureSchema();
  if (!ready) {
    throw new Error("Banco de dados Neon (DATABASE_URL) não configurado.");
  }
  const sql = getSql();
  const normalized = String(email || "").trim().toLowerCase();
  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = hashCode(normalized, code);
  const id = generateId("cod");

  await sql`
    INSERT INTO customer_auth_codes (id, email, code_hash, expires_at)
    VALUES (${id}, ${normalized}, ${codeHash}, NOW() + INTERVAL '15 minutes')
  `;

  return code;
}

export async function consumeEmailLoginCode(email, code) {
  const ready = await ensureSchema();
  if (!ready) return false;
  const sql = getSql();
  const normalized = String(email || "").trim().toLowerCase();
  const cleanCode = String(code || "").replace(/\D/g, "");
  if (cleanCode.length !== 6) return false;

  const expectedHash = hashCode(normalized, cleanCode);
  const rows = await sql`
    SELECT id
    FROM customer_auth_codes
    WHERE LOWER(email) = ${normalized}
      AND code_hash = ${expectedHash}
      AND used_at IS NULL
      AND expires_at > NOW()
    ORDER BY created_at DESC
    LIMIT 1
  `;

  if (rows.length === 0) return false;

  await sql`
    UPDATE customer_auth_codes
    SET used_at = NOW()
    WHERE id = ${rows[0].id}
  `;

  return true;
}
