import React, { useState, useEffect } from "react";
import Link from "next/link";
import styled from "styled-components";
import { useCart } from "../../context/CartContext";
import { formatBRLFromCents } from "../../lib/moldeUtils";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(16, 14, 12, 0.55);
  backdrop-filter: blur(3px);
  z-index: 2200;
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  pointer-events: ${({ $open }) => ($open ? "auto" : "none")};
  transition: opacity 0.25s ease;
`;

const Drawer = styled.aside`
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  height: 100dvh;
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  z-index: 2201;
  box-shadow: -12px 0 36px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  transform: translateX(${({ $open }) => ($open ? "0%" : "100%")});
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "DM Sans", sans-serif;
`;

const DrawerHeader = styled.div`
  padding: 1.2rem 1.4rem;
  border-bottom: 1px solid #efe7dc;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #faf8f5;

  h3 {
    margin: 0;
    font-family: Georgia, serif;
    font-size: 1.25rem;
    color: #1a1715;
  }

  button {
    background: transparent;
    border: none;
    font-size: 1.35rem;
    color: #7a7065;
    cursor: pointer;
    padding: 0.25rem 0.45rem;
    border-radius: 6px;

    &:hover {
      background: #efe7dc;
      color: #1a1715;
    }
  }
`;

const DrawerBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.2rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
`;

const CartItemCard = styled.div`
  display: flex;
  gap: 0.85rem;
  padding: 0.85rem;
  border: 1px solid #ece3d6;
  border-radius: 10px;
  background: #fdfcf9;

  img {
    width: 64px;
    height: 64px;
    border-radius: 6px;
    object-fit: cover;
    background: #f4efe9;
    flex-shrink: 0;
  }

  .info {
    flex: 1;
    min-width: 0;

    .title {
      font-size: 0.92rem;
      font-weight: 700;
      color: #1a1715;
      line-height: 1.3;
    }

    .variant {
      margin-top: 0.2rem;
      font-size: 0.78rem;
      color: #7a5d2e;
      font-weight: 600;
    }

    .bottomRow {
      margin-top: 0.45rem;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .price {
        font-size: 0.9rem;
        font-weight: 700;
        color: #8f1a20;
      }

      button {
        background: transparent;
        border: none;
        color: #9e3d36;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        padding: 0.15rem 0.35rem;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }
`;

const DrawerFooter = styled.div`
  padding: 1.15rem 1.4rem 1.35rem;
  border-top: 1px solid #efe7dc;
  background: #faf8f5;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;

  .totalRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 1rem;

    span {
      color: #554d44;
      font-weight: 600;
    }

    strong {
      font-size: 1.25rem;
      color: #1a1715;
    }
  }

  .checkoutBtn {
    width: 100%;
    padding: 0.95rem 1.2rem;
    background: #8f1a20;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    font-size: 0.96rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #6f1318;
    }

    &:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
  }

  .note {
    font-size: 0.76rem;
    color: #7a7065;
    text-align: center;
    line-height: 1.4;
  }
`;

export default function CartDrawer() {
  const { items, isOpen, totalCents, closeCart, removeItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeCart();
    };
    if (isOpen) {
      window.addEventListener("keydown", onKeyDown);
    }
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeCart]);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((it) => ({
            moldeId: it.moldeId,
            variationId: it.variationId || "",
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || "Não foi possível iniciar o pagamento.");
        setLoading(false);
      }
    } catch {
      setError("Falha de conexão com a plataforma de pagamento.");
      setLoading(false);
    }
  };

  return (
    <>
      <Overlay $open={isOpen} onClick={closeCart} aria-hidden={!isOpen} />
      <Drawer $open={isOpen} aria-label="Carrinho de Moldes">
        <DrawerHeader>
          <h3>🛒 Seu Carrinho ({items.length})</h3>
          <button type="button" onClick={closeCart} aria-label="Fechar carrinho">
            ✕
          </button>
        </DrawerHeader>

        <DrawerBody>
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2.5rem 1rem", color: "#7a7065" }}>
              <p style={{ margin: "0 0 1rem", fontSize: "0.95rem" }}>
                Seu carrinho de moldes está vazio.
              </p>
              <Link
                href="/moldes"
                prefetch={false}
                onClick={closeCart}
                style={{
                  display: "inline-block",
                  padding: "0.7rem 1.25rem",
                  background: "#8f1a20",
                  color: "#ffffff",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: 700,
                  fontSize: "0.88rem",
                }}
              >
                Explorar Moldes →
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <CartItemCard key={item.key}>
                <img
                  src={item.moldeImage || "/images/bio/molde_blusa_simples.webp"}
                  alt={item.moldeTitle}
                />
                <div className="info">
                  <div className="title">{item.moldeTitle}</div>
                  {item.variationLabel && (
                    <div className="variant">{item.variationLabel}</div>
                  )}
                  <div className="bottomRow">
                    <span className="price">
                      {formatBRLFromCents(item.unitAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      disabled={loading}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </CartItemCard>
            ))
          )}

          {error && (
            <div
              style={{
                background: "#fdf2f2",
                border: "1px solid #f8b4b4",
                color: "#9b1c1c",
                padding: "0.7rem 0.85rem",
                borderRadius: "8px",
                fontSize: "0.84rem",
              }}
            >
              {error}
            </div>
          )}
        </DrawerBody>

        {items.length > 0 && (
          <DrawerFooter>
            <div className="totalRow">
              <span>Total</span>
              <strong>{formatBRLFromCents(totalCents)}</strong>
            </div>
            <button
              type="button"
              className="checkoutBtn"
              onClick={handleCheckout}
              disabled={loading}
            >
              {loading
                ? "Preparando pagamento seguro..."
                : "Finalizar Compra Segura →"}
            </button>
            <div className="note">
              🔒 Pagamento processado pela Stripe · Acesso imediato na sua{" "}
              <strong>Área da Aluna</strong> e no e-mail.
            </div>
          </DrawerFooter>
        )}
      </Drawer>
    </>
  );
}
