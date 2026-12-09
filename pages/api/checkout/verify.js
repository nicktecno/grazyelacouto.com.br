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
} from "../../../lib/db";
import { setCustomerSessionCookie } from "../../../lib/customerAuth";
import {
  getEffectiveFiles,
  getVariationDisplayLabel,
} from "../../../lib/moldeUtils";
import { getSiteOrigin } from "../../../lib/siteUrl";

async function buildFallbackItemsFromSession(session) {
  const moldeId = session.metadata?.moldeId;
  const variationId = session.metadata?.variationId;
  if (!moldeId) return [];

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
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { session_id } = req.query;

  if (!session_id || typeof session_id !== "string") {
    return res.status(400).json({ error: "session_id é obrigatório" });
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (!session) {
      return res.status(404).json({ error: "Sessão não encontrada" });
    }

    const isPaid = session.payment_status === "paid";
    const customerEmail = session.customer_details?.email || "";
    const customerName = session.customer_details?.name || "Costureira";
    const orderId = session.metadata?.orderId || "";
    const origin = getSiteOrigin();

    if (isDatabaseConfigured()) {
      const fallbackItems = await buildFallbackItemsFromSession(session);
      let orderData = null;

      if (isPaid) {
        orderData = await markOrderPaid({
          stripeSessionId: session.id,
          orderId,
          customerEmail,
          customerName,
          paymentIntent:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : "",
          amountTotal: session.amount_total || 0,
          fallbackItems,
        });

        // Autentica a compradora automaticamente na Área da Aluna
        if (orderData?.customer) {
          setCustomerSessionCookie(res, orderData.customer);
        }

        // Envia e-mails de confirmação (compradora + vendedora) apenas uma vez
        if (orderData?.order && !orderData.alreadyEmailSent) {
          const claimed = await markOrderEmailSent(orderData.order.id);
          if (claimed) {
            const emailTasks = [
              sendSaleNotificationEmail({
                customerName,
                customerEmail,
                orderId: orderData.order.id,
                amountTotal:
                  orderData.order.amount_total || session.amount_total || 0,
                items: orderData.items || [],
                adminUrl: `${origin}/admin`,
              }),
            ];
            if (customerEmail) {
              emailTasks.push(
                sendOrderConfirmationEmail({
                  to: customerEmail,
                  customerName,
                  orderId: orderData.order.id,
                  items: orderData.items || [],
                  portalUrl: `${origin}/minha-conta`,
                })
              );
            }
            await Promise.allSettled(emailTasks);
          }
        }
      }

      const items = (orderData?.items || []).map((it) => {
        const files = Array.isArray(it.files) ? it.files : [];
        return {
          id: it.id,
          moldeId: it.molde_id,
          moldeTitle: it.molde_title,
          moldeImage: it.molde_image,
          variationLabel: it.variation_label,
          selectedOptions: it.selected_options || {},
          unitAmount: it.unit_amount,
          files: files.map((f, idx) => ({
            label: f.label || `Arquivo #${idx + 1}`,
            type: f.type || "a4",
            downloadUrl: `/api/customer/download?itemId=${encodeURIComponent(
              it.id
            )}&fileIndex=${idx}&session_id=${encodeURIComponent(session.id)}`,
          })),
        };
      });

      const firstTitle =
        items[0]?.moldeTitle || session.metadata?.moldeTitle || "Molde Digital";

      return res.status(200).json({
        paid: isPaid,
        status: session.payment_status,
        orderId: orderData?.order?.id || orderId || "",
        accountCreated: Boolean(orderData?.customer),
        customerName,
        customerEmail,
        productTitle:
          items.length > 1
            ? `${items.length} Moldes Digitais`
            : items[0]?.variationLabel
            ? `${firstTitle} (${items[0].variationLabel})`
            : firstTitle,
        downloadUrl: items[0]?.files?.[0]?.downloadUrl || "",
        items,
        amountTotal: session.amount_total ? session.amount_total / 100 : 0,
      });
    }

    // Fallback legado sem Neon configurado
    const fallbackItems = await buildFallbackItemsFromSession(session);
    const first = fallbackItems[0];
    const rawPdf =
      first?.files?.[0]?.url ||
      session.metadata?.pdfFile ||
      "/downloads/lista-de-materiais-basicos-grazyela-couto.pdf";
    const productTitle = first
      ? `${first.moldeTitle}${
          first.variationLabel ? ` (${first.variationLabel})` : ""
        }`
      : session.metadata?.moldeTitle || "Molde Digital";

    if (isPaid && customerEmail) {
      await Promise.allSettled([
        sendMoldeEmail({
          to: customerEmail,
          customerName,
          productTitle,
          downloadUrl: rawPdf,
        }),
        sendSaleNotificationEmail({
          customerName,
          customerEmail,
          orderId: session.id,
          amountTotal: session.amount_total || 0,
          items: fallbackItems,
          adminUrl: `${origin}/admin`,
        }),
      ]);
    }

    return res.status(200).json({
      paid: isPaid,
      status: session.payment_status,
      accountCreated: false,
      customerName,
      customerEmail,
      productTitle,
      downloadUrl: rawPdf,
      items: first
        ? [
            {
              id: "legacy-1",
              moldeId: first.moldeId,
              moldeTitle: first.moldeTitle,
              variationLabel: first.variationLabel,
              files: first.files.map((f) => ({
                label: f.label,
                type: f.type,
                downloadUrl: f.url,
              })),
            },
          ]
        : [],
      amountTotal: session.amount_total ? session.amount_total / 100 : 0,
    });
  } catch (err) {
    console.error("Erro ao verificar sessão da Stripe:", err);
    return res
      .status(500)
      .json({ error: "Erro ao verificar pagamento", details: err.message });
  }
}
