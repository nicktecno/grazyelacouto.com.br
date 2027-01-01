/**
 * Suporte de moldes digitais (pós-compra): grupo Telegram oficial.
 */

const MOLDE_SUPPORT_TELEGRAM_DEFAULT = "https://t.me/+oQC6eKpO-DhiODIx";

const SUPPORT_EMAIL_DEFAULT = "suportegrazycouto@gmail.com";

function readEnv(name) {
  if (typeof process === "undefined" || !process.env) return "";
  return String(process.env[name] || "").trim();
}

export function getMoldeSupportTelegramUrl() {
  return (
    readEnv("MOLDE_SUPPORT_TELEGRAM_URL") ||
    readEnv("NEXT_PUBLIC_MOLDE_SUPPORT_TELEGRAM_URL") ||
    MOLDE_SUPPORT_TELEGRAM_DEFAULT
  );
}

export function getMoldeSupportLinkLabel() {
  return "Grupo de suporte no Telegram (moldes)";
}

export function getSupportEmail() {
  return (
    readEnv("SUPPORT_EMAIL") ||
    readEnv("NEXT_PUBLIC_SUPPORT_EMAIL") ||
    SUPPORT_EMAIL_DEFAULT
  );
}

/** @deprecated use getMoldeSupportTelegramUrl */
export function getPostPurchaseWhatsAppUrl() {
  return getMoldeSupportTelegramUrl();
}

/** @deprecated use getMoldeSupportLinkLabel */
export function getPostPurchaseWhatsAppLinkLabel() {
  return getMoldeSupportLinkLabel();
}