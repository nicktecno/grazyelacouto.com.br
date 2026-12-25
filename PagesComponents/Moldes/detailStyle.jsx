import styled from "styled-components";
import { generateMedia } from "styled-media-query";

const customMedia = generateMedia({
  desktop: "1200px",
  notebook: "991px",
  tablet: "768px",
  mobile: "576px",
});

/** Texto com medidas/preços — evita numerais “tortos” de serifas (Georgia). */
const uiNumericCopy = `
  font-family: var(--atelier-ui);
  font-variant-numeric: lining-nums proportional-nums;
  font-feature-settings: "lnum" 1, "pnum" 1;
`;

const uiPriceCopy = `
  font-family: var(--atelier-ui);
  font-variant-numeric: lining-nums tabular-nums;
  font-feature-settings: "lnum" 1, "tnum" 1;
`;

export const Page = styled.div`
  --atelier-ui: "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  --atelier-body: Georgia, "Cormorant Garamond", serif;

  min-height: 85vh;
  background: #faf8f5;
  color: #1a1715;
  padding: 2rem 1.25rem 5rem;
  font-family: var(--atelier-ui);
`;

export const Container = styled.div`
  max-width: 1180px;
  margin: 0 auto;
`;

export const Breadcrumb = styled.nav`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-size: 0.84rem;
  color: #7a7065;
  margin-bottom: 1.5rem;

  a {
    color: #7a5d2e;
    text-decoration: none;
    font-weight: 600;

    &:hover {
      text-decoration: underline;
    }
  }

  span.current {
    color: #1a1715;
    font-weight: 600;
  }
`;

export const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 2.75rem;
  align-items: start;

  ${customMedia.lessThan("notebook")`
    grid-template-columns: 1fr;
    gap: 2rem;
  `}
`;

export const GalleryColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;

  .mainStage {
    position: relative;
    width: 100%;
    background: #fdfbf7;
    border: 1px solid #e7dfd4;
    border-radius: 14px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 12px 32px rgba(26, 23, 21, 0.05);

    img {
      width: 100%;
      height: auto;
      max-height: 76vh;
      object-fit: contain;
      object-position: center;
      display: block;
    }

    &.technical {
      background: #ffffff;
      padding: 1.25rem;
    }

    .stageTag {
      position: absolute;
      top: 1rem;
      left: 1rem;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid #e2d6c5;
      color: #7a5d2e;
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 0.35rem 0.75rem;
      border-radius: 999px;
    }
  }

  .thumbsRow {
    display: flex;
    gap: 0.65rem;
    flex-wrap: wrap;

    button.thumbBtn {
      position: relative;
      width: 84px;
      height: 84px;
      padding: 3px;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid #e5dcd0;
      background: #fdfbf7;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        object-position: center;
      }

      &.technical {
        background: #ffffff;
      }

      .thumbCaption {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(26, 23, 21, 0.78);
        color: #ffffff;
        font-size: 0.62rem;
        font-weight: 700;
        text-transform: uppercase;
        padding: 2px 3px;
        text-align: center;
      }

      &.active {
        border-color: #8f1a20;
        box-shadow: 0 0 0 2px rgba(143, 26, 32, 0.16);
      }
    }
  }
`;

export const InfoColumn = styled.div`
  background: #ffffff;
  border: 1px solid #e7dfd4;
  border-radius: 14px;
  padding: 2rem;
  box-shadow: 0 12px 32px rgba(26, 23, 21, 0.05);

  ${customMedia.lessThan("mobile")`
    padding: 1.4rem 1.15rem;
  `}

  .badgesRow {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 0.85rem;

    .badgeCat {
      background: #f5efe6;
      color: #7a5d2e;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 0.3rem 0.7rem;
      border-radius: 999px;
    }

    .badgeDiff {
      background: #fdf2f2;
      color: #8f1a20;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.3rem 0.7rem;
      border-radius: 999px;
      border: 1px solid #f4d2d4;
    }

    .badgeLaunch {
      background: #1a1715;
      color: #fff;
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 0.3rem 0.7rem;
      border-radius: 999px;
    }

    .badgePromo {
      background: #8f1a20;
      color: #fff;
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 0.3rem 0.7rem;
      border-radius: 999px;
    }
  }

  h1 {
    margin: 0 0 0.6rem;
    font-family: Georgia, "Cormorant Garamond", serif;
    font-size: 2.1rem;
    line-height: 1.18;
    color: #1a1715;
    font-weight: 600;

    ${customMedia.lessThan("mobile")`
      font-size: 1.65rem;
    `}
  }

  .priceBox {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-bottom: 1.2rem;
    padding-bottom: 1.15rem;
    border-bottom: 1px solid #f0e9df;

    .priceVal {
      display: flex;
      align-items: baseline;
      gap: 0.55rem;
      flex-wrap: wrap;
    }

    .priceCompare {
      ${uiPriceCopy}
      font-size: 1.15rem;
      font-weight: 600;
      color: #9a8f84;
      text-decoration: line-through;
    }

    .priceCurrent {
      ${uiPriceCopy}
      font-size: 1.85rem;
      font-weight: 800;
      color: #8f1a20;
    }

    .priceSub {
      font-size: 0.82rem;
      color: #7a7065;
    }
  }

  .shortDesc {
    margin: 0 0 1.4rem;
    font-size: 0.95rem;
    line-height: 1.6;
    color: #4a4035;
  }
`;

export const SpecQuickGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem 1rem;
  margin-bottom: 1.15rem;
  padding: 0.85rem 1rem;
  background: #fdfbf7;
  border-radius: 10px;
  border: 1px solid #ebe4dc;

  ${customMedia.lessThan("mobile")`
    grid-template-columns: 1fr;
  `}

  .label {
    display: block;
    font-family: var(--atelier-ui);
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #7a5d2e;
    margin-bottom: 0.2rem;
  }

  .value {
    ${uiNumericCopy}
    font-size: 0.9rem;
    font-weight: 600;
    line-height: 1.45;
    color: #3a322a;
  }
`;

export const OptionBlock = styled.div`
  margin-bottom: 1.25rem;

  .optHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.55rem;

    label {
      font-size: 0.82rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #3a322a;
    }

    .selectedVal {
      ${uiNumericCopy}
      font-size: 0.84rem;
      font-weight: 700;
      color: #8f1a20;
    }
  }

  .pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;

    button {
      ${uiNumericCopy}
      padding: 0.55rem 0.95rem;
      border-radius: 8px;
      border: 1px solid #d9cfc2;
      background: #faf8f5;
      color: #2c2520;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.18s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;

      .pillBadge {
        background: #f2e4c9;
        color: #7a5d2e;
        font-size: 0.68rem;
        font-weight: 700;
        padding: 0.12rem 0.4rem;
        border-radius: 4px;
      }

      &:hover:not(:disabled) {
        border-color: #8f1a20;
        color: #8f1a20;
        background: #ffffff;
      }

      &.active {
        background: #8f1a20;
        border-color: #8f1a20;
        color: #ffffff;

        .pillBadge {
          background: rgba(255, 255, 255, 0.22);
          color: #ffffff;
        }
      }

      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
        text-decoration: line-through;
      }
    }
  }
`;

const gradeSizeShared = `
  margin-bottom: 1.25rem;

  .gsHeader {
    margin-bottom: 0.65rem;
  }

  .gsKicker {
    display: block;
    font-size: 0.82rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #3a322a;
  }

  .gsHint {
    margin: 0.35rem 0 0;
    font-size: 0.84rem;
    line-height: 1.45;
    color: #6b6155;
  }

  .gsModeRow {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;

    &.compact {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.4rem;
    }

    ${customMedia.lessThan("mobile")`
      grid-template-columns: 1fr;
    `}
  }

  .gsModeCard {
    text-align: left;
    padding: 0.75rem 0.85rem;
    border-radius: 10px;
    border: 1px solid #d9cfc2;
    background: #faf8f5;
    cursor: pointer;
    transition: all 0.18s ease;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;

    .gsModeTitle {
      font-size: 0.92rem;
      font-weight: 700;
      color: #1a1715;
    }

    .gsModeSub {
      ${uiNumericCopy}
      font-size: 0.78rem;
      line-height: 1.35;
      color: #6b6155;
    }

    .gsModePrice {
      ${uiPriceCopy}
      margin-top: 0.25rem;
      font-size: 0.86rem;
      font-weight: 800;
      color: #8f1a20;
    }

    &:hover {
      border-color: #8f1a20;
      background: #ffffff;
    }

    &.active {
      border-color: #8f1a20;
      background: #fff9f9;
      box-shadow: 0 0 0 2px rgba(143, 26, 32, 0.12);
    }
  }

  .gsSizesWrap {
    margin-top: 0.85rem;

    .optHeader {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.55rem;

      label {
        font-size: 0.82rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #3a322a;
      }

      .selectedVal {
        ${uiNumericCopy}
        font-size: 0.84rem;
        font-weight: 700;
        color: #8f1a20;
      }
    }

    .pills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;

      button {
        ${uiNumericCopy}
        padding: 0.45rem 0.65rem;
        border-radius: 8px;
        border: 1px solid #d9cfc2;
        background: #faf8f5;
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        flex-wrap: nowrap;
        gap: 0.35rem;
        min-width: 2.5rem;

        .pillPrice {
          ${uiPriceCopy}
          font-size: 0.68rem;
          font-weight: 700;
          color: #7a5d2e;
          white-space: nowrap;
        }

        &.active {
          background: #8f1a20;
          border-color: #8f1a20;
          color: #fff;

          .pillPrice {
            color: rgba(255, 255, 255, 0.85);
          }
        }
      }
    }
  }
`;

export const GradeSizeBlock = styled.div`
  ${gradeSizeShared}
`;

export const CompactGradeSize = styled.div`
  ${gradeSizeShared}
  margin-bottom: 0.85rem;
  padding: 0.65rem 0.7rem;
  background: #faf7f2;
  border: 1px solid #eee5da;
  border-radius: 8px;

  .gsHeader {
    margin-bottom: 0.5rem;
  }

  .gsKicker {
    font-size: 0.68rem;
    letter-spacing: 0.1em;
  }

  .gsModeRow.compact .gsModeCard {
    padding: 0.55rem 0.6rem;
    min-width: 0;

    .gsModeTitle {
      font-size: 0.78rem;
      line-height: 1.2;
    }

    .gsModeSub {
      font-size: 0.68rem;
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .gsModePrice {
      font-size: 0.76rem;
      margin-top: 0.15rem;
    }
  }

  .gsSizesWrap {
    margin-top: 0.65rem;

    .pills {
      gap: 0.35rem;
    }

    .pills button {
      padding: 0.38rem 0.55rem;
      font-size: 0.76rem;
    }
  }

  .gsCompactSelect {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;

    .gsRangeHint {
      ${uiNumericCopy}
      margin: 0;
      font-size: 0.72rem;
      line-height: 1.35;
      font-weight: 700;
      color: #5c5349;
    }

    label {
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #5c5349;
    }

    select {
      ${uiNumericCopy}
      width: 100%;
      padding: 0.5rem 0.65rem;
      border-radius: 6px;
      border: 1px solid #d9cfc2;
      background: #fff;
      font-size: 0.82rem;
      font-weight: 600;
      color: #1a1715;
    }
  }
`;

export const IncludedFilesBox = styled.div`
  background: #fdfbf7;
  border: 1px solid #eadcc6;
  border-radius: 10px;
  padding: 0.95rem 1.1rem;
  margin: 1.25rem 0;

  .heading {
    font-size: 0.76rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #7a5d2e;
    margin-bottom: 0.55rem;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;

    span {
      background: #ffffff;
      border: 1px solid #e2d4bc;
      color: #3a322a;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.28rem 0.65rem;
      border-radius: 6px;
    }
  }

  .portalHint {
    margin-top: 0.6rem;
    font-size: 0.78rem;
    color: #6b6155;
    line-height: 1.45;
  }
`;

export const ActionsStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-top: 1.25rem;

  .moldePriceInline {
    display: inline-flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.35rem 0.45rem;
  }

  .moldePriceBlock {
    display: inline-flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.45rem 0.55rem;
  }

  .btnPrimary {
    width: 100%;
    padding: 0.95rem 1.25rem;
    background: #8f1a20;
    color: #ffffff;
    border: none;
    border-radius: 9px;
    font-size: 0.98rem;
    font-weight: 700;

    &.btnBuyStacked {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.28rem;
      padding: 0.8rem 1rem;

      .btnBuyTitle {
        font-size: 0.88rem;
        font-weight: 700;
      }

      .moldePriceButtonSingle {
        font-size: 1.02rem;
        font-weight: 800;
      }

      .moldePricePromoCta {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.55rem;
        flex-wrap: wrap;
        width: 100%;
        margin-top: 0.3rem;
        padding-top: 0.45rem;
        border-top: 1px solid rgba(255, 255, 255, 0.28);
      }

      .promoKicker {
        display: block;
        font-size: 0.6rem;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        opacity: 0.85;
        margin-bottom: 0.05rem;
      }

      .promoWas {
        text-align: center;
        font-size: 0.82rem;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.78);
        text-decoration: line-through;
        line-height: 1.15;
      }

      .promoNow {
        text-align: center;
        font-size: 1.08rem;
        font-weight: 900;
        color: #fff;
        line-height: 1.15;
      }

      .promoSep {
        width: 1px;
        align-self: stretch;
        min-height: 2rem;
        background: rgba(255, 255, 255, 0.35);
      }
    }
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: center;
    text-decoration: none;

    &:hover:not(:disabled) {
      background: #6f1318;
      transform: translateY(-1px);
    }

    &:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  }

  .btnSecondary {
    width: 100%;
    padding: 0.88rem 1.25rem;
    background: #ffffff;
    color: #8f1a20;
    border: 2px solid #8f1a20;
    border-radius: 9px;
    font-size: 0.94rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #fdf4f4;
    }

    &:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  }
`;

export const SpecsSection = styled.section`
  margin-top: 3rem;
  background: #ffffff;
  border: 1px solid #e7dfd4;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 28px rgba(26, 23, 21, 0.04);

  .tabsHeader {
    display: flex;
    border-bottom: 1px solid #efe7dc;
    background: #faf8f5;
    overflow-x: auto;

    button {
      padding: 1rem 1.45rem;
      border: none;
      background: transparent;
      font-size: 0.9rem;
      font-weight: 700;
      color: #6b6155;
      cursor: pointer;
      white-space: nowrap;
      border-bottom: 3px solid transparent;
      transition: all 0.2s ease;

      &.active {
        color: #8f1a20;
        border-bottom-color: #8f1a20;
        background: #ffffff;
      }

      &:hover:not(.active) {
        color: #1a1715;
      }
    }
  }

  .tabContent {
    padding: 2rem;
    font-size: 0.95rem;
    line-height: 1.65;
    color: #3f372f;

    ${customMedia.lessThan("mobile")`
      padding: 1.35rem 1.1rem;
    `}

    h3 {
      margin: 0 0 0.75rem;
      font-family: Georgia, serif;
      font-size: 1.3rem;
      color: #1a1715;
    }

    ul.checkList {
      margin: 0.75rem 0 0;
      padding-left: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .specCards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.1rem;

      .specBox {
        background: #faf8f5;
        border: 1px solid #ece3d6;
        border-radius: 10px;
        padding: 1.15rem 1.25rem;

        strong {
          display: block;
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #7a5d2e;
          margin-bottom: 0.5rem;
        }

        p {
          margin: 0;
          white-space: pre-line;
          font-size: 0.9rem;
          color: #3f372f;
        }
      }
    }
  }
`;

export const SizeTableWrap = styled.div`
  overflow-x: auto;

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.86rem;

    th,
    td {
      border: 1px solid #e6dccf;
      padding: 0.55rem 0.7rem;
      text-align: center;
      white-space: nowrap;
    }

    th {
      background: #f5efe6;
      color: #4a4035;
      font-weight: 700;
    }

    td:first-child,
    th:first-child {
      text-align: left;
      font-weight: 700;
      background: #faf7f2;
    }
  }
`;
