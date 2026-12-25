import React from "react";
import {
  formatPriceDisplay,
  parsePriceToCents,
  resolveMoldePromoPricing,
} from "../../lib/moldeUtils";

/**
 * @param {"inline" | "block" | "button"} layout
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

  const showPromo =
    pricing.showPromo &&
    compare &&
    parsePriceToCents(pricing.compareRaw, 0) > 0;

  if (layout === "button") {
    if (showPromo) {
      return (
        <span className={`moldePricePromoCta ${className}`.trim()}>
          <span className={`promoWas ${compareClassName}`}>
            <span className="promoKicker">De</span>
            {compare}
          </span>
          <span className="promoSep" aria-hidden="true" />
          <span className={`promoNow ${currentClassName}`}>
            <span className="promoKicker">Por</span>
            {current}
          </span>
        </span>
      );
    }
    return (
      <span className={`moldePriceButtonSingle ${currentClassName} ${className}`.trim()}>
        {current}
      </span>
    );
  }

  const layoutClass =
    layout === "inline" ? "moldePriceInline" : "moldePriceBlock";
  const rootClass = [layoutClass, className].filter(Boolean).join(" ");

  if (showPromo) {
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