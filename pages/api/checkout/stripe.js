import { getStripe } from "../../../lib/stripe";
import { getMoldes } from "../../../lib/moldesStorage";
import { getSiteOrigin } from "../../../lib/siteUrl";
import {
  attachStripeSessionToOrder,
  createPendingOrder,
  generateId,
  isDatabaseConfigured,
} from "../../../lib/db";
import {
  getEffectiveFiles,
  getVariationDisplayLabel,
  isStripeCheckoutMolde,
  parsePriceToCents,
} from "../../../lib/moldeUtils";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const body = req.body || {};
    const requestedItems =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items
        : body.moldeId
          ? [{ moldeId: body.moldeId, variationId: body.variationId || "" }]
          : [];

    if (requestedItems.length === 0) {
      return res
        .status(400)
        .json({ error: "Nenhum molde selecionado para checkout." });
    }

    const moldes = await getMoldes();
    const origin = getSiteOrigin();

    const resolvedItems = [];
    const lineItems = [];

    for (const reqItem of requestedItems) {
      const molde = moldes.find((m) => m.id === reqItem.moldeId);
      if (!molde) continue;

      let variation = null;
      if (reqItem.variationId && Array.isArray(molde.variations)) {
        variation = molde.variations.find((v) => v.id === reqItem.variationId);
      }

      if (!isStripeCheckoutMolde(molde, variation)) {
        return res.status(400).json({
          error:
            "Este molde é vendido pela Hotmart. Use o botão Comprar na Hotmart na página do produto.",
        });
      }

      const files = getEffectiveFiles(molde, variation);
      if (files.length === 0) {
        return res.status(400).json({
          error:
            "Este molde ainda não tem arquivo digital na loja. Peça ajuda pelo suporte ou aguarde a liberação.",
        });
      }

      const rawPrice = variation?.price || molde.price;
      const unitAmount = parsePriceToCents(rawPrice, 3700);
      const variationLabel = getVariationDisplayLabel(variation);
      const productName = variationLabel
        ? `${molde.title} — ${variationLabel}`
        : molde.title;

      const sessionImages = [];
      if (molde.image && typeof molde.image === "string") {
        if (molde.image.startsWith("http")) {
          sessionImages.push(molde.image);
        } else if (molde.image.startsWith("/")) {
          sessionImages.push(`${origin}${molde.image}`);
        }
      }

      resolvedItems.push({
        moldeId: molde.id,
        moldeTitle: molde.title,
        moldeImage: molde.image || "",
        variationId: variation?.id || "",
        variationLabel,
        selectedOptions: variation?.selectedOptions || {},
        unitAmount,
        files,
      });

      lineItems.push({
        price_data: {
          currency: "brl",
          product_data: {
            name: productName,
            description:
              molde.description?.slice(0, 180) ||
              "Molde digital em PDF pronto para imprimir com gabarito de escala.",
            images: sessionImages.length > 0 ? sessionImages : undefined,
          },
          unit_amount: unitAmount,
        },
        quantity: 1,
      });
    }

    if (resolvedItems.length === 0) {
      return res
        .status(404)
        .json({ error: "Nenhum dos moldes selecionados foi encontrado." });
    }

    const totalAmount = resolvedItems.reduce(
      (sum, it) => sum + it.unitAmount,
      0
    );

    let orderId = "";
    if (isDatabaseConfigured()) {
      orderId = generateId("ord");
      await createPendingOrder({
        orderId,
        items: resolvedItems,
        amountTotal: totalAmount,
      });
    }

    const stripe = getStripe();
    const firstItem = resolvedItems[0];

    const sessionPayload = {
      mode: "payment",
      locale: "pt-BR",
      line_items: lineItems,
      customer_creation: "always",
      metadata: {
        orderId: orderId || "",
        itemsCount: String(resolvedItems.length),
        moldeId: firstItem.moldeId,
        moldeTitle: firstItem.moldeTitle.slice(0, 120),
        variationId: firstItem.variationId || "",
        variationName: firstItem.variationLabel.slice(0, 120),
      },
      success_url: `${origin}/moldes/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/moldes`,
    };

    const session = await stripe.checkout.sessions.create(sessionPayload);

    if (orderId) {
      await attachStripeSessionToOrder({
        orderId,
        stripeSessionId: session.id,
      });
    }

    return res.status(200).json({
      url: session.url,
      id: session.id,
      orderId: orderId || null,
    });
  } catch (err) {
    console.error("Erro ao criar sessão do Stripe Checkout:", err);
    return res
      .status(500)
      .json({ error: "Erro ao iniciar pagamento", details: err.message });
  }
}
