import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import * as S from "./style";
import { useCart } from "../../context/CartContext";
import {
  formatPriceDisplay,
  getVariationDisplayLabel,
  getMoldeCardSizesCaption,
  getVariationPillLabel,
  getVariationStorefrontLabel,
  moldeUsesRangeBandVariations,
  parsePriceToCents,
  resolveGradeAndSizePurchase,
  resolveMoldePromoPricing,
  isStripeCheckoutMolde,
  sortVariationsBySize,
} from "../../lib/moldeUtils";
import GradeSizeSelector from "./GradeSizeSelector";
import MoldePriceDisplay from "./MoldePriceDisplay";

import thumbBlazerRusso from "../../public/images/bio/molde_blazer_russo.webp";
import thumbCamisa from "../../public/images/bio/molde_camisa_classica.webp";
import thumbSaia from "../../public/images/bio/molde_saia_enviesada.webp";
import thumbBlusa from "../../public/images/bio/molde_blusa_simples.webp";

const MOLDES_DATA = [
  {
    id: "blazer-russo",
    title: "Blazer de Alfaiataria Russo",
    category: "Blazers",
    categoryKey: "blazers",
    sizes: "Tamanhos 38 ao 54",
    image: thumbBlazerRusso,
    alt: "Molde Digital Blazer Russo de Alfaiataria — Grazyela Couto",
    description:
      "Peça de alfaiataria que une elegância, sofisticação e acabamento profissional. Modelagem estruturada com transpasse clássico, excelente caimento e atenção minuciosa aos detalhes.",
    features: [
      "Grade completa do tamanho 38 ao 54",
      "Manga com fenda funcional, vista da fenda e transpasse",
      "Construção completa estruturada com forro",
      "Arquivo PDF pronto para imprimir em folha A4 com gabarito",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/molde-blazer-russo/K108013877Y",
  },
  {
    id: "camisa-classica",
    title: "Camisa Clássica Feminina",
    category: "Camisas",
    categoryKey: "camisas",
    sizes: "Tamanhos 38 ao 54",
    image: thumbCamisa,
    alt: "Molde Digital Camisa Clássica Feminina — Grazyela Couto",
    description:
      "A camisa curinga do guarda-roupa sofisticado. Modelagem refinada com colarinho estruturado, vista frontal de botões, carcela de manga e pala anatômica.",
    features: [
      "Grade completa do tamanho 38 ao 54",
      "Margem de costura já inclusa no molde",
      "Arquivo PDF para imprimir em A4 ou Plotter",
      "Quadrado de teste (5x5 cm) para conferência de escala",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/molde-digital-camisa-classica-feminina/R106672757A",
  },
  {
    id: "saia-enviesada",
    title: "Saia Enviesada (Slip Skirt)",
    category: "Saias",
    categoryKey: "saias",
    sizes: "Tamanhos 38 ao 54",
    image: thumbSaia,
    alt: "Molde Digital Saia Enviesada — Grazyela Couto",
    description:
      "O corte a 45° no fio enviesado cria caimento fluido e elegante que abraça as curvas com movimento. Perfeita para cetim, seda, viscose ou linho.",
    features: [
      "Grade completa do tamanho 38 ao 54",
      "Sentido do fio enviesado claramente demarcado",
      "Opções para cós limpo, revel ou elástico embutido",
      "PDF otimizado para montagem simples em casa",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/molde-digital-saia-enviesada-tamanho-38-a-54/Y107019938P",
  },
  {
    id: "blusa-simples",
    title: "Blusa Simples (Regata Clássica)",
    category: "Blusas",
    categoryKey: "blusas",
    sizes: "Grade Multitamanhos",
    image: thumbBlusa,
    alt: "Molde Digital Blusa Simples — Grazyela Couto",
    description:
      "A base indispensável para o dia a dia! Decote redondo e pence de busto anatômica que elimina qualquer sobra nas cavas, garantindo vestibilidade perfeita.",
    features: [
      "Pence de busto projetada para caimento sem folgas",
      "Linhas nítidas com indicação de dobras e margens",
      "Ideal para iniciantes e confecções rápidas",
      "Acesso imediato no e-mail logo após a confirmação",
    ],
    buyUrl:
      "https://hotmart.com/pt-br/marketplace/produtos/blusa-simples/V108121681W",
  },
];

const FAQ_ITEMS = [
  {
    q: "Como recebo o molde após a compra?",
    a: "O envio é 100% digital e imediato! Assim que o pagamento for confirmado, o botão para baixar o arquivo PDF é liberado na hora na tela de confirmação e também enviamos o link de download diretamente para o seu e-mail.",
  },
  {
    q: "Quais formas de pagamento são aceitas?",
    a: "A compra é feita diretamente pelo nosso site em ambiente criptografado e seguro, processado pela Stripe, aceitando Pix e cartão de crédito.",
  },
  {
    q: "Como funcionam os moldes com variações de tamanho?",
    a: "Nos modelos que possuem opções separadas (como tamanhos individuais ou grade completa), basta selecionar a variação desejada no card do produto antes de clicar em comprar. Você receberá exatamente o arquivo PDF correspondente à opção escolhida.",
  },
  {
    q: "Consigo imprimir em qualquer impressora de casa?",
    a: "Sim! Os moldes em PDF são diagramados especialmente para folhas comuns no formato A4. Basta imprimir em escala 100% (ou 'Tamanho Real', sem ajustar à página) e unir as folhas seguindo as linhas-guia numeradas.",
  },
  {
    q: "Como conferir se a impressão saiu no tamanho correto?",
    a: "Todo molde digital da Grazyela Couto acompanha um quadrado de teste de 5x5 cm na primeira folha. Ao medir com uma fita métrica ou régua, você tem certeza absoluta de que a escala impressa está perfeita antes de cortar seu tecido.",
  },
  {
    q: "Os moldes já vêm com margem de costura?",
    a: "Sim, os moldes são desenvolvidos com margens de costura adequadas para cada tipo de acabamento, facilitando o corte direto e garantindo precisão milimétrica.",
  },
  {
    q: "Não encontrei o e-mail ou preciso de ajuda, o que faço?",
    a: "Confira primeiro sua caixa de spam ou aba de promoções. Caso precise de reenvio do PDF ou tenha qualquer dúvida sobre a compra ou montagem, responda ao e-mail de confirmação ou entre no grupo de suporte no Telegram (link no e-mail e na página de sucesso). Sua compra também conta com garantia de 7 dias.",
  },
];

function MoldeCardItem({ molde }) {
  const { addItem } = useCart();
  const hasVars =
    Boolean(molde.hasVariations) &&
    Array.isArray(molde.variations) &&
    molde.variations.length > 0;

  const hasOptionGroups =
    Array.isArray(molde.optionGroups) &&
    molde.optionGroups.some((g) => g?.name && Array.isArray(g?.values) && g.values.length > 0);

  const [selectedVarIndex, setSelectedVarIndex] = useState(0);
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [cardGradeVar, setCardGradeVar] = useState(null);

  const gradeSizeCatalog = hasVars ? resolveGradeAndSizePurchase(molde) : null;

  const sortedVariations = useMemo(() => {
    if (!hasVars || gradeSizeCatalog) return [];
    return sortVariationsBySize(molde.variations);
  }, [hasVars, gradeSizeCatalog, molde.variations]);

  const currentVar = hasVars
    ? gradeSizeCatalog
      ? cardGradeVar || gradeSizeCatalog.gradeVariation
      : sortedVariations[selectedVarIndex] || molde.variations[0]
    : null;
  const currentBuyUrl = currentVar?.buyUrl || molde.buyUrl;
  const cardSizesCaption = getMoldeCardSizesCaption(molde, gradeSizeCatalog);
  const rangeBandProduct = hasVars && moldeUsesRangeBandVariations(molde);
  const currentPrice = currentVar?.price || molde.price;
  const cardPricing = resolveMoldePromoPricing(molde, currentVar);

  const isStripe = isStripeCheckoutMolde(molde, currentVar);
  const detailHref = `/moldes/${molde.id}`;

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem({
      moldeId: molde.id,
      moldeTitle: molde.title,
      moldeImage: molde.image || "/images/bio/molde_blusa_simples.webp",
      variationId: currentVar?.id || "",
      variationLabel: getVariationDisplayLabel(currentVar),
      selectedOptions: currentVar?.selectedOptions || {},
      unitAmount: parsePriceToCents(currentPrice, 3700),
    });
  };

  const handleStripeCheckout = async (e) => {
    e.preventDefault();
    setLoadingCheckout(true);
    try {
      const res = await fetch("/api/checkout/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moldeId: molde.id,
          variationId: currentVar?.id || "",
        }),
      });

      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Não foi possível iniciar o checkout.");
        setLoadingCheckout(false);
      }
    } catch (err) {
      alert("Erro ao conectar com a plataforma de pagamento.");
      setLoadingCheckout(false);
    }
  };

  const isRemoteImage =
    typeof molde.image === "string" &&
    (molde.image.startsWith("http://") ||
      molde.image.startsWith("https://") ||
      molde.image.startsWith("data:"));

  return (
    <S.ProductCard key={molde.id}>
      <S.CardMedia>
        {(cardPricing.badgeLancamento || cardPricing.badgePromocao) && (
          <div className="cardLabels">
            {cardPricing.badgeLancamento && (
              <span className="lblLaunch">Lançamento</span>
            )}
            {cardPricing.badgePromocao && (
              <span className="lblPromo">Promoção</span>
            )}
          </div>
        )}
        <Link href={detailHref} prefetch={false} style={{ display: "block", width: "100%", height: "100%" }}>
          <Image
            src={molde.image}
            alt={molde.alt || molde.title}
            width={500}
            height={500}
            unoptimized={isRemoteImage}
            priority
          />
        </Link>
      </S.CardMedia>

      <S.CardBody>
        <div className="metaRow">
          <span className="category">{molde.category}</span>
          <span className="sizes">{cardSizesCaption}</span>
        </div>

        <h2>
          <Link href={detailHref} prefetch={false} style={{ color: "inherit", textDecoration: "none" }}>
            {molde.title}
          </Link>
        </h2>
        <p className="desc">{molde.description}</p>

        {hasVars && gradeSizeCatalog && (
          <GradeSizeSelector
            compact
            catalog={gradeSizeCatalog}
            molde={molde}
            onSelectVariation={setCardGradeVar}
            initialVariation={cardGradeVar}
          />
        )}

        {hasVars && !gradeSizeCatalog && (
          <S.VariationSelector className={rangeBandProduct ? "rangeBands" : ""}>
            <div className="varHeader">
              <span className="varLabel">
                {rangeBandProduct
                  ? "Faixas de tamanho:"
                  : hasOptionGroups
                  ? "Medidas / opções disponíveis:"
                  : "Variações disponíveis:"}
              </span>
              {currentPrice && (
                <span className="varPriceTag">
                  <MoldePriceDisplay
                    molde={molde}
                    variation={currentVar}
                    layout="inline"
                    compareClassName="varPriceCompare"
                    currentClassName="varPriceCurrent"
                  />
                </span>
              )}
            </div>
            <div className="varOptions">
              {sortedVariations.slice(0, 6).map((v, idx) => (
                <button
                  key={v.id || idx}
                  type="button"
                  className={selectedVarIndex === idx ? "active" : ""}
                  onClick={() => setSelectedVarIndex(idx)}
                  title={v.sizes || v.name}
                >
                  <span className="varName">
                    {getVariationStorefrontLabel(v, molde) || v.name}
                  </span>
                  {v.badge && <span className="varBadge">{v.badge}</span>}
                </button>
              ))}
              {sortedVariations.length > 6 && (
                <Link
                  href={detailHref}
                  prefetch={false}
                  style={{
                    fontSize: "0.78rem",
                    color: "#8f1a20",
                    fontWeight: 700,
                    padding: "0.35rem 0.6rem",
                    textDecoration: "underline",
                    alignSelf: "center",
                  }}
                >
                  +{sortedVariations.length - 6} opções →
                </Link>
              )}
            </div>
          </S.VariationSelector>
        )}

        <ul className="featuresList">
          {(molde.features || []).map((feature, i) => (
            <li key={i}>{feature}</li>
          ))}
        </ul>

        <div className="actionArea">
          {isStripe ? (
            <>
              {hasOptionGroups && !gradeSizeCatalog ? (
                <Link
                  href={detailHref}
                  prefetch={false}
                  className="btnBuy btnBuyStacked"
                  style={{ textDecoration: "none" }}
                >
                  <span className="btnBuyTitle">Escolher medidas</span>
                  <MoldePriceDisplay
                    molde={molde}
                    variation={currentVar}
                    layout="button"
                    compareClassName="btnPriceCompare"
                    currentClassName="btnPriceCurrent"
                  />
                </Link>
              ) : (
                <button
                  type="button"
                  className="btnBuy btnBuyStacked"
                  onClick={handleAddToCart}
                  disabled={loadingCheckout}
                  style={{
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <span className="btnBuyTitle">Adicionar ao carrinho</span>
                  <MoldePriceDisplay
                    molde={molde}
                    variation={currentVar}
                    layout="button"
                    compareClassName="btnPriceCompare"
                    currentClassName="btnPriceCurrent"
                  />
                </button>
              )}

              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.45rem" }}>
                <Link
                  href={detailHref}
                  prefetch={false}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    padding: "0.55rem 0.75rem",
                    borderRadius: "6px",
                    border: "1px solid #d5c7b4",
                    background: "#faf8f5",
                    color: "#4a4035",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  Ver ficha do molde
                </Link>
                {!hasOptionGroups && (
                  <button
                    type="button"
                    onClick={handleStripeCheckout}
                    disabled={loadingCheckout}
                    style={{
                      flex: 1,
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: "1px solid #8f1a20",
                      background: "#ffffff",
                      color: "#8f1a20",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: loadingCheckout ? "wait" : "pointer",
                    }}
                  >
                    {loadingCheckout ? "Abrindo…" : "Comprar agora"}
                  </button>
                )}
              </div>
            </>
          ) : (
            <a
              href={currentBuyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btnBuy"
            >
              {currentPrice
                ? `Comprar Molde (${formatPriceDisplay(currentPrice)}) →`
                : "Comprar Molde na Hotmart →"}
            </a>
          )}

          <Link href="#tabela-de-medidas" prefetch={false} className="cardFooterLink">
            Tabela de medidas do ateliê
          </Link>
        </div>
      </S.CardBody>
    </S.ProductCard>
  );
}

export default function MoldesPage({ initialMoldes }) {
  const moldes =
    initialMoldes && initialMoldes.length > 0 ? initialMoldes : MOLDES_DATA;
  const [selectedCategory, setSelectedCategory] = useState("todos");
  const [openFaq, setOpenFaq] = useState(null);

  // Extrair categorias dinamicamente
  const categories = useMemo(() => {
    const list = [{ key: "todos", label: "Todos os Moldes" }];
    const seen = new Set(["todos"]);

    // Pré-definidas para garantir ordem padrão
    const defaultOrder = [
      { key: "blazers", label: "Blazers" },
      { key: "camisas", label: "Camisas" },
      { key: "saias", label: "Saias" },
      { key: "blusas", label: "Blusas" },
      { key: "vestidos", label: "Vestidos" },
    ];

    defaultOrder.forEach((d) => {
      if (moldes.some((m) => m.categoryKey === d.key)) {
        list.push(d);
        seen.add(d.key);
      }
    });

    // Novas categorias personalizadas cadastradas no admin
    moldes.forEach((m) => {
      if (m.categoryKey && !seen.has(m.categoryKey)) {
        list.push({ key: m.categoryKey, label: m.category || m.categoryKey });
        seen.add(m.categoryKey);
      }
    });

    return list;
  }, [moldes]);

  const filteredMoldes =
    selectedCategory === "todos"
      ? moldes
      : moldes.filter((m) => m.categoryKey === selectedCategory);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <S.Page>
      {/* ── 1. HERO ── */}
      <S.Hero>
        <S.HeroInner>
          <p className="eyebrow">Ateliê Grazyela Couto</p>
          <h1>
            Loja de Moldes de <em>Alta Costura</em>
          </h1>
          <div className="heroRule" aria-hidden="true" />
          <p>
            Modelagens testadas em ateliê, com a assinatura de{" "}
            <strong>Grazyela Couto</strong>. Escolha a grade completa ou o
            tamanho avulso e receba o PDF na sua área da aluna.
          </p>
        </S.HeroInner>
      </S.Hero>

      <S.CatalogHeader>
        <span className="catalogMeta">
          {filteredMoldes.length}{" "}
          {filteredMoldes.length === 1 ? "modelagem" : "modelagens"}
          {selectedCategory !== "todos"
            ? ` · ${categories.find((c) => c.key === selectedCategory)?.label || ""}`
            : ""}
        </span>
        <S.FilterSection>
          {categories.map((cat) => (
            <S.FilterBtn
              key={cat.key}
              type="button"
              $active={selectedCategory === cat.key}
              onClick={() => setSelectedCategory(cat.key)}
            >
              {cat.label}
            </S.FilterBtn>
          ))}
        </S.FilterSection>
      </S.CatalogHeader>

      {/* ── 3. VITRINE DE PRODUTOS ── */}
      <S.ProductsSection>
        {filteredMoldes.map((molde) => (
          <MoldeCardItem key={molde.id} molde={molde} />
        ))}
      </S.ProductsSection>

      {/* ── 3.1 TABELA DE MEDIDAS (REFERÊNCIA DE ATELIÊ) ── */}
      <S.TabelaSection id="tabela-de-medidas">
        <S.TabelaCard>
          <S.TabelaHeader>
            <span className="eyebrow">Referência de Modelagem</span>
            <h2>Tabela de medidas</h2>
            <p className="subtitle">
              As medidas são sem folga de vestibilidade.
            </p>
          </S.TabelaHeader>

          <S.TabelaWrapper>
            <S.StyledTable>
              <thead>
                <tr className="rowSiglas">
                  <th scope="col" aria-label="Medida"></th>
                  <th scope="col">PP</th>
                  <th scope="col">P</th>
                  <th scope="col">M</th>
                  <th scope="col">M</th>
                  <th scope="col">G</th>
                  <th scope="col">G</th>
                  <th scope="col">GG</th>
                  <th scope="col">GG</th>
                </tr>
                <tr className="rowNumeros">
                  <th scope="row">Tamanho</th>
                  <th scope="col">36</th>
                  <th scope="col">38</th>
                  <th scope="col">40</th>
                  <th scope="col">42</th>
                  <th scope="col">44</th>
                  <th scope="col">46</th>
                  <th scope="col">48</th>
                  <th scope="col">50</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Busto</td>
                  <td>82</td>
                  <td>86</td>
                  <td>90</td>
                  <td>94</td>
                  <td>98</td>
                  <td>102</td>
                  <td>106</td>
                  <td>110</td>
                </tr>
                <tr>
                  <td>Cintura</td>
                  <td>66</td>
                  <td>70</td>
                  <td>74</td>
                  <td>78</td>
                  <td>82</td>
                  <td>86</td>
                  <td>90</td>
                  <td>94</td>
                </tr>
                <tr>
                  <td>Quadril</td>
                  <td>88</td>
                  <td>92</td>
                  <td>96</td>
                  <td>100</td>
                  <td>104</td>
                  <td>108</td>
                  <td>112</td>
                  <td>116</td>
                </tr>
                <tr>
                  <td>Altura do corpo</td>
                  <td>39</td>
                  <td>40</td>
                  <td>41</td>
                  <td>42</td>
                  <td>43</td>
                  <td>44</td>
                  <td>45</td>
                  <td>46</td>
                </tr>
                <tr>
                  <td>Altura do Quadril</td>
                  <td>18</td>
                  <td>19</td>
                  <td>19</td>
                  <td>20</td>
                  <td>20</td>
                  <td>21</td>
                  <td>21</td>
                  <td>21</td>
                </tr>
                <tr>
                  <td>Costas</td>
                  <td>34</td>
                  <td>35</td>
                  <td>36</td>
                  <td>37</td>
                  <td>38</td>
                  <td>39</td>
                  <td>39</td>
                  <td>40</td>
                </tr>
                <tr>
                  <td>Ombro</td>
                  <td>11</td>
                  <td>11,5</td>
                  <td>12</td>
                  <td>12,5</td>
                  <td>13</td>
                  <td>13,5</td>
                  <td>14</td>
                  <td>14,5</td>
                </tr>
                <tr>
                  <td>Altura da Cava</td>
                  <td>16,5</td>
                  <td>17</td>
                  <td>17,5</td>
                  <td>18</td>
                  <td>19</td>
                  <td>20</td>
                  <td>21</td>
                  <td>22</td>
                </tr>
                <tr>
                  <td>Altura do busto</td>
                  <td>22</td>
                  <td>23</td>
                  <td>24</td>
                  <td>25</td>
                  <td>26</td>
                  <td>27</td>
                  <td>28</td>
                  <td>29</td>
                </tr>
                <tr>
                  <td>Separação busto</td>
                  <td>16</td>
                  <td>17</td>
                  <td>18</td>
                  <td>19</td>
                  <td>20</td>
                  <td>21</td>
                  <td>22</td>
                  <td>23</td>
                </tr>
              </tbody>
            </S.StyledTable>
          </S.TabelaWrapper>

          <S.TabelaFooterNote>
            * Medidas em centímetros (cm). Meça o corpo com fita métrica rente e sem folga.
          </S.TabelaFooterNote>
        </S.TabelaCard>
      </S.TabelaSection>

      {/* ── 4. COMO FUNCIONA O MOLDE DIGITAL ── */}
      <S.HowItWorksSection>
        <div className="inner">
          <div className="header">
            <span className="eyebrow">Passo a Passo</span>
            <h2>Como funciona o Molde Digital?</h2>
            <p>
              Praticidade total: da compra à peça pronta na sua máquina de costura.
            </p>
          </div>

          <div className="stepsGrid">
            <div className="stepCard">
              <span className="stepNum">01</span>
              <h3>Compra Segura</h3>
              <p>
                Escolha seu molde (ou o tamanho desejado) e finalize o pagamento
                com total segurança direto pelo site.
              </p>
            </div>

            <div className="stepCard">
              <span className="stepNum">02</span>
              <h3>Baixe na Hora e no E-mail</h3>
              <p>
                Assim que o pagamento é confirmado, o download do PDF em alta
                definição libera na tela e chega no seu e-mail.
              </p>
            </div>

            <div className="stepCard">
              <span className="stepNum">03</span>
              <h3>Imprima em Casa (A4)</h3>
              <p>
                Imprima em tamanho 100% e una as folhas numeradas com facilidade
                e conferência de régua.
              </p>
            </div>

            <div className="stepCard">
              <span className="stepNum">04</span>
              <h3>Corte e Costure!</h3>
              <p>
                Posicione sobre o tecido e costure com as margens de costura já
                calculadas para você.
              </p>
            </div>
          </div>
        </div>
      </S.HowItWorksSection>

      {/* ── 5. BANNER PARA O CURSO COMPLETO ── */}
      <S.CourseBannerSection>
        <div className="bannerCard">
          <div className="content">
            <span className="tag">Deseja dar o próximo passo?</span>
            <h2>Aprenda a criar seus próprios moldes do zero</h2>
            <p>
              Quer ir além de reproduzir moldes prontos e entender a lógica da
              modelagem plana para adaptar qualquer peça às suas medidas? Conheça
              nosso curso completo com mais de 300 aulas.
            </p>
          </div>
          <Link href="/aprenda-a-costurar" prefetch={false} className="ctaBtn">
            Conhecer Curso Completo →
          </Link>
        </div>
      </S.CourseBannerSection>

      {/* ── 6. DÚVIDAS FREQUENTES ── */}
      <S.FaqSection>
        <div className="faqHeader">
          <span className="eyebrow">Tire suas dúvidas</span>
          <h2>Perguntas Frequentes</h2>
        </div>

        <div className="faqList">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <S.FaqItem key={index}>
                <S.FaqBtn
                  type="button"
                  $open={isOpen}
                  onClick={() => toggleFaq(index)}
                >
                  <span>{item.q}</span>
                  <span className="icon">+</span>
                </S.FaqBtn>
                <S.FaqAnswer $open={isOpen}>{item.a}</S.FaqAnswer>
              </S.FaqItem>
            );
          })}
        </div>
      </S.FaqSection>
    </S.Page>
  );
}
