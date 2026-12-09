import { getStripe } from "../../../lib/stripe";
import { getMoldes } from "../../../lib/moldesStorage";
import {
  sendMoldeEmail,
  sendOrderConfirmationEmail,
  sendSaleNotificationEmail,
} from "../../../lib/email";
import {
  isDatabaseConfigured,
  markOrderEmailSent,
  markOrderPaid,
  markOrderRefunded,
} from "../../../lib/db";
import {
  getEffectiveFiles,
  getVariationDisplayLabel,
} from "../../../lib/moldeUtils";
import { getSiteOrigin } from "../../../lib/siteUrl";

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

async function buildFallbackItemsFromSession(session) {
  const moldeId = session.metadata?.moldeId;
  const variationId = session.metadata?.variationId;
  if (!moldeId) return [];

  try {
    const moldes = await getMoldes();
    const molde = moldes.find((m) => m.id === moldeId);
    if (!molde) return [];

    const variation =
      variationId && Array.isArray(molde.variations)
        ? molde.variations.find((v) => v.id === variationId)
        : null;

    return [
      {
        moldeId: molde.id,
        moldeTitle: molde.title,
        moldeImage: molde.image || "",
        variationId: variation?.id || "",
        variationLabel: getVariationDisplayLabel(variation),
        selectedOptions: variation?.selectedOptions || {},
        unitAmount: session.amount_total || 0,
        files: getEffectiveFiles(molde, variation),
      },
    ];
  } catch {
    return [];
  }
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
      event = JSON.parse(rawBody.toString("utf8"));
    }
  } catch (err) {
    console.error("Erro na validação do webhook da Stripe:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Estorno feito direto no painel da Stripe: sincroniza e revoga o acesso
  if (event.type === "charge.refunded" && isDatabaseConfigured()) {
    const charge = event.data.object;
    const fullyRefunded =
      charge.refunded || (charge.amount_refunded || 0) >= (charge.amount || 1);
    if (fullyRefunded && charge.payment_intent) {
      try {
        await markOrderRefunded({
          paymentIntent: charge.payment_intent,
          amount: charge.amount_refunded || 0,
          reason: "Estorno realizado na Stripe",
        });
      } catch (err) {
        console.error("Erro ao sincronizar estorno:", err);
      }
    }
    return res.status(200).json({ received: true });
  }

  const isCompletedEvent =
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded";

  if (isCompletedEvent) {
    const session = event.data.object;
    const isPaid =
      session.payment_status === "paid" ||
      event.type === "checkout.session.async_payment_succeeded";

    if (!isPaid) {
      return res.status(200).json({ received: true, waitingPayment: true });
    }

    const email = session.customer_details?.email || "";
    const name = session.customer_details?.name || "Costureira";
    const orderId = session.metadata?.orderId || "";
    const origin = getSiteOrigin();

    if (isDatabaseConfigured()) {
      try {
        const fallbackItems = await buildFallbackItemsFromSession(session);
        const result = await markOrderPaid({
          stripeSessionId: session.id,
          orderId,
          customerEmail: email,
          customerName: name,
          paymentIntent:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : "",
          amountTotal: session.amount_total || 0,
          fallbackItems,
        });

        if (result?.order && !result.alreadyEmailSent) {
          const claimed = await markOrderEmailSent(result.order.id);
          if (claimed) {
            const emailTasks = [
              sendSaleNotificationEmail({
                customerName: name,
                customerEmail: email,
                orderId: result.order.id,
                amountTotal: result.order.amount_total || session.amount_total || 0,
                items: result.items || [],
                adminUrl: `${origin}/admin`,
              }),
            ];
            if (email) {
              emailTasks.push(
                sendOrderConfirmationEmail({
                  to: email,
                  customerName: name,
                  orderId: result.order.id,
                  items: result.items || [],
                  portalUrl: `${origin}/minha-conta`,
                })
              );
            }
            await Promise.allSettled(emailTasks);
          }
        }
      } catch (err) {
        console.error("Erro ao processar pedido pago no Neon:", err);
      }
    } else if (email) {
      // Fallback legado sem Neon configurado
      const fallbackItems = await buildFallbackItemsFromSession(session);
      const first = fallbackItems[0];
      const downloadUrl =
        first?.files?.[0]?.url ||
        session.metadata?.pdfFile ||
        "/downloads/lista-de-materiais-basicos-grazyela-couto.pdf";
      const productTitle = first
        ? `${first.moldeTitle}${
            first.variationLabel ? ` (${first.variationLabel})` : ""
          }`
        : session.metadata?.moldeTitle || "Molde Digital";

      try {
        await Promise.allSettled([
          sendMoldeEmail({
            to: email,
            customerName: name,
            productTitle,
            downloadUrl,
          }),
          sendSaleNotificationEmail({
            customerName: name,
            customerEmail: email,
            orderId: session.id,
            amountTotal: session.amount_total || 0,
            items: fallbackItems,
            adminUrl: `${origin}/admin`,
          }),
        ]);
      } catch (emailErr) {
        console.error("Erro ao enviar e-mail via webhook:", emailErr);
      }
    }
  }

  return res.status(200).json({ received: true });
}
