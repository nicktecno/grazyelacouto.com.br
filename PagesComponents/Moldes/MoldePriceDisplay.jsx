import React from "react";
import {
  formatPriceDisplay,
  parsePriceToCents,
  resolveMoldePromoPricing,
} from "../../lib/moldeUtils";

/**
 * @param {"inline" | "block"} layout — inline para botões e chips; block para caixas de preço
 */
export default function MoldePriceDisplay({
  molde,
  variation,
  fallback = "R$ 37,00",
  className = "",
  compareClassName = "priceCompare",
  currentClassName = "priceCurrent",
  layout = "block",
}) {
  const pricing = resolveMoldePromoPricing(molde, variation);
  const current = formatPriceDisplay(pricing.currentRaw, fallback);
  const compare = pricing.showPromo
    ? formatPriceDisplay(pricing.compareRaw, "")
    : "";

  const layoutClass = layout === "inline" ? "moldePriceInline" : "moldePriceBlock";
  const rootClass = [layoutClass, className].filter(Boolean).join(" ");

  if (
    pricing.showPromo &&
    compare &&
    parsePriceToCents(pricing.compareRaw, 0) > 0
  ) {
    return (
      <span className={rootClass}>
        <span className={compareClassName}>{compare}</span>
        <span className={currentClassName}>{current}</span>
      </span>
    );
  }

  return (
    <span className={`${rootClass} ${currentClassName}`.trim()}>{current}</span>
  );
}