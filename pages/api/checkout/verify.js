import { getStripe } from "../../../lib/stripe";
import { getMoldes } from "../../../lib/moldesStorage";
import { sendMoldeEmail } from "../../../lib/email";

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

    const isPaid =
      session.payment_status === "paid" || session.status === "complete";

    const moldeId = session.metadata?.moldeId;
    const variationId = session.metadata?.variationId;

    let molde = null;
    let variation = null;

    if (moldeId) {
      const moldes = await getMoldes();
      molde = moldes.find((m) => m.id === moldeId);
      if (molde && variationId && Array.isArray(molde.variations)) {
        variation = molde.variations.find((v) => v.id === variationId);
      }
    }

    // Identificar arquivo PDF para download
    const rawPdf =
      variation?.pdfFile ||
      molde?.pdfFile ||
      session.metadata?.pdfFile ||
      "/downloads/lista-de-materiais-basicos-grazyela-couto.pdf";

    const productTitle =
      variation && molde
        ? `${molde.title} (${variation.name})`
        : molde?.title || session.metadata?.moldeTitle || "Molde Digital";

    // Disparar e-mail com o molde via Resend se o pagamento estiver aprovado
    if (isPaid && session.customer_details?.email) {
      sendMoldeEmail({
        to: session.customer_details.email,
        customerName: session.customer_details?.name || "Costureira",
        productTitle,
        downloadUrl: rawPdf,
      }).catch((emailErr) => {
        console.error("Erro ao enviar e-mail via Resend:", emailErr);
      });
    }

    return res.status(200).json({
      paid: isPaid,
      status: session.payment_status,
      customerName: session.customer_details?.name || "Costureira",
      customerEmail: session.customer_details?.email || "",
      productTitle,
      downloadUrl: rawPdf,
      amountTotal: session.amount_total ? session.amount_total / 100 : 0,
    });
  } catch (err) {
    console.error("Erro ao verificar sessão da Stripe:", err);
    return res
      .status(500)
      .json({ error: "Erro ao verificar pagamento", details: err.message });
  }
}
