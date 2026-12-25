import React, { useEffect, useMemo, useState } from "react";
import {
  formatPriceDisplay,
  getGradeStorefrontLabel,
  getMoldeSizeScaleKind,
  getVariationStorefrontLabel,
  parsePriceToCents,
} from "../../lib/moldeUtils";
import * as S from "./detailStyle";

/**
 * UI em duas etapas: Grade completa OU tamanho avulso (referência Inaá / Studio).
 */
export default function GradeSizeSelector({
  catalog,
  molde,
  onSelectVariation,
  compact = false,
  initialVariation = null,
}) {
  const gradeVar = catalog.gradeVariation;
  const sizeVars = catalog.sizeVariations;
  const scaleKind = useMemo(() => getMoldeSizeScaleKind(molde), [molde]);

  const initialMode = useMemo(() => {
    if (
      initialVariation &&
      sizeVars.some((v) => v.id === initialVariation.id)
    ) {
      return "single";
    }
    return "grade";
  }, [initialVariation, sizeVars]);

  const initialSizeId = useMemo(() => {
    if (initialMode === "single" && initialVariation?.id) {
      return initialVariation.id;
    }
    return sizeVars[0]?.id || "";
  }, [initialMode, initialVariation, sizeVars]);

  const [mode, setMode] = useState(initialMode);
  const [sizeVarId, setSizeVarId] = useState(initialSizeId);

  useEffect(() => {
    if (mode === "grade") {
      onSelectVariation(gradeVar);
      return;
    }
    const found =
      sizeVars.find((v) => v.id === sizeVarId) || sizeVars[0] || null;
    onSelectVariation(found);
  }, [mode, sizeVarId, gradeVar, sizeVars, onSelectVariation]);

  const gradePrice = gradeVar?.price || molde?.price || "";
  const sampleSizePrice =
    sizeVars.find((v) => v.id === sizeVarId)?.price ||
    sizeVars[0]?.price ||
    molde?.price ||
    "";

  const gradeLabel = getGradeStorefrontLabel(molde, catalog);

  const singleModeSub =
    scaleKind === "letter"
      ? "Somente uma letra (P, M, GG…)"
      : "Somente um tamanho avulso";
  const Block = compact ? S.CompactGradeSize : S.GradeSizeBlock;
  const selectId = `gs-size-${molde?.id || "molde"}`;

  const selectedVar =
    sizeVars.find((v) => v.id === sizeVarId) || sizeVars[0] || null;

  return (
    <Block>
      <header className="gsHeader">
        <span className="gsKicker">Formato do molde</span>
        {!compact && (
          <p className="gsHint">
            <strong>Grade completa</strong> (todos os tamanhos) ou{" "}
            <strong>uma faixa / tamanho</strong> avulso.
          </p>
        )}
      </header>

      <div className={`gsModeRow ${compact ? "compact" : ""}`}>
        <button
          type="button"
          className={`gsModeCard ${mode === "grade" ? "active" : ""}`}
          onClick={() => setMode("grade")}
        >
          <span className="gsModeTitle">{catalog.gradeTitle}</span>
          <span className="gsModeSub">{gradeLabel}</span>
          {gradePrice && !compact && (
            <span className="gsModePrice">
              {formatPriceDisplay(gradePrice, "")}
            </span>
          )}
        </button>
        <button
          type="button"
          className={`gsModeCard ${mode === "single" ? "active" : ""}`}
          onClick={() => setMode("single")}
        >
          <span className="gsModeTitle">{catalog.singleTitle}</span>
          <span className="gsModeSub">
            {compact
              ? singleModeSub
              : "Somente a opção selecionada abaixo"}
          </span>
          {sampleSizePrice && !compact && (
            <span className="gsModePrice">
              {formatPriceDisplay(sampleSizePrice, "")}
            </span>
          )}
        </button>
      </div>

      {mode === "single" && (
        <div className="gsSizesWrap">
          {compact ? (
            <div className="gsCompactSelect">
              <p className="gsRangeHint">{gradeLabel}</p>
              <label htmlFor={selectId}>
                {scaleKind === "letter" ? "Letra avulsa" : "Tamanho avulso"}
              </label>
              <select
                id={selectId}
                value={sizeVarId}
                onChange={(e) => setSizeVarId(e.target.value)}
              >
                {sizeVars.map((v) => {
                  const label =
                    getVariationStorefrontLabel(v, molde, {
                      forSelect: true,
                      compact: true,
                    }) || v.name;
                  return (
                    <option key={v.id || label} value={v.id}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
          ) : (
            <>
              <div className="optHeader">
                <label>{scaleKind === "letter" ? "Letra" : "Tamanho"}</label>
                <span className="selectedVal">
                  {getVariationStorefrontLabel(selectedVar, molde, {
                    forSelect: true,
                  })}
                </span>
              </div>
              <div className="pills">
                {sizeVars.map((v) => {
                  const label =
                    getVariationStorefrontLabel(v, molde) || v.name || "";
                  const active = v.id === sizeVarId;
                  const priceHint = v.price
                    ? formatPriceDisplay(v.price, "")
                    : null;
                  return (
                    <button
                      key={v.id || label}
                      type="button"
                      className={active ? "active" : ""}
                      onClick={() => setSizeVarId(v.id)}
                      title={v.name || label}
                    >
                      <span>{label}</span>
                      {priceHint && (
                        <span className="pillPrice">{priceHint}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </Block>
  );
}

export function variationFromGradeSizeState(catalog, mode, sizeVarId) {
  if (!catalog) return null;
  if (mode === "grade") return catalog.gradeVariation;
  return (
    catalog.sizeVariations.find((v) => v.id === sizeVarId) ||
    catalog.sizeVariations[0] ||
    null
  );
}

export function gradeSizePriceCents(variation, molde, fallback = 3700) {
  return parsePriceToCents(variation?.price || molde?.price, fallback);
}