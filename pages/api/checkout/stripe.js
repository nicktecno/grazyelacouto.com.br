import { getStripe } from "../../../lib/stripe";
import { getMoldes } from "../../../lib/moldesStorage";
import { getSiteOrigin } from "../../../lib/siteUrl";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { moldeId, variationId } = req.body || {};

    if (!moldeId) {
      return res.status(400).json({ error: "moldeId é obrigatório" });
    }

    const moldes = await getMoldes();
    const molde = moldes.find((m) => m.id === moldeId);

    if (!molde) {
      return res.status(404).json({ error: "Molde não encontrado" });
    }

    let variation = null;
    if (variationId && Array.isArray(molde.variations)) {
      variation = molde.variations.find((v) => v.id === variationId);
    }

    // Determinar preço em Reais (BRL)
    let rawPrice = variation?.price || molde.price;
    if (!rawPrice) {
      // Se não tem preço direto, tenta extrair dígitos da string (ex: "R$ 37,00" -> 37.00)
      const priceStr = variation?.price || molde.sizes || "";
      const match = priceStr.match(/(\d+[.,]?\d*)/);
      rawPrice = match ? match[1].replace(",", ".") : "37.00";
    }

    const numericPrice = parseFloat(
      String(rawPrice).replace("R$", "").replace(/\s/g, "").replace(",", ".")
    );

    const finalAmount = !isNaN(numericPrice) && numericPrice > 0
      ? Math.round(numericPrice * 100)
      : 3700; // Padrão R$ 37,00

    const stripe = getStripe();
    const origin = getSiteOrigin();

    const productName = variation
      ? `${molde.title} (${variation.name})`
      : molde.title;

    const sessionImages = [];
    if (molde.image && typeof molde.image === "string") {
      if (molde.image.startsWith("http")) {
        sessionImages.push(molde.image);
      } else if (molde.image.startsWith("/")) {
        sessionImages.push(`${origin}${molde.image}`);
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "pt-BR",
      payment_method_types: ["card", "boleto"],
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: productName,
              description:
                molde.description?.slice(0, 200) ||
                "Molde digital em PDF pronto para imprimir em folha A4 com gabarito de escala.",
              images: sessionImages.length > 0 ? sessionImages : undefined,
            },
            unit_amount: finalAmount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        moldeId: molde.id,
        moldeTitle: molde.title,
        variationId: variation?.id || "",
        variationName: variation?.name || "",
        pdfFile: variation?.pdfFile || molde.pdfFile || "",
      },
      success_url: `${origin}/moldes/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/moldes`,
    });

    return res.status(200).json({ url: session.url, id: session.id });
  } catch (err) {
    console.error("Erro ao criar sessão do Stripe Checkout:", err);
    return res
      .status(500)
      .json({ error: "Erro ao iniciar pagamento", details: err.message });
  }
}
