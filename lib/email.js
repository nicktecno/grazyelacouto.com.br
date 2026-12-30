import { Resend } from "resend";
import {
  getPostPurchaseWhatsAppLinkLabel,
  getPostPurchaseWhatsAppUrl,
  getSupportEmail,
} from "./supportContact.js";

let resendClient = null;

export function getResend() {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) return null;
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

const DEFAULT_FORWARD_TO = "grazyela1467@gmail.com";
const DEFAULT_INBOUND_DOMAIN = "grazyelacouto.com.br";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getForwardRecipients() {
  const raw = (process.env.EMAIL_FORWARD_TO || DEFAULT_FORWARD_TO).trim();
  return raw
    .split(",")
    .map((addr) => addr.trim())
    .filter(Boolean);
}

function getReplyToAddress() {
  return (
    process.env.EMAIL_REPLY_TO ||
    process.env.EMAIL_FORWARD_TO ||
    DEFAULT_FORWARD_TO
  ).trim();
}

export async function sendMoldeEmail({
  to,
  customerName = "Costureira",
  productTitle,
  downloadUrl,
}) {
  const resend = getResend();
  if (!resend) {
    console.warn("Aviso: RESEND_API_KEY não configurada. E-mail não enviado.");
    return { success: false, reason: "no_api_key" };
  }

  const from =
    process.env.EMAIL_FROM || "Grazyela Couto <moldes@grazyelacouto.com.br>";

  const safeDownloadUrl = downloadUrl.startsWith("http")
    ? downloadUrl
    : `https://grazyelacouto.com.br${downloadUrl}`;

  const whatsappHelpUrl = getPostPurchaseWhatsAppUrl(
    `Olá, comprei o molde ${productTitle} e gostaria de uma ajuda!`
  );
  const whatsappHelpLabel = getPostPurchaseWhatsAppLinkLabel();
  const supportEmail = getSupportEmail();

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Seu Molde Digital Chegou!</title>
</head>
<body style="margin: 0; padding: 0; background-color: #faf8f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1a1715;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf8f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 580px; background-color: #ffffff; border-radius: 12px; border: 1px solid #ebdccb; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
          <!-- TOPO -->
          <tr>
            <td style="background-color: #8f1a20; padding: 24px 32px; text-align: center;">
              <h1 style="margin: 0; font-family: Georgia, serif; font-size: 26px; color: #ffffff; font-weight: normal; letter-spacing: 0.05em;">Grazyela Couto</h1>
              <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #e8c78c; font-weight: 600;">Modelagem & Alta Costura</p>
            </td>
          </tr>

          <!-- CONTEÚDO -->
          <tr>
            <td style="padding: 36px 32px;">
              <h2 style="margin: 0 0 16px; font-family: Georgia, serif; font-size: 22px; color: #1a1715;">Olá, ${customerName}! 🎉</h2>
              <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #4a4035;">
                O seu pagamento foi confirmado e o seu molde digital <strong>${productTitle}</strong> já está prontinho para você baixar e começar a costurar!
              </p>

              <!-- CARD PRODUTO -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fdfbf7; border: 1px solid #ebdccb; border-radius: 8px; margin: 24px 0;">
                <tr>
                  <td style="padding: 20px; text-align: center;">
                    <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #7a5d2e; font-weight: bold;">Arquivo Liberado em PDF</p>
                    <p style="margin: 0 0 16px; font-size: 18px; font-weight: bold; color: #1a1715;">${productTitle}</p>
                    <a href="${safeDownloadUrl}" target="_blank" style="display: inline-block; background-color: #8f1a20; color: #ffffff; padding: 14px 28px; font-size: 15px; font-weight: bold; text-decoration: none; border-radius: 6px; letter-spacing: 0.05em;">
                      📥 Baixar Meu Molde em PDF
                    </a>
                  </td>
                </tr>
              </table>

              <!-- INSTRUÇÕES DE IMPRESSÃO -->
              <div style="background-color: #faf7f2; border-radius: 6px; padding: 16px 20px; margin-bottom: 24px;">
                <h3 style="margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #7a5d2e;">📏 Instruções Rápidas de Impressão:</h3>
                <ul style="margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.55; color: #554d44;">
                  <li>Imprima em folha sulfite comum formato <strong>A4</strong>.</li>
                  <li>Nas opções da impressora, selecione <strong>Escala 100%</strong> (não use "ajustar à página").</li>
                  <li>Meça o quadrado de teste de <strong>5x5 cm</strong> na primeira página para conferir a escala.</li>
                  <li>Junte as folhas seguindo as linhas-guia numeradas.</li>
                </ul>
              </div>

              <p style="margin: 0 0 8px; font-size: 13px; color: #6b6155; line-height: 1.5;">
                Ficou com alguma dúvida de montagem ou precisa de ajuda? Responda este e-mail ou use o canal oficial abaixo:
              </p>
              <p style="margin: 0 0 6px;">
                <a href="${escapeHtml(whatsappHelpUrl)}" style="color: #8f1a20; font-weight: bold; text-decoration: underline; font-size: 14px;">
                  💬 ${escapeHtml(whatsappHelpLabel)}
                </a>
              </p>
              <p style="margin: 0; font-size: 13px; color: #6b6155;">
                E-mail: <a href="mailto:${escapeHtml(supportEmail)}" style="color: #7a5d2e;">${escapeHtml(supportEmail)}</a>
              </p>
            </td>
          </tr>

          <!-- RODAPÉ -->
          <tr>
            <td style="background-color: #f7f3ee; padding: 20px 32px; text-align: center; border-top: 1px solid #ebdccb;">
              <p style="margin: 0; font-size: 12px; color: #8c827a;">
                Ateliê Grazyela Couto · <a href="https://grazyelacouto.com.br" style="color: #7a5d2e; text-decoration: none;">grazyelacouto.com.br</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      replyTo: getReplyToAddress(),
      subject: `Seu Molde Digital: ${productTitle} está liberado! 📐`,
      html,
    });

    if (error) {
      console.error("Erro ao enviar e-mail via Resend:", error);
      return { success: false, error };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    console.error("Falha na chamada do Resend:", err);
    return { success: false, error: err.message };
  }
}

export async function sendLoginCodeEmail({ to, code }) {
  const resend = getResend();
  if (!resend) {
    console.warn("Aviso: RESEND_API_KEY não configurada. Código não enviado.");
    return { success: false, reason: "no_api_key" };
  }

  const from =
    process.env.EMAIL_FROM || "Grazyela Couto <moldes@grazyelacouto.com.br>";

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Seu Código de Acesso — Grazyela Couto</title>
</head>
<body style="margin: 0; padding: 0; background-color: #faf8f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1a1715;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf8f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px; background-color: #ffffff; border-radius: 12px; border: 1px solid #ebdccb; overflow: hidden;">
          <tr>
            <td style="background-color: #8f1a20; padding: 22px 28px; text-align: center;">
              <h1 style="margin: 0; font-family: Georgia, serif; font-size: 24px; color: #ffffff; font-weight: normal;">Grazyela Couto</h1>
              <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #e8c78c; font-weight: 600;">Área da Aluna · Biblioteca de Moldes</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 32px 28px; text-align: center;">
              <h2 style="margin: 0 0 12px; font-family: Georgia, serif; font-size: 22px; color: #1a1715;">Seu código de acesso</h2>
              <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #554d44;">
                Use o código abaixo para entrar na sua Área da Aluna e acessar todos os seus moldes adquiridos:
              </p>
              <div style="display: inline-block; background: #fdfbf7; border: 2px dashed #c4a46a; border-radius: 10px; padding: 16px 32px; font-size: 32px; font-weight: 800; letter-spacing: 0.25em; color: #8f1a20; margin-bottom: 20px;">
                ${escapeHtml(code)}
              </div>
              <p style="margin: 0; font-size: 12px; color: #7a7065;">
                Este código expira em <strong>15 minutos</strong>. Se você não solicitou este acesso, basta ignorar este e-mail.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f7f3ee; padding: 16px 28px; text-align: center; border-top: 1px solid #ebdccb;">
              <p style="margin: 0; font-size: 12px; color: #8c827a;">
                Ateliê Grazyela Couto · <a href="https://grazyelacouto.com.br/minha-conta" style="color: #7a5d2e; text-decoration: none;">grazyelacouto.com.br/minha-conta</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      replyTo: getReplyToAddress(),
      subject: `${code} é seu código de acesso — Ateliê Grazyela Couto`,
      html,
    });

    if (error) {
      console.error("Erro ao enviar código de login via Resend:", error);
      return { success: false, error };
    }
    return { success: true, id: data?.id };
  } catch (err) {
    console.error("Falha ao enviar código de login:", err);
    return { success: false, error: err.message };
  }
}

export async function sendOrderConfirmationEmail({
  to,
  customerName = "Costureira",
  orderId = "",
  items = [],
  portalUrl = "https://grazyelacouto.com.br/minha-conta",
}) {
  const resend = getResend();
  if (!resend) {
    console.warn("Aviso: RESEND_API_KEY não configurada. E-mail não enviado.");
    return { success: false, reason: "no_api_key" };
  }

  const from =
    process.env.EMAIL_FROM || "Grazyela Couto <moldes@grazyelacouto.com.br>";

  const whatsappHelpUrl = getPostPurchaseWhatsAppUrl();
  const whatsappHelpLabel = getPostPurchaseWhatsAppLinkLabel();
  const supportEmail = getSupportEmail();

  const itemsHtml = items
    .map((item) => {
      const title = escapeHtml(item.molde_title || item.moldeTitle || "Molde Digital");
      const varLabel = escapeHtml(item.variation_label || item.variationLabel || "");
      const filesCount = Array.isArray(item.files) ? item.files.length : 1;
      return `
        <tr>
          <td style="padding: 12px 14px; border-bottom: 1px solid #efe7dc;">
            <div style="font-size: 15px; font-weight: 700; color: #1a1715;">${title}</div>
            ${
              varLabel
                ? `<div style="font-size: 13px; color: #7a5d2e; margin-top: 2px;">Opção: ${varLabel}</div>`
                : ""
            }
            <div style="font-size: 12px; color: #7a7065; margin-top: 2px;">${filesCount} ${
        filesCount === 1 ? "arquivo digital disponível" : "arquivos digitais disponíveis"
      }</div>
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>Seus Moldes Digitais estão liberados!</title>
</head>
<body style="margin: 0; padding: 0; background-color: #faf8f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1a1715;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf8f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 580px; background-color: #ffffff; border-radius: 12px; border: 1px solid #ebdccb; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
          <tr>
            <td style="background-color: #8f1a20; padding: 24px 32px; text-align: center;">
              <h1 style="margin: 0; font-family: Georgia, serif; font-size: 26px; color: #ffffff; font-weight: normal; letter-spacing: 0.05em;">Grazyela Couto</h1>
              <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #e8c78c; font-weight: 600;">Modelagem & Alta Costura</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 34px 32px;">
              <h2 style="margin: 0 0 14px; font-family: Georgia, serif; font-size: 22px; color: #1a1715;">Olá, ${escapeHtml(
                customerName
              )}! 🎉</h2>
              <p style="margin: 0 0 18px; font-size: 15px; line-height: 1.6; color: #4a4035;">
                Seu pagamento foi confirmado e sua conta na <strong>Área da Aluna</strong> já está pronta com todos os seus moldes liberados para download permanente!
              </p>

              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fdfbf7; border: 1px solid #ebdccb; border-radius: 8px; margin: 18px 0 24px; overflow: hidden;">
                <tr>
                  <td style="background-color: #f6efe4; padding: 10px 14px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #7a5d2e; font-weight: 700;">
                    Moldes Liberados ${orderId ? `· Pedido ${escapeHtml(orderId)}` : ""}
                  </td>
                </tr>
                ${itemsHtml}
              </table>

              <div style="text-align: center; margin: 26px 0;">
                <a href="${escapeHtml(
                  portalUrl
                )}" target="_blank" style="display: inline-block; background-color: #8f1a20; color: #ffffff; padding: 15px 30px; font-size: 15px; font-weight: bold; text-decoration: none; border-radius: 6px; letter-spacing: 0.04em;">
                  📥 Acessar Meus Moldes na Minha Conta
                </a>
              </div>

              <div style="background-color: #faf7f2; border-radius: 6px; padding: 16px 18px; margin-bottom: 22px; font-size: 13px; line-height: 1.55; color: #554d44;">
                <strong style="color: #7a5d2e; display: block; margin-bottom: 6px;">🔑 Como entrar sempre que quiser:</strong>
                1. Acesse <a href="${escapeHtml(
                  portalUrl
                )}" style="color: #8f1a20; font-weight: 600;">grazyelacouto.com.br/minha-conta</a><br />
                2. Informe este e-mail (<strong>${escapeHtml(
                  to
                )}</strong>) para receber um código de acesso na hora — ou defina uma senha própria dentro do seu painel.<br />
                3. Baixe seus moldes em PDF (A4 / Plotter) sempre que precisar!
              </div>

              <div style="background-color: #fdfbf7; border: 1px solid #efe7dc; border-radius: 6px; padding: 14px 18px; margin-bottom: 20px;">
                <h3 style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #7a5d2e;">📏 Lembrete de Impressão A4</h3>
                <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #554d44;">
                  Imprima sempre em <strong>Escala 100% (Tamanho Real)</strong> e confira o quadrado de teste <strong>5x5 cm</strong> na primeira folha antes de cortar o tecido.
                </p>
              </div>

              <p style="margin: 0; font-size: 13px; color: #6b6155; line-height: 1.5;">
                Precisa de ajuda? Responda este e-mail,
                <a href="mailto:${escapeHtml(supportEmail)}" style="color: #7a5d2e; font-weight: 600;"> ${escapeHtml(supportEmail)}</a>
                ou acesse o
                <a href="${escapeHtml(whatsappHelpUrl)}" style="color: #8f1a20; font-weight: bold; text-decoration: underline;">${escapeHtml(whatsappHelpLabel)}</a>.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f7f3ee; padding: 18px 32px; text-align: center; border-top: 1px solid #ebdccb;">
              <p style="margin: 0; font-size: 12px; color: #8c827a;">
                Ateliê Grazyela Couto · <a href="https://grazyelacouto.com.br" style="color: #7a5d2e; text-decoration: none;">grazyelacouto.com.br</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const firstTitle =
      items[0]?.molde_title || items[0]?.moldeTitle || "Seus Moldes Digitais";
    const subject =
      items.length > 1
        ? `Seus ${items.length} Moldes Digitais estão liberados na Minha Conta! 📐`
        : `Seu Molde Digital: ${firstTitle} está liberado! 📐`;

    const { data, error } = await resend.emails.send({
      from,
      to,
      replyTo: getReplyToAddress(),
      subject,
      html,
    });

    if (error) {
      console.error("Erro ao enviar confirmação de pedido via Resend:", error);
      return { success: false, error };
    }
    return { success: true, id: data?.id };
  } catch (err) {
    console.error("Falha ao enviar confirmação de pedido:", err);
    return { success: false, error: err.message };
  }
}

function getSaleNotificationRecipients() {
  const raw = (
    process.env.EMAIL_SALES_NOTIFICATION_TO ||
    process.env.EMAIL_FORWARD_TO ||
    DEFAULT_FORWARD_TO
  ).trim();
  const list = raw
    .split(",")
    .map((addr) => addr.trim())
    .filter(Boolean);
  return list.length > 0 ? list : [DEFAULT_FORWARD_TO];
}

function formatBRLCents(cents) {
  const value = Math.max(0, Number(cents) || 0) / 100;
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export async function sendSaleNotificationEmail({
  customerName = "Costureira",
  customerEmail = "",
  orderId = "",
  amountTotal = 0,
  items = [],
  adminUrl = "https://www.grazyelacouto.com.br/admin",
}) {
  const resend = getResend();
  if (!resend) {
    console.warn("Aviso: RESEND_API_KEY não configurada. Notificação de venda não enviada.");
    return { success: false, reason: "no_api_key" };
  }

  const from =
    process.env.EMAIL_FROM || "Grazyela Couto <moldes@grazyelacouto.com.br>";
  const to = getSaleNotificationRecipients();
  const formattedTotal = formatBRLCents(amountTotal);

  const firstTitle =
    items[0]?.molde_title || items[0]?.moldeTitle || "Molde Digital";
  const subject =
    items.length > 1
      ? `🎉 Nova venda: ${items.length} moldes (${formattedTotal})`
      : `🎉 Nova venda: ${firstTitle} (${formattedTotal})`;

  const itemsHtml =
    items.length > 0
      ? items
          .map((item) => {
            const title = escapeHtml(
              item.molde_title || item.moldeTitle || "Molde Digital"
            );
            const varLabel = escapeHtml(
              item.variation_label || item.variationLabel || ""
            );
            const unitCents =
              item.unit_amount != null ? item.unit_amount : item.unitAmount;
            const unitPriceHtml =
              Number(unitCents) > 0
                ? `<span style="font-weight: 700; color: #8f1a20;">${escapeHtml(
                    formatBRLCents(unitCents)
                  )}</span>`
                : "";

            return `
        <tr>
          <td style="padding: 12px 14px; border-bottom: 1px solid #efe7dc;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <div style="font-size: 15px; font-weight: 700; color: #1a1715;">${title}</div>
                  ${
                    varLabel
                      ? `<div style="font-size: 13px; color: #7a5d2e; margin-top: 2px;">Opção: ${varLabel}</div>`
                      : ""
                  }
                </td>
                <td align="right" style="vertical-align: top; white-space: nowrap; font-size: 14px;">
                  ${unitPriceHtml}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      `;
          })
          .join("")
      : `
        <tr>
          <td style="padding: 12px 14px; font-size: 14px; color: #554d44;">
            Molde Digital
          </td>
        </tr>
      `;

  const html = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #faf8f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1a1715;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf8f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 580px; background-color: #ffffff; border-radius: 12px; border: 1px solid #ebdccb; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
          <tr>
            <td style="background-color: #8f1a20; padding: 22px 32px; text-align: center;">
              <h1 style="margin: 0; font-family: Georgia, serif; font-size: 24px; color: #ffffff; font-weight: normal; letter-spacing: 0.04em;">Nova Venda Confirmada! 🎉</h1>
              <p style="margin: 4px 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #e8c78c; font-weight: 600;">Ateliê Grazyela Couto · Loja de Moldes</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 30px 32px;">
              <p style="margin: 0 0 18px; font-size: 15px; line-height: 1.6; color: #4a4035;">
                Você acabou de realizar uma nova venda no site. O acesso da aluna aos arquivos já foi liberado automaticamente.
              </p>

              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf7f2; border: 1px solid #ebdccb; border-radius: 8px; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 14px 16px; font-size: 14px; line-height: 1.65; color: #3a322a;">
                    <div><strong>Compradora:</strong> ${escapeHtml(customerName || "Costureira")}</div>
                    <div><strong>E-mail:</strong> ${escapeHtml(customerEmail || "Não informado")}</div>
                    ${orderId ? `<div><strong>Pedido:</strong> ${escapeHtml(orderId)}</div>` : ""}
                    <div><strong>Valor Total Pago:</strong> <span style="font-size: 16px; font-weight: 800; color: #166534;">${escapeHtml(formattedTotal)}</span></div>
                  </td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fdfbf7; border: 1px solid #ebdccb; border-radius: 8px; margin-bottom: 24px; overflow: hidden;">
                <tr>
                  <td style="background-color: #f6efe4; padding: 10px 14px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #7a5d2e; font-weight: 700;">
                    Itens Adquiridos
                  </td>
                </tr>
                ${itemsHtml}
              </table>

              <div style="text-align: center; margin: 22px 0;">
                <a href="${escapeHtml(adminUrl)}" target="_blank" style="display: inline-block; background-color: #8f1a20; color: #ffffff; padding: 14px 28px; font-size: 14px; font-weight: bold; text-decoration: none; border-radius: 6px; letter-spacing: 0.04em;">
                  Abrir Painel Admin →
                </a>
              </div>

              <p style="margin: 0; font-size: 12px; color: #7a7065; text-align: center; line-height: 1.5;">
                Você pode clicar diretamente em <strong>Responder</strong> neste e-mail para falar com a compradora.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f7f3ee; padding: 16px 32px; text-align: center; border-top: 1px solid #ebdccb;">
              <p style="margin: 0; font-size: 12px; color: #8c827a;">
                Ateliê Grazyela Couto · <a href="https://www.grazyelacouto.com.br" style="color: #7a5d2e; text-decoration: none;">grazyelacouto.com.br</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      replyTo: customerEmail || getReplyToAddress(),
      subject,
      html,
    });

    if (error) {
      console.error("Erro ao enviar notificação de venda via Resend:", error);
      return { success: false, error };
    }
    return { success: true, id: data?.id };
  } catch (err) {
    console.error("Falha ao enviar notificação de venda:", err);
    return { success: false, error: err.message };
  }
}

export async function forwardReceivedEmail({ emailId }) {
  const resend = getResend();
  if (!resend) {
    console.warn("Aviso: RESEND_API_KEY não configurada. Encaminhamento ignorado.");
    return { success: false, reason: "no_api_key" };
  }

  if (!emailId) {
    return { success: false, reason: "missing_email_id" };
  }

  // 1. Busca o conteúdo completo do e-mail recebido na API do Resend
  const { data: emailRecord, error: fetchError } =
    await resend.emails.receiving.get(emailId);

  if (fetchError || !emailRecord) {
    console.error("Erro ao buscar e-mail recebido no Resend:", fetchError);
    return { success: false, error: fetchError || "not_found" };
  }

  // 2. Filtra para encaminhar apenas e-mails destinados ao domínio da Grazyela
  const allowedDomain = (
    process.env.EMAIL_INBOUND_DOMAIN || DEFAULT_INBOUND_DOMAIN
  )
    .trim()
    .toLowerCase();

  const allRecipients = [
    ...(Array.isArray(emailRecord.to) ? emailRecord.to : []),
    ...(Array.isArray(emailRecord.cc) ? emailRecord.cc : []),
    ...(Array.isArray(emailRecord.received_for)
      ? emailRecord.received_for
      : []),
  ].map((addr) => String(addr || "").toLowerCase());

  const matchesDomain = allRecipients.some((addr) =>
    addr.includes(`@${allowedDomain}`)
  );

  if (!matchesDomain) {
    return { success: true, skipped: true, reason: "different_domain" };
  }

  // 3. Evita loop infinito de encaminhamento
  const normalizedHeaders = Object.fromEntries(
    Object.entries(emailRecord.headers || {}).map(([k, v]) => [
      k.toLowerCase(),
      v,
    ])
  );
  if (normalizedHeaders["x-grazyela-forwarded"]) {
    return { success: true, skipped: true, reason: "loop_detected" };
  }

  // 4. Baixa anexos originais, se existirem
  const forwardedAttachments = [];
  if (
    Array.isArray(emailRecord.attachments) &&
    emailRecord.attachments.length > 0
  ) {
    try {
      const { data: attachmentsList } =
        await resend.emails.receiving.attachments.list({ emailId });
      const items = attachmentsList?.data || [];

      for (const att of items) {
        if (!att?.download_url) continue;
        try {
          const response = await fetch(att.download_url);
          if (!response.ok) continue;
          const arrayBuffer = await response.arrayBuffer();
          forwardedAttachments.push({
            filename: att.filename || "anexo",
            content: Buffer.from(arrayBuffer),
            contentType: att.content_type || undefined,
          });
        } catch (attErr) {
          console.error(
            `Erro ao baixar anexo ${att.filename || att.id}:`,
            attErr
          );
        }
      }
    } catch (listErr) {
      console.error("Erro ao listar anexos do e-mail recebido:", listErr);
    }
  }

  const from =
    process.env.EMAIL_FROM || "Grazyela Couto <moldes@grazyelacouto.com.br>";
  const forwardTo = getForwardRecipients();
  const originalFrom = emailRecord.from || "Remetente desconhecido";
  const originalTo = (emailRecord.to || []).join(", ");
  const originalSubject = emailRecord.subject || "(Sem assunto)";
  const replyTo =
    (Array.isArray(emailRecord.reply_to) && emailRecord.reply_to[0]) ||
    emailRecord.from ||
    undefined;

  const originalBodyHtml = emailRecord.html
    ? emailRecord.html
    : `<div style="white-space: pre-wrap; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.6; color: #1a1715;">${escapeHtml(
        emailRecord.text || "(Mensagem sem conteúdo)"
      )}</div>`;

  const html = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1a1715;">
  <div style="background-color: #faf7f2; border: 1px solid #ebdccb; border-left: 4px solid #8f1a20; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; line-height: 1.5; color: #4a4035;">
    <div style="font-weight: 700; color: #8f1a20; margin-bottom: 4px;">📩 E-mail recebido em ${escapeHtml(
      allowedDomain
    )}</div>
    <div><strong>De:</strong> ${escapeHtml(originalFrom)}</div>
    <div><strong>Para:</strong> ${escapeHtml(originalTo)}</div>
    <div><strong>Assunto:</strong> ${escapeHtml(originalSubject)}</div>
    <div style="margin-top: 6px; font-size: 12px; color: #7a7065;">Você pode clicar diretamente em <strong>Responder</strong> para responder ao remetente original.</div>
  </div>
  <div>
    ${originalBodyHtml}
  </div>
</div>
  `.trim();

  const text = [
    `--- E-mail recebido em ${allowedDomain} ---`,
    `De: ${originalFrom}`,
    `Para: ${originalTo}`,
    `Assunto: ${originalSubject}`,
    `-------------------------------------------`,
    "",
    emailRecord.text || "(Veja a versão em HTML deste e-mail)",
  ].join("\n");

  try {
    const payload = {
      from,
      to: forwardTo,
      replyTo,
      subject: originalSubject,
      html,
      text,
      headers: {
        "X-Grazyela-Forwarded": "true",
      },
    };

    if (forwardedAttachments.length > 0) {
      payload.attachments = forwardedAttachments;
    }

    const { data, error } = await resend.emails.send(payload);

    if (error) {
      console.error("Erro ao encaminhar e-mail via Resend:", error);
      return { success: false, error };
    }

    return { success: true, id: data?.id, forwardedTo: forwardTo };
  } catch (err) {
    console.error("Falha ao encaminhar e-mail recebido:", err);
    return { success: false, error: err.message };
  }
}
