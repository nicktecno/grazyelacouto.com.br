import { Resend } from "resend";

let resendClient = null;

function getResend() {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) return null;
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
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
                Ficou com alguma dúvida de montagem ou precisa de ajuda? Fale comigo diretamente pelo WhatsApp:
              </p>
              <p style="margin: 0;">
                <a href="https://wa.me/5513997637854?text=Ol%C3%A1%2C%20comprei%20o%20molde%20${encodeURIComponent(productTitle)}%20e%20gostaria%20de%20uma%20ajuda!" style="color: #8f1a20; font-weight: bold; text-decoration: underline; font-size: 14px;">
                  💬 Falar com a Grazyela no WhatsApp
                </a>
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
