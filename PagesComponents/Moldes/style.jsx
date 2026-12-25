import Image from "next/image";
import styled, { css, keyframes } from "styled-components";
import { generateMedia } from "styled-media-query";

const customMedia = generateMedia({
  desktop: "1200px",
  notebook: "991px",
  tablet: "768px",
  mobile: "576px",
  irico: "414px",
  ipobre: "375px",
  pobre: "330px",
});

const easeOutExpo = "cubic-bezier(0.16, 1, 0.3, 1)";

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(28px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;

const tokens = css`
  --atelier-ink:           #100e0c;
  --atelier-ink-soft:      #1c1815;
  --atelier-graphite:      #3a342f;
  --atelier-stone:         #cfc9c2;
  --atelier-mist:          #f4efe9;
  --atelier-paper:         #faf9f7;
  --atelier-accent:        #8f1a20;
  --atelier-accent-hover:  #6b1217;
  --atelier-gold:          #c4a46a;
  --atelier-gold-bright:   #e2c990;
  --atelier-gold-deep:     #7a5d2e;
  --atelier-display: "Cormorant Garamond", Georgia, serif;
  --atelier-body:    "Lora", Georgia, "Times New Roman", serif;
  --atelier-ui:      "DM Sans", system-ui, sans-serif;
`;

export const Page = styled.main`
  ${tokens}
  width: 100%;
  background: var(--atelier-paper);
  color: var(--atelier-ink);
  font-family: var(--atelier-body);
  overflow-x: clip;
`;

/* ─────────────────────────────────────────
   1. HERO
───────────────────────────────────────── */
export const Hero = styled.section`
  position: relative;
  width: 100%;
  padding: clamp(3.5rem, 6vw, 6rem) clamp(1.5rem, 4vw, 4rem) clamp(2.5rem, 4vw, 4rem);
  background: linear-gradient(180deg, #f7f1e9 0%, #faf9f7 100%);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: center;
  text-align: center;
`;

export const HeroInner = styled.div`
  max-width: 720px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.1rem;
  animation: ${fadeUp} 0.85s ${easeOutExpo} both;

  .eyebrow {
    margin: 0;
    font-family: var(--atelier-ui);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.28em;
    text-transform: uppercase;
    color: var(--atelier-gold-deep);
  }

  h1 {
    margin: 0;
    font-family: var(--atelier-display);
    font-size: clamp(2.75rem, 6.5vw, 4.35rem);
    font-weight: 400;
    line-height: 1.06;
    color: var(--atelier-ink);
    letter-spacing: -0.02em;

    em {
      font-style: italic;
      color: var(--atelier-accent);
      font-weight: 500;
    }
  }

  .heroRule {
    width: min(5rem, 18vw);
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      var(--atelier-gold) 20%,
      var(--atelier-gold) 80%,
      transparent
    );
    margin: 0.15rem 0 0.35rem;
    transform-origin: center;
    animation: ${fadeIn} 1s ease 0.2s both;
  }

  p {
    margin: 0;
    font-family: var(--atelier-body);
    font-size: clamp(1.02rem, 1.65vw, 1.18rem);
    line-height: 1.72;
    color: var(--atelier-graphite);
    max-width: 38rem;
  }

  p strong {
    font-weight: 600;
    color: var(--atelier-ink-soft);
  }
`;

/* ─────────────────────────────────────────
   2. CATÁLOGO + FILTROS
───────────────────────────────────────── */
export const CatalogHeader = styled.div`
  max-width: 1240px;
  margin: 0 auto;
  padding: clamp(2rem, 4vw, 3rem) clamp(1.5rem, 4vw, 3rem) 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.35rem;
  text-align: center;

  .catalogMeta {
    font-family: var(--atelier-ui);
    font-size: 0.76rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--atelier-stone);
    font-weight: 600;
  }
`;

export const FilterSection = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.55rem;
  flex-wrap: wrap;
  width: 100%;
`;

export const FilterBtn = styled.button`
  padding: 0.52rem 1.15rem;
  background: ${(p) => (p.$active ? "var(--atelier-ink)" : "transparent")};
  color: ${(p) => (p.$active ? "#ffffff" : "var(--atelier-graphite)")};
  border: 1px solid ${(p) => (p.$active ? "var(--atelier-ink)" : "rgba(0,0,0,0.1)")};
  border-radius: 999px;
  font-family: var(--atelier-ui);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    background 0.22s ease,
    color 0.22s ease,
    border-color 0.22s ease;

  &:hover {
    background: ${(p) => (p.$active ? "var(--atelier-ink)" : "rgba(0,0,0,0.04)")};
    border-color: var(--atelier-ink);
    color: ${(p) => (p.$active ? "#ffffff" : "var(--atelier-ink)")};
  }
`;

/* ─────────────────────────────────────────
   3. PRODUCTS GRID
───────────────────────────────────────── */
export const ProductsSection = styled.section`
  max-width: 1240px;
  margin: 0 auto;
  padding: clamp(1.75rem, 3.5vw, 2.75rem) clamp(1.5rem, 4vw, 3rem)
    clamp(2.5rem, 5vw, 4.5rem);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: clamp(1.5rem, 3vw, 2.5rem);

  ${customMedia.lessThan("notebook")`
    grid-template-columns: repeat(2, 1fr);
  `}

  ${customMedia.lessThan("tablet")`
    grid-template-columns: 1fr;
    max-width: 480px;
  `}
`;

export const ProductCard = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #ebe4dc;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
  transition: transform 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 16px 36px rgba(0, 0, 0, 0.09);
    border-color: var(--atelier-gold);
  }
`;

export const CardMedia = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: #fdfbf7;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  .cardLabels {
    position: absolute;
    top: 0.65rem;
    left: 0.65rem;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    pointer-events: none;

    .lblLaunch,
    .lblPromo {
      font-family: var(--atelier-ui);
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 0.28rem 0.5rem;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
    }

    .lblLaunch {
      background: var(--atelier-ink);
      color: #fff;
    }

    .lblPromo {
      background: var(--atelier-accent);
      color: #fff;
    }
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
    transition: transform 0.6s ease;
  }

  ${ProductCard}:hover & img {
    transform: scale(1.03);
  }
`;

export const VariationSelector = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0.25rem 0;
  padding: 0.75rem;
  background: #faf7f2;
  border-radius: 6px;
  border: 1px solid #eee5da;

  .varHeader {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 0.35rem 0.5rem;
  }

  .varLabel {
    flex: 1 1 9rem;
    min-width: 0;
    font-family: var(--atelier-ui);
    font-size: 0.76rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--atelier-graphite);
  }

  .varPriceCompare {
    text-decoration: line-through;
    opacity: 0.55;
    font-weight: 500;
    margin-right: 0.35rem;
    font-size: 0.85em;
  }

  .varPriceCurrent {
    font-weight: 800;
    color: var(--atelier-accent);
  }

  .btnPriceCompare {
    text-decoration: line-through;
    opacity: 0.65;
    font-weight: 500;
    margin-right: 0.25rem;
    font-size: 0.92em;
  }

  .btnPriceCurrent {
    font-weight: inherit;
  }

  .varPriceTag {
    font-family: var(--atelier-ui);
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--atelier-accent);
    flex: 0 1 auto;
    max-width: 100%;
  }

  .moldePriceInline {
    display: inline-flex;
    align-items: baseline;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 0.3rem 0.4rem;
    max-width: 100%;
  }

  .moldePriceBlock {
    display: inline-flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.45rem 0.55rem;
  }

  .varOptions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  &.rangeBands .varOptions {
    flex-direction: column;
    align-items: stretch;
  }

  &.rangeBands button {
    justify-content: flex-start;
    text-align: left;
    white-space: normal;
    line-height: 1.25;
  }

  &.rangeBands .varName {
    flex: 1;
    min-width: 0;
  }

  button {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.42rem 0.75rem;
    background: #ffffff;
    border: 1px solid #dcd3c8;
    border-radius: 4px;
    font-family: var(--atelier-ui);
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--atelier-ink);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: var(--atelier-gold);
      background: #fdfaf6;
      color: var(--atelier-ink);
    }

    &.active {
      border-color: var(--atelier-accent);
      background: var(--atelier-accent);
      color: #ffffff;
      box-shadow: 0 2px 8px rgba(143, 26, 32, 0.25);

      .varBadge {
        background: #ffffff;
        color: var(--atelier-accent);
      }
    }

    .varBadge {
      font-size: 0.68rem;
      padding: 0.1rem 0.35rem;
      border-radius: 2px;
      background: #fcf1f2;
      color: var(--atelier-accent);
      text-transform: uppercase;
      font-weight: 700;
    }
  }
`;

export const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  padding: 1.75rem 1.5rem 1.5rem;
  gap: 0.85rem;

  .metaRow {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: var(--atelier-ui);
    font-size: 0.78rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    font-weight: 700;

    .category {
      color: var(--atelier-gold-deep);
    }

    .sizes {
      color: var(--atelier-graphite);
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: none;
      text-align: right;
      max-width: 55%;
      line-height: 1.35;
      font-size: 0.72rem;
    }
  }

  h2 {
    margin: 0;
    font-family: var(--atelier-display);
    font-size: 1.75rem;
    font-weight: 600;
    line-height: 1.15;
    color: var(--atelier-ink);
  }

  .desc {
    margin: 0;
    font-family: var(--atelier-body);
    font-size: 0.95rem;
    line-height: 1.55;
    color: var(--atelier-graphite);
  }

  .featuresList {
    margin: 0.5rem 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;

    li {
      font-family: var(--atelier-ui);
      font-size: 0.84rem;
      color: var(--atelier-graphite);
      display: flex;
      align-items: center;
      gap: 0.45rem;

      &::before {
        content: "";
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: var(--atelier-gold);
        flex-shrink: 0;
      }
    }
  }

  .actionArea {
    margin-top: auto;
    padding-top: 1.25rem;
    border-top: 1px solid #f0ebe4;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;

    .btnBuy {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 0.95rem 1.5rem;
      background: var(--atelier-accent);
      color: #ffffff !important;
      font-family: var(--atelier-ui);
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      text-decoration: none;
      border-radius: 4px;
      box-shadow: 0 4px 14px rgba(143, 26, 32, 0.2);
      transition: all 0.3s ease;
      min-height: 3rem;
      box-sizing: border-box;

      &.btnBuyStacked {
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        padding: 0.75rem 1rem;
        letter-spacing: 0.08em;
        line-height: 1.25;

        .btnBuyTitle {
          display: block;
          font-size: 0.78rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.12em;
        }

        .moldePriceButtonSingle {
          font-size: 1rem;
          font-weight: 800;
          text-transform: none;
          letter-spacing: normal;
        }

        .moldePricePromoCta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.55rem;
          flex-wrap: wrap;
          width: 100%;
          margin-top: 0.35rem;
          padding-top: 0.45rem;
          border-top: 1px solid rgba(255, 255, 255, 0.28);
          text-transform: none;
          letter-spacing: normal;
        }

        .promoKicker {
          display: block;
          font-size: 0.58rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          opacity: 0.82;
          margin-bottom: 0.05rem;
        }

        .promoWas {
          text-align: center;
          font-size: 0.78rem;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.78);
          text-decoration: line-through;
          line-height: 1.15;
        }

        .promoNow {
          text-align: center;
          font-size: 1.05rem;
          font-weight: 900;
          color: #ffffff;
          line-height: 1.15;
        }

        .promoSep {
          width: 1px;
          align-self: stretch;
          min-height: 2rem;
          background: rgba(255, 255, 255, 0.35);
        }

        .btnPriceCompare,
        .btnPriceCurrent {
          /* classes mantidas por compatibilidade */
        }
      }

      &:hover {
        background: var(--atelier-accent-hover);
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(143, 26, 32, 0.3);
      }
    }

    .cardFooterLink {
      text-align: center;
      font-family: var(--atelier-ui);
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--atelier-gold-deep);
      text-decoration: none;
      letter-spacing: 0.06em;
      border-bottom: 1px solid transparent;
      transition: border-color 0.2s ease;

      &:hover {
        border-bottom-color: var(--atelier-gold);
      }
    }
  }
`;

/* ─────────────────────────────────────────
   4. HOW IT WORKS (COMO FUNCIONA O MOLDE)
───────────────────────────────────────── */
export const HowItWorksSection = styled.section`
  width: 100%;
  background: var(--atelier-mist);
  padding: clamp(3.5rem, 6vw, 5.5rem) clamp(1.5rem, 4vw, 4rem);
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);

  .inner {
    max-width: 1100px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3rem;
  }

  .header {
    text-align: center;
    max-width: 44rem;

    .eyebrow {
      font-family: var(--atelier-ui);
      font-size: 0.85rem;
      letter-spacing: 0.26em;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--atelier-accent);
    }

    h2 {
      margin: 0.5rem 0 0;
      font-family: var(--atelier-display);
      font-size: clamp(2.2rem, 4.5vw, 3.4rem);
      font-weight: 500;
      color: var(--atelier-ink);
    }

    p {
      margin: 0.75rem 0 0;
      font-family: var(--atelier-body);
      font-size: 1.05rem;
      color: var(--atelier-graphite);
    }
  }

  .stepsGrid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1.5rem;
    width: 100%;

    ${customMedia.lessThan("notebook")`
      grid-template-columns: repeat(2, 1fr);
    `}

    ${customMedia.lessThan("mobile")`
      grid-template-columns: 1fr;
    `}
  }

  .stepCard {
    background: #ffffff;
    padding: 2rem 1.5rem;
    border-radius: 6px;
    border: 1px solid #ebdccb;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    .stepNum {
      font-family: var(--atelier-display);
      font-size: 2.2rem;
      font-weight: 600;
      color: var(--atelier-gold-deep);
      line-height: 1;
    }

    h3 {
      margin: 0;
      font-family: var(--atelier-ui);
      font-size: 1.08rem;
      font-weight: 700;
      color: var(--atelier-ink);
    }

    p {
      margin: 0;
      font-family: var(--atelier-body);
      font-size: 0.92rem;
      line-height: 1.55;
      color: var(--atelier-graphite);
    }
  }
`;

/* ─────────────────────────────────────────
   5. UPGRADE TO FULL COURSE BANNER
───────────────────────────────────────── */
export const CourseBannerSection = styled.section`
  max-width: 1100px;
  margin: clamp(3rem, 6vw, 5rem) auto;
  padding: 0 clamp(1.5rem, 4vw, 2rem);
  width: 100%;

  .bannerCard {
    position: relative;
    background: linear-gradient(135deg, #2b111a 0%, #4a1c2d 100%);
    color: #ffffff;
    border-radius: 12px;
    padding: clamp(2.5rem, 6vw, 4.5rem);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2.5rem;
    box-shadow: 0 16px 40px rgba(43, 17, 26, 0.25);
    overflow: hidden;

    ${customMedia.lessThan("tablet")`
      flex-direction: column;
      text-align: center;
      align-items: center;
    `}

    &::after {
      content: "";
      position: absolute;
      top: -50%;
      right: -20%;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(196, 164, 106, 0.18) 0%, transparent 70%);
      pointer-events: none;
    }
  }

  .content {
    max-width: 38rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;

    .tag {
      font-family: var(--atelier-ui);
      font-size: 0.82rem;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--atelier-gold-bright);
    }

    h2 {
      margin: 0;
      font-family: var(--atelier-display);
      font-size: clamp(2rem, 4vw, 3rem);
      font-weight: 500;
      line-height: 1.15;
    }

    p {
      margin: 0;
      font-family: var(--atelier-body);
      font-size: 1.05rem;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.88);
    }
  }

  .ctaBtn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    padding: 1.25rem 2.4rem;
    background: var(--atelier-paper);
    color: var(--atelier-ink) !important;
    font-family: var(--atelier-ui);
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    text-decoration: none;
    border-radius: 4px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    transition: all 0.3s ease;

    &:hover {
      background: var(--atelier-gold);
      transform: translateY(-2px);
    }
  }
`;

/* ─────────────────────────────────────────
   6. FAQ
───────────────────────────────────────── */
export const FaqSection = styled.section`
  max-width: 860px;
  margin: 0 auto clamp(4rem, 7vw, 6rem);
  padding: 0 clamp(1.5rem, 4vw, 2rem);
  display: flex;
  flex-direction: column;
  gap: 2rem;

  .faqHeader {
    text-align: center;

    .eyebrow {
      font-family: var(--atelier-ui);
      font-size: 0.85rem;
      letter-spacing: 0.26em;
      text-transform: uppercase;
      font-weight: 700;
      color: var(--atelier-accent);
    }

    h2 {
      margin: 0.4rem 0 0;
      font-family: var(--atelier-display);
      font-size: clamp(2rem, 4vw, 3rem);
      font-weight: 500;
      color: var(--atelier-ink);
    }
  }

  .faqList {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }
`;

export const FaqItem = styled.div`
  background: #ffffff;
  border: 1px solid #ebdccb;
  border-radius: 6px;
  overflow: hidden;
`;

export const FaqBtn = styled.button`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.35rem 1.5rem;
  background: transparent;
  border: none;
  font-family: var(--atelier-display);
  font-size: 1.25rem;
  font-weight: 600;
  text-align: left;
  color: var(--atelier-ink);
  cursor: pointer;

  span.icon {
    font-size: 1.4rem;
    font-weight: 300;
    color: var(--atelier-accent);
    transition: transform 0.3s ease;
    transform: ${(p) => (p.$open ? "rotate(45deg)" : "rotate(0)")};
  }
`;

export const FaqAnswer = styled.div`
  display: ${(p) => (p.$open ? "block" : "none")};
  padding: 0 1.5rem 1.35rem;
  font-family: var(--atelier-body);
  font-size: 0.98rem;
  line-height: 1.65;
  color: var(--atelier-graphite);
  border-top: 1px solid #f6f0ea;
  padding-top: 1rem;
`;

/* ─────────────────────────────────────────
   7. TABELA DE MEDIDAS
───────────────────────────────────────── */
export const TabelaSection = styled.section`
  width: 100%;
  max-width: 1100px;
  margin: 0 auto clamp(3.5rem, 6vw, 5.5rem);
  padding: 0 clamp(1.25rem, 4vw, 2.5rem);
  box-sizing: border-box;
`;

export const TabelaCard = styled.div`
  background: #ffffff;
  border: 1px solid #ebdccb;
  border-radius: 12px;
  padding: clamp(2rem, 5vw, 3.5rem);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const TabelaHeader = styled.div`
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;

  .eyebrow {
    font-family: var(--atelier-ui);
    font-size: 0.82rem;
    letter-spacing: 0.26em;
    text-transform: uppercase;
    font-weight: 700;
    color: var(--atelier-accent);
  }

  h2 {
    margin: 0;
    font-family: var(--atelier-display);
    font-size: clamp(2.2rem, 4.5vw, 3.2rem);
    font-weight: 600;
    color: #100e0c;
  }

  .subtitle {
    margin: 0;
    font-family: var(--atelier-body);
    font-size: clamp(1rem, 1.6vw, 1.15rem);
    color: #423b36;
    font-style: italic;
  }
`;

export const TabelaWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin-top: 0.5rem;
  border: 1.5px solid #332d29;
  border-radius: 4px;

  &::-webkit-scrollbar {
    height: 8px;
  }
  &::-webkit-scrollbar-track {
    background: #f4efe9;
  }
  &::-webkit-scrollbar-thumb {
    background: #c4a46a;
    border-radius: 4px;
  }
`;

export const StyledTable = styled.table`
  width: 100%;
  min-width: 680px;
  border-collapse: collapse;
  font-family: var(--atelier-ui, "DM Sans", system-ui, sans-serif);
  font-size: 0.95rem;

  thead tr.rowSiglas th {
    background: #baa996;
    color: #1a1614;
    font-weight: 700;
    padding: 0.85rem 0.5rem;
    text-align: center;
    border: 1px solid #332d29;
    letter-spacing: 0.04em;

    &:first-child {
      background: #baa996;
    }
  }

  thead tr.rowNumeros th {
    background: #baa996;
    color: #1a1614;
    font-weight: 700;
    padding: 0.85rem 0.5rem;
    text-align: center;
    border: 1px solid #332d29;

    &:first-child {
      text-align: left;
      padding-left: 1.25rem;
      font-weight: 700;
    }
  }

  tbody tr {
    transition: background 0.2s ease;

    &:nth-child(even) {
      background: #faf8f5;
    }

    &:hover {
      background: #f3ece3;
    }

    td {
      padding: 0.75rem 0.6rem;
      border: 1px solid #332d29;
      color: #1a1614;
      text-align: center;
      font-variant-numeric: tabular-nums;

      &:first-child {
        text-align: left;
        padding-left: 1.25rem;
        font-weight: 600;
        color: #100e0c;
        background: #fdfcfb;
      }
    }
  }
`;

export const TabelaFooterNote = styled.p`
  margin: 0;
  text-align: center;
  font-family: var(--atelier-ui);
  font-size: 0.84rem;
  color: #7a7068;
  letter-spacing: 0.02em;
`;

