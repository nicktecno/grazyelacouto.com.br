import { getAuthenticatedCustomer } from "../../../lib/customerAuth";
import { getCustomerLibrary, isDatabaseConfigured } from "../../../lib/db";
import { getMoldes } from "../../../lib/moldesStorage";
import { resolveOrderItemFiles } from "../../../lib/orderItemFiles";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      error: "Banco de dados Neon (DATABASE_URL) não configurado.",
    });
  }

  try {
    const customer = await getAuthenticatedCustomer(req);
    if (!customer) {
      return res.status(401).json({ error: "Não autenticado." });
    }

    const { orders, items } = await getCustomerLibrary(
      customer.id,
      customer.email
    );

    const moldes = await getMoldes();
    const moldesById = new Map(moldes.map((m) => [m.id, m]));

    const safeItems = items.map((it) => {
      const molde = moldesById.get(it.molde_id) || null;
      const files = resolveOrderItemFiles(it, molde);
      return {
        id: it.id,
        orderId: it.order_id,
        moldeId: it.molde_id,
        moldeTitle: it.molde_title,
        moldeImage: it.molde_image || "/images/bio/molde_blusa_simples.webp",
        variationId: it.variation_id,
        variationLabel: it.variation_label,
        selectedOptions: it.selected_options || {},
        unitAmount: it.unit_amount,
        purchasedAt: it.order_paid_at || it.order_created_at || it.created_at,
        downloadCount: it.download_count || 0,
        files: files.map((f, idx) => ({
          label: f.label || `Arquivo #${idx + 1}`,
          type: f.type || "a4",
          downloadUrl: `/api/customer/download?itemId=${encodeURIComponent(
            it.id
          )}&fileIndex=${idx}`,
        })),
      };
    });

    const safeOrders = orders.map((o) => ({
      id: o.id,
      status: o.status,
      amountTotal: o.amount_total,
      currency: o.currency,
      paidAt: o.paid_at || o.created_at,
      items: safeItems.filter((it) => it.orderId === o.id),
    }));

    return res.status(200).json({
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name || "",
        hasPassword: Boolean(customer.password_hash),
      },
      orders: safeOrders,
      items: safeItems,
    });
  } catch (err) {
    console.error("Erro ao carregar biblioteca da compradora:", err);
    return res
      .status(500)
      .json({ error: "Erro ao carregar seus moldes adquiridos." });
  }
}
