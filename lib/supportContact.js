/**
 * Contatos de suporte pós-compra (e-mail, WhatsApp).
 * WHATSAPP_SUPPORT_PHONE no .env sobrescreve o padrão; se vazio, grupo oficial.
 */

const WHATSAPP_COMMUNITY_DEFAULT =
  "https://chat.whatsapp.com/Cb6bMW1TNl3HYmOAQjaNHh?mode=gi_t";

/** Ateliê — (13) 98115-5417 */
const WHATSAPP_SUPPORT_PHONE_DEFAULT = "5513981155417";

const SUPPORT_EMAIL_DEFAULT = "suportegrazycouto@gmail.com";

function readEnv(name) {
  if (typeof process === "undefined" || !process.env) return "";
  return String(process.env[name] || "").trim();
}

export function getWhatsAppCommunityUrl() {
  return (
    readEnv("NEXT_PUBLIC_WHATSAPP_COMMUNITY_URL") || WHATSAPP_COMMUNITY_DEFAULT
  );
}

export function getSupportEmail() {
  return readEnv("SUPPORT_EMAIL") || readEnv("NEXT_PUBLIC_SUPPORT_EMAIL") || SUPPORT_EMAIL_DEFAULT;
}

function configuredSupportPhoneDigits() {
  const raw =
    readEnv("WHATSAPP_SUPPORT_PHONE") ||
    readEnv("NEXT_PUBLIC_WHATSAPP_SUPPORT_PHONE") ||
    WHATSAPP_SUPPORT_PHONE_DEFAULT;
  let digits = String(raw).replace(/\D/g, "");
  if (digits.length === 11 || digits.length === 10) {
    digits = `55${digits}`;
  }
  return digits.length >= 12 ? digits : "";
}

export function hasDirectWhatsAppSupport() {
  return Boolean(configuredSupportPhoneDigits());
}

/**
 * Link para ajuda após compra de molde.
 * @param {string} [prefillMessage]
 */
export function getPostPurchaseWhatsAppUrl(prefillMessage = "") {
  const phone = configuredSupportPhoneDigits();
  if (phone) {
    const base = `https://wa.me/${phone}`;
    if (prefillMessage) {
      return `${base}?text=${encodeURIComponent(prefillMessage)}`;
    }
    return base;
  }
  return getWhatsAppCommunityUrl();
}

export function getPostPurchaseWhatsAppLinkLabel() {
  return hasDirectWhatsAppSupport()
    ? "Falar com a Grazyela no WhatsApp"
    : "Entrar no grupo de suporte no WhatsApp";
}