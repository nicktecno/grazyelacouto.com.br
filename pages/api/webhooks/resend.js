import { forwardReceivedEmail, getResend } from "../../../lib/email";

export const config = {
  api: {
    bodyParser: false,
  },
};

async function getRawBody(readable) {
  const chunks = [];
  for await (const chunk of readable) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  let event;

  try {
    const rawBody = await getRawBody(req);
    const webhookSecret = (process.env.RESEND_WEBHOOK_SECRET || "").trim();
    const resend = getResend();

    if (webhookSecret && resend) {
      const id = req.headers["svix-id"] || req.headers["webhook-id"] || "";
      const timestamp =
        req.headers["svix-timestamp"] || req.headers["webhook-timestamp"] || "";
      const signature =
        req.headers["svix-signature"] || req.headers["webhook-signature"] || "";

      if (!id || !timestamp || !signature) {
        return res
          .status(400)
          .json({ error: "Cabeçalhos de assinatura do webhook ausentes." });
      }

      event = resend.webhooks.verify({
        payload: rawBody,
        headers: { id, timestamp, signature },
        webhookSecret,
      });
    } else {
      event = JSON.parse(rawBody);
    }
  } catch (err) {
    console.error("Erro na validação do webhook do Resend:", err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  if (event?.type === "email.received") {
    const emailId = event?.data?.email_id;
    if (!emailId) {
      return res.status(400).json({ error: "email_id ausente no evento." });
    }

    const result = await forwardReceivedEmail({ emailId });
    if (!result.success) {
      return res.status(500).json({
        error: "Falha ao encaminhar e-mail recebido",
        details: result.error || result.reason,
      });
    }

    return res.status(200).json({ received: true, ...result });
  }

  return res.status(200).json({ received: true, ignored: event?.type || null });
}
