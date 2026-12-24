import React from "react";
import {
  formatPriceDisplay,
  parsePriceToCents,
  resolveMoldePromoPricing,
} from "../../lib/moldeUtils";

export default function MoldePriceDisplay({
  molde,
  variation,
  fallback = "R$ 37,00",
  className = "",
  compareClassName = "priceCompare",
  currentClassName = "priceCurrent",
}) {
  const pricing = resolveMoldePromoPricing(molde, variation);
  const current = formatPriceDisplay(pricing.currentRaw, fallback);
  const compare = pricing.showPromo
    ? formatPriceDisplay(pricing.compareRaw, "")
    : "";

  if (pricing.showPromo && compare && parsePriceToCents(pricing.compareRaw, 0) > 0) {
    return (
      <span className={className}>
        <span className={compareClassName}>{compare}</span>
        <span className={currentClassName}>{current}</span>
      </span>
    );
  }

  return <span className={`${className} ${currentClassName}`.trim()}>{current}</span>;
}