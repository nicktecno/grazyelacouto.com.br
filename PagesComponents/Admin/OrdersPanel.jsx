import React, { useState, useEffect, useCallback } from "react";
import { formatBRLFromCents } from "../../lib/moldeUtils";

function formatDateTimeBR(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function OrdersPanel({ moldes = [], onToast }) {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [orders, setOrders] = useState([]);
  const [customersCount, setCustomersCount] = useState(0);

  // Form de liberação manual
  const [grantEmail, setGrantEmail] = useState("");
  const [grantName, setGrantName] = useState("");
  const [grantMoldeId, setGrantMoldeId] = useState("");
  const [grantVarId, setGrantVarId] = useState("");
  const [grantSendEmail, setGrantSendEmail] = useState(true);
  const [granting, setGranting] = useState(false);

  const selectedMolde = moldes.find((m) => m.id === grantMoldeId);
  const selectedVariations = Array.isArray(selectedMolde?.variations)
    ? selectedMolde.variations
    : [];

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setConfigured(data.configured !== false);
        setOrders(data.orders || []);
        setCustomersCount(data.customersCount || 0);
      }
    } catch {
      onToast?.("Falha ao carregar pedidos", "error");
    } finally {
      setLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!grantMoldeId && moldes.length > 0) {
      setGrantMoldeId(moldes[0].id);
    }
  }, [moldes, grantMoldeId]);

  const [refundingId, setRefundingId] = useState(null);

  const handleRefund = async (ord) => {
    const isManual = ord.status === "granted";
    const msg = isManual
      ? `Revogar o acesso de ${ord.customer_email} a este pedido?`
      : `Estornar ${formatBRLFromCents(ord.amount_total)} para ${ord.customer_email}?\n\nO valor será devolvido na Stripe e o acesso aos moldes será removido da Área da Aluna. Esta ação não pode ser desfeita.`;
    if (!window.confirm(msg)) return;

    setRefundingId(ord.id);
    try {
      const res = await fetch("/api/admin/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: ord.id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onToast?.(data.message || "Estorno realizado!");
        loadOrders();
      } else {
        onToast?.(data.error || "Erro ao estornar", "error");
      }
    } catch {
      onToast?.("Falha de rede ao estornar", "error");
    } finally {
      setRefundingId(null);
    }
  };

  const handleGrant = async (e) => {
    e.preventDefault();
    if (!grantEmail.trim() || !grantMoldeId) return;

    setGranting(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: grantEmail.trim(),
          name: grantName.trim(),
          moldeId: grantMoldeId,
          variationId: grantVarId,
          sendEmail: grantSendEmail,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onToast?.(
          `Acesso liberado para ${data.customerEmail} na Área da Aluna!`
        );
        setGrantEmail("");
        setGrantName("");
        setGrantVarId("");
        loadOrders();
      } else {
        onToast?.(data.error || "Erro ao liberar acesso", "error");
      }
    } catch {
      onToast?.("Falha de rede ao liberar acesso", "error");
    } finally {
      setGranting(false);
    }
  };

  if (!configured && !loading) {
    return (
      <div
        style={{
          background: "#fffbeb",
          border: "1px solid #fde68a",
          borderRadius: "10px",
          padding: "1.5rem",
          color: "#78350f",
          lineHeight: 1.6,
        }}
      >
        <h3 style={{ margin: "0 0 0.5rem" }}>
          🔌 Banco de Dados Neon Postgres ainda não conectado
        </h3>
        <p style={{ margin: 0, fontSize: "0.92rem" }}>
          Adicione a variável <code>DATABASE_URL</code> do seu projeto Neon no{" "}
          <code>.env</code> local e nas variáveis de ambiente da Vercel. Assim
          que conectada, as tabelas de alunas, pedidos e downloads protegidos
          são criadas automaticamente no primeiro acesso!
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* RESUMO */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e7dfd4",
            borderRadius: "10px",
            padding: "1.1rem 1.3rem",
          }}
        >
          <div style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "#7a7065" }}>
            Pedidos Confirmados
          </div>
          <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#1a1715", marginTop: "0.25rem" }}>
            {orders.length}
          </div>
        </div>
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e7dfd4",
            borderRadius: "10px",
            padding: "1.1rem 1.3rem",
          }}
        >
          <div style={{ fontSize: "0.76rem", fontWeight: 700, textTransform: "uppercase", color: "#7a7065" }}>
            Alunas Cadastradas
          </div>
          <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#8f1a20", marginTop: "0.25rem" }}>
            {customersCount}
          </div>
        </div>
      </div>

      {/* LIBERAÇÃO MANUAL DE ACESSO */}
      <form
        onSubmit={handleGrant}
        style={{
          background: "#ffffff",
          border: "1px solid #e7dfd4",
          borderRadius: "12px",
          padding: "1.35rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div>
          <h3 style={{ margin: "0 0 0.25rem", fontSize: "1.05rem", color: "#1a1715" }}>
            🎁 Liberar Acesso Manual para uma Aluna
          </h3>
          <p style={{ margin: 0, fontSize: "0.84rem", color: "#6b6155" }}>
            Ideal para vendas pelo WhatsApp/Pix direto ou cortesias: cria a conta da aluna e libera o molde instantaneamente em{" "}
            <code>/minha-conta</code>.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "0.75rem",
          }}
        >
          <input
            type="email"
            placeholder="E-mail da aluna *"
            value={grantEmail}
            onChange={(e) => setGrantEmail(e.target.value)}
            required
            style={{
              padding: "0.7rem 0.9rem",
              borderRadius: "6px",
              border: "1px solid #d5cbbf",
              fontSize: "0.9rem",
            }}
          />
          <input
            type="text"
            placeholder="Nome da aluna (opcional)"
            value={grantName}
            onChange={(e) => setGrantName(e.target.value)}
            style={{
              padding: "0.7rem 0.9rem",
              borderRadius: "6px",
              border: "1px solid #d5cbbf",
              fontSize: "0.9rem",
            }}
          />
          <select
            value={grantMoldeId}
            onChange={(e) => {
              setGrantMoldeId(e.target.value);
              setGrantVarId("");
            }}
            style={{
              padding: "0.7rem 0.9rem",
              borderRadius: "6px",
              border: "1px solid #d5cbbf",
              fontSize: "0.9rem",
            }}
          >
            {moldes.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>

          {selectedVariations.length > 0 && (
            <select
              value={grantVarId}
              onChange={(e) => setGrantVarId(e.target.value)}
              style={{
                padding: "0.7rem 0.9rem",
                borderRadius: "6px",
                border: "1px solid #d5cbbf",
                fontSize: "0.9rem",
              }}
            >
              <option value="">Padrão do molde</option>
              {selectedVariations.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              fontSize: "0.85rem",
              color: "#4a4035",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={grantSendEmail}
              onChange={(e) => setGrantSendEmail(e.target.checked)}
            />
            Enviar e-mail avisando a aluna que o molde já está liberado
          </label>

          <button
            type="submit"
            disabled={granting}
            style={{
              padding: "0.7rem 1.35rem",
              background: "#8f1a20",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              fontWeight: 700,
              fontSize: "0.88rem",
              cursor: granting ? "not-allowed" : "pointer",
            }}
          >
            {granting ? "Liberando..." : "✓ Liberar Molde Agora"}
          </button>
        </div>
      </form>

      {/* LISTA DE PEDIDOS */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e7dfd4",
          borderRadius: "12px",
          padding: "1.35rem 1.5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1rem",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "1.05rem" }}>
            Histórico de Compras & Acessos
          </h3>
          <button
            type="button"
            onClick={loadOrders}
            style={{
              padding: "0.4rem 0.85rem",
              background: "#faf8f5",
              border: "1px solid #dcd3c7",
              borderRadius: "6px",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ↻ Atualizar
          </button>
        </div>

        {loading ? (
          <p style={{ color: "#7a7065", fontSize: "0.9rem" }}>
            Carregando pedidos...
          </p>
        ) : orders.length === 0 ? (
          <p style={{ color: "#7a7065", fontSize: "0.9rem" }}>
            Ainda não há pedidos confirmados registrados no banco.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
            {orders.map((ord) => (
              <div
                key={ord.id}
                style={{
                  border: "1px solid #ece3d6",
                  borderRadius: "8px",
                  padding: "0.95rem 1.1rem",
                  background: "#fdfcf9",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                    marginBottom: "0.45rem",
                  }}
                >
                  <div>
                    <strong style={{ color: "#1a1715" }}>
                      {ord.customer_name || "Aluna"}
                    </strong>{" "}
                    <span style={{ color: "#7a5d2e", fontSize: "0.86rem" }}>
                      ({ord.customer_email})
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span style={{ fontSize: "0.8rem", color: "#7a7065" }}>
                      {formatDateTimeBR(ord.paid_at || ord.created_at)}
                    </span>
                    <span
                      style={{
                        background:
                          ord.status === "refunded"
                            ? "#fef2f2"
                            : ord.status === "granted"
                            ? "#eff6ff"
                            : "#f0fdf4",
                        color:
                          ord.status === "refunded"
                            ? "#b91c1c"
                            : ord.status === "granted"
                            ? "#1d4ed8"
                            : "#166534",
                        padding: "0.2rem 0.55rem",
                        borderRadius: "999px",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                      }}
                    >
                      {ord.status === "refunded"
                        ? `Estornado${
                            ord.refund_amount > 0
                              ? ` · ${formatBRLFromCents(ord.refund_amount)}`
                              : ""
                          }`
                        : ord.status === "granted"
                        ? "Manual"
                        : formatBRLFromCents(ord.amount_total)}
                    </span>
                    {ord.status !== "refunded" && (
                      <button
                        type="button"
                        onClick={() => handleRefund(ord)}
                        disabled={refundingId === ord.id}
                        style={{
                          padding: "0.25rem 0.65rem",
                          background: "#ffffff",
                          border: "1px solid #e7b4b4",
                          color: "#b91c1c",
                          borderRadius: "6px",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          cursor: refundingId === ord.id ? "wait" : "pointer",
                        }}
                      >
                        {refundingId === ord.id
                          ? "Processando..."
                          : ord.status === "granted"
                          ? "Revogar acesso"
                          : "↩ Estornar"}
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ fontSize: "0.85rem", color: "#4a4035" }}>
                  {(ord.items || []).map((it) => (
                    <div key={it.id} style={{ marginTop: "0.2rem" }}>
                      • <strong>{it.molde_title}</strong>
                      {it.variation_label ? ` — ${it.variation_label}` : ""}{" "}
                      <span style={{ color: "#7a7065", fontSize: "0.78rem" }}>
                        ({it.download_count || 0} download
                        {it.download_count === 1 ? "" : "s"})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
