import { getStripe } from "../../../lib/stripe";
import { getMoldes } from "../../../lib/moldesStorage";
import { sendMoldeEmail } from "../../../lib/email";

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
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    const rawBody = await getRawBody(req);
    const stripe = getStripe();

    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } else {
      // Se não houver segredo de webhook configurado, lê o payload JSON diretamente
      event = JSON.parse(rawBody.toString("utf8"));
    }
  } catch (err) {
    console.error("Erro na validação do webhook da Stripe:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Evento quando o checkout é concluído com sucesso
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    const email = session.customer_details?.email;
    const name = session.customer_details?.name || "Costureira";
    const moldeId = session.metadata?.moldeId;
    const variationId = session.metadata?.variationId;

    let molde = null;
    let variation = null;

    if (moldeId) {
      try {
        const moldes = await getMoldes();
        molde = moldes.find((m) => m.id === moldeId);
        if (molde && variationId && Array.isArray(molde.variations)) {
          variation = molde.variations.find((v) => v.id === variationId);
        }
      } catch (err) {
        console.error("Erro ao buscar molde no webhook:", err);
      }
    }

    const productTitle =
      variation && molde
        ? `${molde.title} (${variation.name})`
        : molde?.title || session.metadata?.moldeTitle || "Molde Digital";

    const downloadUrl =
      variation?.pdfFile ||
      molde?.pdfFile ||
      session.metadata?.pdfFile ||
      "/downloads/lista-de-materiais-basicos-grazyela-couto.pdf";

    if (email) {
      try {
        await sendMoldeEmail({
          to: email,
          customerName: name,
          productTitle,
          downloadUrl,
        });
        console.log(`E-mail com molde enviado com sucesso para ${email}`);
      } catch (emailErr) {
        console.error("Erro ao enviar e-mail via webhook:", emailErr);
      }
    }
  }

  return res.status(200).json({ received: true });
}
