import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";
import {
  formatPriceDisplay,
  getVariationDisplayLabel,
  getVariationPillLabel,
  getVariationStorefrontLabel,
  moldeUsesRangeBandVariations,
  matchVariationByOptions,
  parsePriceToCents,
  formatMoldeSizeRangeLabel,
  getGradeStorefrontLabel,
  resolveGradeAndSizePurchase,
  sortVariationsBySize,
} from "../../lib/moldeUtils";
import GradeSizeSelector from "./GradeSizeSelector";
import MoldePriceDisplay from "./MoldePriceDisplay";
import { resolveMoldePromoPricing } from "../../lib/moldeUtils";
import * as S from "./detailStyle";

export default function MoldeDetalhe({ molde }) {
  const { addItem } = useCart();

  // Monta galeria completa (foto principal + galeria adicional + desenho técnico)
  const mediaList = useMemo(() => {
    const list = [];
    if (molde.image) {
      list.push({ src: molde.image, label: "Foto", technical: false });
    }
    if (Array.isArray(molde.gallery)) {
      molde.gallery.forEach((img, idx) => {
        if (img && img !== molde.image) {
          list.push({ src: img, label: `Foto ${idx + 2}`, technical: false });
        }
      });
    }
    if (molde.technicalDrawing) {
      list.push({
        src: molde.technicalDrawing,
        label: "Desenho Técnico",
        technical: true,
      });
    }
    return list.length > 0
      ? list
      : [
          {
            src: "/images/bio/molde_blusa_simples.webp",
            label: "Foto",
            technical: false,
          },
        ];
  }, [molde]);

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);

  const optionGroups = useMemo(
    () =>
      Array.isArray(molde.optionGroups)
        ? molde.optionGroups.filter(
            (g) => g && g.name && Array.isArray(g.values) && g.values.length > 0
          )
        : [],
    [molde.optionGroups]
  );

  const hasVariations =
    Boolean(molde.hasVariations) &&
    Array.isArray(molde.variations) &&
    molde.variations.length > 0;

  // Estado inicial das opções personalizadas
  const [selectedOptions, setSelectedOptions] = useState(() => {
    const initial = {};
    if (optionGroups.length > 0) {
      const firstVarOpts = molde.variations?.[0]?.selectedOptions || {};
      optionGroups.forEach((g) => {
        initial[g.name] = firstVarOpts[g.name] || g.values[0] || "";
      });
    }
    return initial;
  });

  const [selectedVarIdx, setSelectedVarIdx] = useState(0);
  const [activeSpecTab, setActiveSpecTab] = useState("desc");
  const [buyingNow, setBuyingNow] = useState(false);

  const gradeSizeCatalog = useMemo(
    () => resolveGradeAndSizePurchase(molde),
    [molde]
  );
  const rangeBandProduct = hasVariations && moldeUsesRangeBandVariations(molde);

  const sortedSimpleVariations = useMemo(() => {
    if (!hasVariations) return [];
    return sortVariationsBySize(molde.variations);
  }, [hasVariations, molde.variations]);

  const [gradeSizeVariation, setGradeSizeVariation] = useState(null);

  const activeVariation = useMemo(() => {
    if (!hasVariations) return null;
    if (gradeSizeCatalog) {
      return (
        gradeSizeVariation ||
        gradeSizeCatalog.gradeVariation ||
        null
      );
    }
    if (optionGroups.length > 0) {
      return matchVariationByOptions(molde, selectedOptions);
    }
    return (
      sortedSimpleVariations[selectedVarIdx] ||
      sortedSimpleVariations[0] ||
      molde.variations[0] ||
      null
    );
  }, [
    hasVariations,
    gradeSizeCatalog,
    gradeSizeVariation,
    optionGroups,
    molde,
    selectedOptions,
    selectedVarIdx,
    sortedSimpleVariations,
  ]);

  const isStripe =
    (activeVariation?.checkoutType || molde.checkoutType || "stripe") ===
    "stripe";

  const currentPriceRaw = activeVariation?.price || molde.price || "37.00";
  const currentPriceCents = parsePriceToCents(currentPriceRaw, 3700);
  const detailPricing = resolveMoldePromoPricing(molde, activeVariation);
  const currentBuyUrl = activeVariation?.buyUrl || molde.buyUrl;

  const currentFilesSummary = useMemo(() => {
    if (
      activeVariation &&
      Array.isArray(activeVariation.filesSummary) &&
      activeVariation.filesSummary.length > 0
    ) {
      return activeVariation.filesSummary;
    }
    if (Array.isArray(molde.filesSummary) && molde.filesSummary.length > 0) {
      return molde.filesSummary;
    }
    return [{ label: "Molde PDF (A4)", type: "a4" }];
  }, [activeVariation, molde.filesSummary]);

  const combinationUnavailable =
    hasVariations && optionGroups.length > 0 && !activeVariation;

  const handleAddToCart = () => {
    if (combinationUnavailable) return;
    addItem({
      moldeId: molde.id,
      moldeTitle: molde.title,
      moldeImage: molde.image || "/images/bio/molde_blusa_simples.webp",
      variationId: activeVariation?.id || "",
      variationLabel: getVariationDisplayLabel(activeVariation),
      selectedOptions: activeVariation?.selectedOptions || selectedOptions,
      unitAmount: currentPriceCents,
    });
  };

  const handleBuyNow = async () => {
    if (combinationUnavailable) return;
    setBuyingNow(true);
    try {
      const res = await fetch("/api/checkout/stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            {
              moldeId: molde.id,
              variationId: activeVariation?.id || "",
            },
          ],
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Não foi possível iniciar o pagamento.");
        setBuyingNow(false);
      }
    } catch {
      alert("Erro de conexão ao iniciar o checkout.");
      setBuyingNow(false);
    }
  };

  const activeMedia = mediaList[activeMediaIdx] || mediaList[0];

  return (
    <S.Page>
      <S.Container>
        <S.Breadcrumb aria-label="Navegação">
          <Link href="/moldes" prefetch={false}>← Loja de Moldes</Link>
          <span>/</span>
          <span>{molde.category || "Moldes"}</span>
          <span>/</span>
          <span className="current">{molde.title}</span>
        </S.Breadcrumb>

        <S.ProductGrid>
          {/* GALERIA + DESENHO TÉCNICO */}
          <S.GalleryColumn>
            <div
              className={`mainStage ${activeMedia.technical ? "technical" : ""}`}
            >
              <img
                src={activeMedia.src}
                alt={`${molde.title} — ${activeMedia.label}`}
              />
              {activeMedia.technical && (
                <span className="stageTag">📐 Desenho Técnico</span>
              )}
            </div>

            {mediaList.length > 1 && (
              <div className="thumbsRow">
                {mediaList.map((m, idx) => (
                  <button
                    key={`${m.src}-${idx}`}
                    type="button"
                    className={`thumbBtn ${
                      activeMediaIdx === idx ? "active" : ""
                    } ${m.technical ? "technical" : ""}`}
                    onClick={() => setActiveMediaIdx(idx)}
                  >
                    <img src={m.src} alt={m.label} />
                    {m.technical && (
                      <span className="thumbCaption">Técnico</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </S.GalleryColumn>

          {/* INFORMAÇÕES + PERSONALIZAÇÃO + CARRINHO */}
          <S.InfoColumn>
            <div className="badgesRow">
              <span className="badgeCat">{molde.category || "Molde"}</span>
              {detailPricing.badgeLancamento && (
                <span className="badgeLaunch">Lançamento</span>
              )}
              {detailPricing.badgePromocao && (
                <span className="badgePromo">Promoção</span>
              )}
              {molde.difficulty && (
                <span className="badgeDiff">Nível: {molde.difficulty}</span>
              )}
              {molde.sizes && !hasVariations && (
                <span className="badgeCat">{molde.sizes}</span>
              )}
            </div>

            <h1>{molde.title}</h1>

            <div className="priceBox">
              <MoldePriceDisplay
                molde={molde}
                variation={activeVariation}
                className="priceVal"
                layout="block"
                compareClassName="priceCompare"
                currentClassName="priceCurrent"
              />
              <span className="priceSub">
                Molde Digital · Acesso Permanente na Área da Aluna
              </span>
            </div>

            {(molde.sizes || gradeSizeCatalog) && (
              <S.SpecQuickGrid>
                <div>
                  <span className="label">Grade</span>
                  <span className="value">
                    {getGradeStorefrontLabel(molde, gradeSizeCatalog) ||
                      molde.sizes}
                  </span>
                </div>
                <div>
                  <span className="label">Entrega</span>
                  <span className="value">PDF digital · área da aluna</span>
                </div>
              </S.SpecQuickGrid>
            )}

            {molde.description && (
              <p className="shortDesc">{molde.description}</p>
            )}

            {gradeSizeCatalog && (
              <GradeSizeSelector
                catalog={gradeSizeCatalog}
                molde={molde}
                onSelectVariation={setGradeSizeVariation}
                initialVariation={gradeSizeVariation}
              />
            )}

            {/* SELETORES DE PERSONALIZAÇÃO LIVRE (GRUPOS DE OPÇÕES) */}
            {hasVariations && !gradeSizeCatalog && optionGroups.length > 0 && (
              <div>
                <p
                  style={{
                    margin: "0 0 0.75rem",
                    fontSize: "0.88rem",
                    fontWeight: 700,
                    color: "#3a322a",
                  }}
                >
                  {getGradeStorefrontLabel(molde, gradeSizeCatalog)}
                </p>
                {optionGroups.map((group) => (
                  <S.OptionBlock key={group.id || group.name}>
                    <div className="optHeader">
                      <label>{group.name}</label>
                      <span className="selectedVal">
                        {selectedOptions[group.name] || ""}
                      </span>
                    </div>
                    <div className="pills">
                      {group.values.map((val) => {
                        const isSelected = selectedOptions[group.name] === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            className={isSelected ? "active" : ""}
                            onClick={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [group.name]: val,
                              }))
                            }
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                  </S.OptionBlock>
                ))}
              </div>
            )}

            {/* SELETOR DE VARIAÇÕES SIMPLES (SEM GRUPOS) */}
            {hasVariations && !gradeSizeCatalog && optionGroups.length === 0 && (
              <S.OptionBlock className={rangeBandProduct ? "rangeBands" : ""}>
                <div className="optHeader">
                  <label>
                    {rangeBandProduct
                      ? "Escolha a faixa de tamanho"
                      : "Escolha a Opção / Tamanho"}
                  </label>
                  <span className="selectedVal">
                    {getVariationStorefrontLabel(activeVariation, molde, {
                      forSelect: true,
                    }) ||
                      activeVariation?.name ||
                      ""}
                  </span>
                </div>
                <div className="pills">
                  {sortedSimpleVariations.map((v, idx) => (
                    <button
                      key={v.id || idx}
                      type="button"
                      className={selectedVarIdx === idx ? "active" : ""}
                      onClick={() => setSelectedVarIdx(idx)}
                    >
                      <span>
                        {getVariationStorefrontLabel(v, molde) || v.name}
                      </span>
                      {v.badge && <span className="pillBadge">{v.badge}</span>}
                    </button>
                  ))}
                </div>
              </S.OptionBlock>
            )}

            {combinationUnavailable && (
              <div
                style={{
                  background: "#fdf2f2",
                  border: "1px solid #f8b4b4",
                  color: "#9b1c1c",
                  padding: "0.7rem 0.9rem",
                  borderRadius: "8px",
                  fontSize: "0.84rem",
                  marginBottom: "1rem",
                }}
              >
                Esta combinação específica não está disponível. Selecione outra
                opção acima.
              </div>
            )}

            {/* ARQUIVOS INCLUSOS NESTA OPÇÃO */}
            <S.IncludedFilesBox>
              <div className="heading">
                Incluído nesta opção
              </div>
              <div className="chips">
                {currentFilesSummary.map((f, idx) => (
                  <span key={idx}>{f.label}</span>
                ))}
              </div>
              <div className="portalHint">
                Após o pagamento, sua conta na{" "}
                <strong>Área da Aluna (/minha-conta)</strong> é criada
                automaticamente com todos os seus moldes sempre disponíveis para
                download.
              </div>
            </S.IncludedFilesBox>

            {/* BOTÕES DE AÇÃO */}
            <S.ActionsStack>
              {isStripe ? (
                <>
                  <button
                    type="button"
                    className="btnPrimary btnBuyStacked"
                    onClick={handleAddToCart}
                    disabled={combinationUnavailable || buyingNow}
                  >
                    <span className="btnBuyTitle">Adicionar ao carrinho</span>
                    <MoldePriceDisplay
                      molde={molde}
                      variation={activeVariation}
                      layout="button"
                      compareClassName="priceCompare"
                      currentClassName="priceCurrent"
                    />
                  </button>
                  <button
                    type="button"
                    className="btnSecondary"
                    onClick={handleBuyNow}
                    disabled={combinationUnavailable || buyingNow}
                  >
                    {buyingNow
                      ? "Redirecionando…"
                      : "Comprar agora"}
                  </button>
                </>
              ) : (
                <a
                  href={currentBuyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btnPrimary"
                >
                  Comprar Molde na Hotmart →
                </a>
              )}
            </S.ActionsStack>
          </S.InfoColumn>
        </S.ProductGrid>

        {/* FICHA TÉCNICA EM ABAS (ESTILO STUDIO YUSUPOVA) */}
        <S.SpecsSection>
          <div className="tabsHeader" role="tablist">
            <button
              type="button"
              role="tab"
              className={activeSpecTab === "desc" ? "active" : ""}
              onClick={() => setActiveSpecTab("desc")}
            >
              Descrição & Destaques
            </button>
            <button
              type="button"
              role="tab"
              className={activeSpecTab === "fabrics" ? "active" : ""}
              onClick={() => setActiveSpecTab("fabrics")}
            >
              Tecidos, Consumo & Folgas
            </button>
            <button
              type="button"
              role="tab"
              className={activeSpecTab === "sizes" ? "active" : ""}
              onClick={() => setActiveSpecTab("sizes")}
            >
              Tabela de Medidas
            </button>
            <button
              type="button"
              role="tab"
              className={activeSpecTab === "access" ? "active" : ""}
              onClick={() => setActiveSpecTab("access")}
            >
              Impressão & Acesso
            </button>
          </div>

          <div className="tabContent">
            {activeSpecTab === "desc" && (
              <div>
                <h3>Sobre esta Modelagem</h3>
                <p>
                  {molde.description ||
                    "Modelagem profissional testada em ateliê pela professora Grazyela Couto, com caimento anatômico e margens de costura inclusas."}
                </p>
                {Array.isArray(molde.features) && molde.features.length > 0 && (
                  <ul className="checkList">
                    {molde.features.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {activeSpecTab === "fabrics" && (
              <div className="specCards">
                <div className="specBox">
                  <strong>🧵 Tecidos Recomendados</strong>
                  <p>
                    {molde.recommendedFabrics ||
                      "Tecidos planos ou estruturados adequados ao caimento da peça (ex: alfaiataria, linho, viscose encorpada, crepe ou algodão)."}
                  </p>
                </div>
                <div className="specBox">
                  <strong>✂️ Consumo Estimado de Tecido</strong>
                  <p>
                    {molde.fabricConsumption ||
                      "Consulte o plano de corte e consumo detalhado dentro do arquivo PDF do molde (largura padrão de 1,40 m)."}
                  </p>
                </div>
                <div className="specBox">
                  <strong>📐 Folgas de Vestibilidade</strong>
                  <p>
                    {molde.easeNotes ||
                      "A tabela de medidas abaixo considera as medidas exatas do corpo (sem folga). As folgas de vestibilidade já estão calculadas na modelagem."}
                  </p>
                </div>
              </div>
            )}

            {activeSpecTab === "sizes" && (
              <div>
                <h3>Tabela de Medidas do Ateliê (em cm)</h3>
                <p style={{ marginTop: 0, color: "#6b6155", fontSize: "0.88rem" }}>
                  As medidas abaixo são do corpo, sem folga de vestibilidade.
                  Para peças superiores priorize o Busto; para saias e calças
                  priorize o Quadril.
                </p>
                <S.SizeTableWrap>
                  <table>
                    <thead>
                      <tr>
                        <th>Tamanho</th>
                        <th>36 (PP)</th>
                        <th>38 (P)</th>
                        <th>40 (M)</th>
                        <th>42 (M)</th>
                        <th>44 (G)</th>
                        <th>46 (G)</th>
                        <th>48 (GG)</th>
                        <th>50 (GG)</th>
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
                    </tbody>
                  </table>
                </S.SizeTableWrap>
              </div>
            )}

            {activeSpecTab === "access" && (
              <div className="specCards">
                <div className="specBox">
                  <strong>🔑 Acesso Permanente na Área da Aluna</strong>
                  <p>
                    Assim que o pagamento é confirmado, sua conta é criada
                    automaticamente com o e-mail usado na compra. Você pode
                    entrar em <strong>grazyelacouto.com.br/minha-conta</strong>{" "}
                    a qualquer momento usando código no e-mail ou sua senha.
                  </p>
                </div>
                <div className="specBox">
                  <strong>🖨️ Como Imprimir em Casa (A4)</strong>
                  <p>
                    Abra o PDF no computador, selecione{" "}
                    <strong>Escala 100% / Tamanho Real</strong> (sem ajustar à
                    página), confira o quadrado de teste de{" "}
                    <strong>5×5 cm</strong> e una as folhas numeradas.
                  </p>
                </div>
              </div>
            )}
          </div>
        </S.SpecsSection>
      </S.Container>
    </S.Page>
  );
}
