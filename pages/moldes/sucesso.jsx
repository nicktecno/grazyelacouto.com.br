import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import styled, { keyframes } from "styled-components";
import { useCart } from "../../context/CartContext";
import {
  getPostPurchaseWhatsAppLinkLabel,
  getPostPurchaseWhatsAppUrl,
} from "../../lib/supportContact";

const WHATSAPP_POS_COMPRA_MSG =
  "Olá, acabei de comprar um molde no site da Grazyela!";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Page = styled.main`
  min-height: 85vh;
  background: #faf8f5;
  color: #1a1715;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "DM Sans", sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1.25rem 4rem;
`;

const Container = styled.div`
  width: 100%;
  max-width: 680px;
  background: #ffffff;
  border: 1px solid #e7ded4;
  border-radius: 14px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.05);
  padding: 2.5rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1.25rem;
  animation: ${fadeIn} 0.5s ease-out;

  .badgeSuccess {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.45rem 1rem;
    background: #ecfdf5;
    color: #065f46;
    border: 1px solid #a7f3d0;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  h1 {
    margin: 0;
    font-family: "Cormorant Garamond", Georgia, serif;
    font-size: clamp(2rem, 5vw, 2.5rem);
    font-weight: 700;
    color: #1a1715;
    line-height: 1.15;
  }

  .subtitle {
    margin: 0;
    font-size: 0.98rem;
    color: #60574d;
    line-height: 1.55;
  }

  .itemsStack {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    text-align: left;
  }

  .itemCard {
    background: #fdfbf7;
    border: 1px solid #ebdccb;
    border-radius: 10px;
    padding: 1.15rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.7rem;

    .itemTitle {
      font-size: 1.05rem;
      font-weight: 700;
      color: #1a1715;
    }

    .itemVar {
      display: inline-block;
      margin-top: 0.2rem;
      font-size: 0.8rem;
      font-weight: 700;
      color: #7a5d2e;
      background: #f5ecdc;
      padding: 0.2rem 0.55rem;
      border-radius: 4px;
    }

    .filesButtons {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
  }

  .btnDownload {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    width: 100%;
    padding: 0.85rem 1.15rem;
    background: #8f1a20;
    color: #ffffff !important;
    border-radius: 7px;
    font-size: 0.94rem;
    font-weight: 700;
    text-decoration: none;
    transition: all 0.2s ease;

    &:hover {
      background: #6b1217;
      transform: translateY(-1px);
    }

    &.secondary {
      background: #ffffff;
      color: #7a5d2e !important;
      border: 1px solid #d5bf9c;

      &:hover {
        background: #faf5ec;
      }
    }
  }

  .portalCard {
    width: 100%;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 10px;
    padding: 1.2rem 1.35rem;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;

    strong {
      color: #14532d;
      font-size: 0.96rem;
    }

    p {
      margin: 0;
      font-size: 0.86rem;
      color: #166534;
      line-height: 1.5;
    }

    a.portalBtn {
      align-self: flex-start;
      padding: 0.7rem 1.25rem;
      background: #166534;
      color: #ffffff;
      border-radius: 7px;
      text-decoration: none;
      font-size: 0.88rem;
      font-weight: 700;

      &:hover {
        background: #14532d;
      }
    }
  }

  .tipsBox {
    width: 100%;
    background: #faf7f2;
    border-radius: 8px;
    padding: 1rem 1.25rem;
    text-align: left;
    font-size: 0.84rem;
    color: #554d44;
    line-height: 1.5;

    strong {
      color: #1a1715;
      display: block;
      margin-bottom: 0.35rem;
      font-size: 0.88rem;
    }

    ul {
      margin: 0;
      padding-left: 1.2rem;
    }

    li {
      margin-bottom: 0.25rem;
    }
  }

  .footerLinks {
    display: flex;
    gap: 1.25rem;
    margin-top: 0.5rem;
    font-size: 0.85rem;
    flex-wrap: wrap;
    justify-content: center;

    a {
      color: #7a5d2e;
      text-decoration: underline;
      font-weight: 600;

      &:hover {
        color: #8f1a20;
      }
    }
  }
`;

export default function MoldesSucessoPage() {
  const router = useRouter();
  const { session_id } = router.query;
  const { clearCart } = useCart();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!router.isReady || !session_id) return;

    fetch(`/api/checkout/verify?session_id=${encodeURIComponent(session_id)}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData && !resData.error) {
          setData(resData);
          if (resData.paid) {
            clearCart();
          }
        } else {
          setError(resData.error || "Não foi possível verificar o pagamento");
        }
      })
      .catch(() => {
        setError("Erro de conexão ao verificar pagamento");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router.isReady, session_id, clearCart]);

  return (
    <>
      <Head>
        <title>Pagamento Confirmado — Loja de Moldes Grazyela Couto</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <Page>
        <Container>
          {loading ? (
            <div style={{ padding: "3rem 1rem", color: "#7a7065" }}>
              Verificando seu pagamento na Stripe...
            </div>
          ) : error ? (
            <>
              <span style={{ fontSize: "2.5rem" }}>⚠️</span>
              <h1>Verificação de Pagamento</h1>
              <p className="subtitle">{error}</p>
              <Link
                href="/moldes"
                prefetch={false}
                style={{ marginTop: "1rem", color: "#8f1a20", fontWeight: "700" }}
              >
                ← Voltar para a Loja de Moldes
              </Link>
            </>
          ) : data?.paid ? (
            <>
              <div className="badgeSuccess">
                <span>✓</span>
                <span>Pagamento Confirmado</span>
              </div>

              <h1>Seus Moldes estão Liberados!</h1>
              <p className="subtitle">
                Olá, <strong>{data.customerName}</strong>! Comprovante enviado
                para <strong>{data.customerEmail}</strong>.
              </p>

              {/* LISTA DE TODOS OS MOLDES / ARQUIVOS ADQUIRIDOS */}
              <div className="itemsStack">
                {Array.isArray(data.items) && data.items.length > 0 ? (
                  data.items.map((item) => (
                    <div key={item.id} className="itemCard">
                      <div>
                        <div className="itemTitle">{item.moldeTitle}</div>
                        {item.variationLabel && (
                          <span className="itemVar">{item.variationLabel}</span>
                        )}
                      </div>
                      <div className="filesButtons">
                        {(item.files || []).map((file, idx) => (
                          <a
                            key={idx}
                            href={file.downloadUrl}
                            className={`btnDownload ${
                              idx > 0 ? "secondary" : ""
                            }`}
                          >
                            <span>📥 {file.label}</span>
                            <span>Baixar →</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  ))
                ) : data.downloadUrl ? (
                  <a href={data.downloadUrl} className="btnDownload">
                    <span>📥 Baixar Molde Digital em PDF</span>
                    <span>Baixar →</span>
                  </a>
                ) : null}
              </div>

              {data.accountCreated && (
                <div className="portalCard">
                  <strong>
                    🔑 Sua Área da Aluna foi criada automaticamente!
                  </strong>
                  <p>
                    Seus moldes ficam salvos com segurança na sua conta (
                    <strong>{data.customerEmail}</strong>). Você já está
                    conectada e pode baixar seus arquivos sempre que precisar.
                  </p>
                  <Link href="/minha-conta" prefetch={false} className="portalBtn">
                    Acessar Minha Biblioteca de Moldes →
                  </Link>
                </div>
              )}

              <div className="tipsBox">
                <strong>📏 Instruções para Impressão em Casa:</strong>
                <ul>
                  <li>
                    Imprima em folhas sulfite normais no formato{" "}
                    <strong>A4</strong>.
                  </li>
                  <li>
                    Nas configurações da impressora, selecione{" "}
                    <strong>Escala 100% / Tamanho Real</strong> (não use
                    &quot;ajustar à página&quot;).
                  </li>
                  <li>
                    Confira o quadrado de teste de <strong>5x5 cm</strong> na
                    folha 1 antes de cortar.
                  </li>
                  <li>Junte as folhas seguindo as linhas-guia numeradas.</li>
                </ul>
              </div>

              <div className="footerLinks">
                <Link href="/minha-conta" prefetch={false}>Ir para Minha Conta</Link>
                <Link href="/moldes" prefetch={false}>Voltar para a Loja de Moldes</Link>
                <a
                  href={getPostPurchaseWhatsAppUrl(WHATSAPP_POS_COMPRA_MSG)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {getPostPurchaseWhatsAppLinkLabel()}
                </a>
              </div>
            </>
          ) : (
            <>
              <span style={{ fontSize: "2.5rem" }}>⏳</span>
              <h1>Pagamento em Processamento</h1>
              <p className="subtitle">
                A confirmação do Pix pode levar alguns instantes. Assim que
                aprovado pela Stripe, seus moldes serão liberados
                automaticamente na sua{" "}
                <strong>Área da Aluna</strong> e enviados para o seu e-mail.
              </p>
              <Link
                href="/minha-conta"
                prefetch={false}
                style={{ marginTop: "0.75rem", color: "#8f1a20", fontWeight: "700" }}
              >
                Acessar Minha Conta →
              </Link>
            </>
          )}
        </Container>
      </Page>
    </>
  );
}
