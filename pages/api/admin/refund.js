import { isAdminAuthenticated } from "../../../lib/adminAuth";
import { getOrderById, markOrderRefunded } from "../../../lib/db";
import { getStripe } from "../../../lib/stripe";

export default async function handler(req, res) {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const { orderId, reason = "" } = req.body || {};
    if (!orderId) {
      return res.status(400).json({ error: "orderId é obrigatório." });
    }

    const order = await getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Pedido não encontrado." });
    }
    if (order.status === "refunded") {
      return res.status(400).json({ error: "Este pedido já foi estornado." });
    }

    // Acesso liberado manualmente: não há cobrança, apenas revoga o acesso
    if (order.status === "granted" || !order.stripe_session_id) {
      await markOrderRefunded({
        orderId: order.id,
        amount: 0,
        reason: reason || "Acesso revogado pelo admin",
      });
      return res.status(200).json({
        success: true,
        stripeRefund: false,
        message: "Acesso revogado (pedido sem cobrança na Stripe).",
      });
    }

    const stripe = getStripe();
    let paymentIntent = order.stripe_payment_intent;
    if (!paymentIntent) {
      const session = await stripe.checkout.sessions.retrieve(
        order.stripe_session_id
      );
      paymentIntent =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;
    }

    if (!paymentIntent) {
      return res.status(400).json({
        error: "Não foi possível localizar o pagamento na Stripe para estornar.",
      });
    }

    let refund;
    try {
      refund = await stripe.refunds.create({
        payment_intent: paymentIntent,
        reason: "requested_by_customer",
        metadata: { orderId: order.id, note: String(reason).slice(0, 200) },
      });
    } catch (err) {
      // Já estornado diretamente no painel da Stripe: apenas sincroniza
      if (err?.code !== "charge_already_refunded") throw err;
      refund = { amount: order.amount_total };
    }

    await markOrderRefunded({
      orderId: order.id,
      amount: refund.amount || order.amount_total,
      reason,
    });

    return res.status(200).json({
      success: true,
      stripeRefund: true,
      amount: refund.amount || order.amount_total,
      message: "Estorno realizado na Stripe e acesso da aluna revogado.",
    });
  } catch (err) {
    console.error("Erro ao estornar pedido:", err);
    return res
      .status(500)
      .json({ error: err.message || "Erro ao processar estorno." });
  }
}
