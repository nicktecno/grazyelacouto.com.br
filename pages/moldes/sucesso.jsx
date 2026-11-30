import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import styled, { keyframes } from "styled-components";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Page = styled.main`
  min-height: 100vh;
  background: #faf8f5;
  color: #1a1715;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "DM Sans", sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.5rem;
`;

const Container = styled.div`
  width: 100%;
  max-width: 620px;
  background: #ffffff;
  border: 1px solid #e7ded4;
  border-radius: 12px;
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
    font-size: clamp(2rem, 5vw, 2.6rem);
    font-weight: 700;
    color: #1a1715;
    line-height: 1.15;
  }

  .subtitle {
    margin: 0;
    font-size: 1rem;
    color: #60574d;
    line-height: 1.5;
  }

  .productBox {
    width: 100%;
    background: #fdfbf7;
    border: 1px solid #ebdccb;
    border-radius: 8px;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    text-align: left;

    .label {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #7a5d2e;
    }

    .title {
      font-size: 1.15rem;
      font-weight: 700;
      color: #1a1715;
    }

    .customer {
      font-size: 0.85rem;
      color: #6b6155;
    }
  }

  .btnDownload {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: 100%;
    padding: 1.1rem 1.5rem;
    background: #8f1a20;
    color: #ffffff !important;
    border-radius: 6px;
    font-size: 1.05rem;
    font-weight: 700;
    text-decoration: none;
    box-shadow: 0 6px 18px rgba(143, 26, 32, 0.25);
    transition: all 0.25s ease;

    &:hover {
      background: #6b1217;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(143, 26, 32, 0.35);
    }
  }

  .tipsBox {
    width: 100%;
    background: #faf7f2;
    border-radius: 6px;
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
  }, [router.isReady, session_id]);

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
              <Link href="/moldes" style={{ marginTop: "1rem", color: "#8f1a20", fontWeight: "700" }}>
                ← Voltar para a Loja de Moldes
              </Link>
            </>
          ) : data?.paid ? (
            <>
              <div className="badgeSuccess">
                <span>✓</span>
                <span>Pagamento Confirmado</span>
              </div>

              <h1>Seu Molde está Liberado!</h1>
              <p className="subtitle">
                Olá, <strong>{data.customerName}</strong>! Seu pagamento foi
                processado com sucesso pela Stripe.
              </p>

              <div className="productBox">
                <span className="label">Produto Adquirido</span>
                <span className="title">{data.productTitle}</span>
                <span className="customer">
                  Comprovante enviado para: <strong>{data.customerEmail}</strong>
                </span>
              </div>

              <a
                href={data.downloadUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="btnDownload"
              >
                <span>📥</span>
                <span>Baixar Molde Digital em PDF</span>
              </a>

              <div className="tipsBox">
                <strong>📏 Instruções para Impressão em Casa:</strong>
                <ul>
                  <li>Imprima em folhas sulfite normais no formato <strong>A4</strong>.</li>
                  <li>Nas configurações da impressora, selecione <strong>Escala 100%</strong> (não use "ajustar à página").</li>
                  <li>Confira o quadrado de teste de <strong>5x5 cm</strong> na folha 1 antes de cortar.</li>
                  <li>Junte as folhas seguindo as linhas-guia numeradas.</li>
                </ul>
              </div>

              <div className="footerLinks">
                <Link href="/moldes">Voltar para a Loja de Moldes</Link>
                <a
                  href="https://wa.me/5513997637854?text=Ol%C3%A1%2C%20acabei%20de%20comprar%20um%20molde%20no%20site%20da%20Grazyela!"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Suporte no WhatsApp
                </a>
              </div>
            </>
          ) : (
            <>
              <span style={{ fontSize: "2.5rem" }}>⏳</span>
              <h1>Pagamento em Processamento</h1>
              <p className="subtitle">
                Se você pagou via Boleto ou Pix agendado, a confirmação pode levar
                alguns instantes. Assim que aprovado pela Stripe, seu molde será
                enviado diretamente para o seu e-mail.
              </p>
              <Link href="/moldes" style={{ marginTop: "1rem", color: "#8f1a20", fontWeight: "700" }}>
                ← Voltar para a Loja de Moldes
              </Link>
            </>
          )}
        </Container>
      </Page>
    </>
  );
}
