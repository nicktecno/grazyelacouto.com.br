import styled, { css, keyframes } from "styled-components";
import { generateMedia } from "styled-media-query";

const customMedia = generateMedia({
  desktop: "1200px",
  notebook: "991px",
  tablet: "768px",
  mobile: "576px",
});

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const modalFade = keyframes`
  from { opacity: 0; transform: scale(0.96); }
  to   { opacity: 1; transform: scale(1); }
`;

export const AdminPage = styled.div`
  min-height: 100vh;
  background: #f7f5f2;
  color: #1a1715;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "DM Sans", sans-serif;
  display: flex;
  flex-direction: column;
`;

/* ─────────────────────────────────────────
   LOGIN SCREEN
───────────────────────────────────────── */
export const LoginContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: radial-gradient(circle at 50% 20%, #faf8f5 0%, #ebe5dc 100%);
`;

export const LoginCard = styled.div`
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  padding: 2.5rem 2rem;
  border-radius: 12px;
  border: 1px solid #e5ded4;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  animation: ${fadeIn} 0.4s ease-out;

  .brandLogo {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    text-align: center;

    .icon {
      font-size: 2.2rem;
      margin-bottom: 0.25rem;
    }

    h1 {
      margin: 0;
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: #1a1715;
    }

    p {
      margin: 0.25rem 0 0;
      font-size: 0.88rem;
      color: #7a7065;
    }
  }

  form {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-top: 0.5rem;
  }

  .fieldGroup {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;

    label {
      font-size: 0.82rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #554d44;
    }

    input {
      width: 100%;
      padding: 0.85rem 1rem;
      border: 1px solid #d5cbbf;
      border-radius: 6px;
      font-size: 0.95rem;
      outline: none;
      transition: all 0.2s ease;
      background: #faf8f5;

      &:focus {
        border-color: #8f1a20;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(143, 26, 32, 0.12);
      }
    }
  }

  .errorMsg {
    background: #fdf2f2;
    border: 1px solid #f8b4b4;
    color: #9b1c1c;
    padding: 0.65rem 0.85rem;
    border-radius: 6px;
    font-size: 0.85rem;
    width: 100%;
    text-align: center;
  }

  .btnLogin {
    width: 100%;
    padding: 0.9rem;
    background: #8f1a20;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #6b1217;
      transform: translateY(-1px);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }
`;

/* ─────────────────────────────────────────
   NAVBAR & HEADER
───────────────────────────────────────── */
export const Header = styled.header`
  background: #ffffff;
  border-bottom: 1px solid #e7dfd5;
  position: sticky;
  top: 0;
  z-index: 40;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
`;

export const HeaderInner = styled.div`
  max-width: 1280px;
  margin: 0 auto;
  padding: 0.9rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;

  ${customMedia.lessThan("mobile")`
    flex-direction: column;
    align-items: flex-start;
  `}
`;

export const HeaderTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  .logoBadge {
    background: #f4efe9;
    color: #8f1a20;
    font-size: 1.3rem;
    width: 38px;
    height: 38px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #e2d6c8;
  }

  .textGroup {
    h1 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 700;
      color: #1a1715;
    }

    p {
      margin: 0;
      font-size: 0.78rem;
      color: #756a5e;
    }
  }
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  ${customMedia.lessThan("mobile")`
    width: 100%;
    justify-content: space-between;
  `}

  .btnStore {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.55rem 0.95rem;
    background: #faf8f5;
    border: 1px solid #dcd3c7;
    border-radius: 6px;
    color: #4a4239;
    font-size: 0.85rem;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.2s ease;

    &:hover {
      background: #f0ebe4;
      color: #1a1715;
    }
  }

  .btnLogout {
    padding: 0.55rem 0.95rem;
    background: transparent;
    border: 1px solid #ebdcd2;
    border-radius: 6px;
    color: #9e3d36;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: #fdf2f2;
      border-color: #e0b4b4;
    }
  }
`;

/* ─────────────────────────────────────────
   MAIN CONTENT AREA
───────────────────────────────────────── */
export const Main = styled.main`
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const StatsBar = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;

  ${customMedia.lessThan("tablet")`
    grid-template-columns: 1fr;
  `}

  .statCard {
    background: #ffffff;
    border: 1px solid #e7ded4;
    border-radius: 8px;
    padding: 1.15rem 1.25rem;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .label {
      font-size: 0.82rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #70675c;
    }

    .value {
      font-size: 1.65rem;
      font-weight: 700;
      color: #1a1715;
    }

    .icon {
      font-size: 1.5rem;
      opacity: 0.8;
    }
  }
`;

export const ControlsBar = styled.div`
  background: #ffffff;
  border: 1px solid #e7dfd5;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;

  .searchBox {
    position: relative;
    flex: 1;
    min-width: 240px;

    input {
      width: 100%;
      padding: 0.7rem 1rem 0.7rem 2.4rem;
      border: 1px solid #d5cbbe;
      border-radius: 6px;
      font-size: 0.9rem;
      background: #faf8f5;
      outline: none;

      &:focus {
        border-color: #8f1a20;
        background: #ffffff;
      }
    }

    .searchIcon {
      position: absolute;
      left: 0.8rem;
      top: 50%;
      transform: translateY(-50%);
      color: #887d72;
      font-size: 0.95rem;
    }
  }

  .btnCreate {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.35rem;
    background: #8f1a20;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    font-size: 0.92rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(143, 26, 32, 0.2);
    transition: all 0.2s ease;

    &:hover {
      background: #6b1217;
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(143, 26, 32, 0.28);
    }
  }
`;

/* ─────────────────────────────────────────
   PRODUCT LIST & CARDS
───────────────────────────────────────── */
export const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 1.5rem;

  ${customMedia.lessThan("mobile")`
    grid-template-columns: 1fr;
  `}
`;

export const EmptyState = styled.div`
  background: #ffffff;
  border: 1px dashed #d5cbbf;
  border-radius: 8px;
  padding: 4rem 2rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;

  .icon {
    font-size: 3rem;
  }

  h3 {
    margin: 0;
    font-size: 1.25rem;
    color: #1a1715;
  }

  p {
    margin: 0;
    font-size: 0.92rem;
    color: #70675c;
    max-width: 400px;
  }
`;

export const Card = styled.div`
  background: #ffffff;
  border: 1px solid #e7dfd5;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.03);
  display: flex;
  flex-direction: column;
  transition: all 0.25s ease;

  &:hover {
    border-color: #c4a46a;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.07);
  }
`;

export const CardHeader = styled.div`
  display: flex;
  gap: 1rem;
  padding: 1.25rem;
  border-bottom: 1px solid #f2ede6;

  .thumbWrap {
    width: 88px;
    height: 88px;
    min-width: 88px;
    background: #f7f3ee;
    border-radius: 6px;
    overflow: hidden;
    position: relative;
    border: 1px solid #e5dccf;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .metaCol {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    flex: 1;
    min-width: 0;

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;

      .badgeCat {
        background: #f4efe9;
        color: #7a5d2e;
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        padding: 0.15rem 0.5rem;
        border-radius: 3px;
      }

      .badgeSize {
        background: #fcf1f2;
        color: #8f1a20;
        font-size: 0.72rem;
        font-weight: 700;
        padding: 0.15rem 0.5rem;
        border-radius: 3px;
      }
    }

    h3 {
      margin: 0.2rem 0 0;
      font-size: 1.05rem;
      font-weight: 700;
      color: #1a1715;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .linkUrl {
      font-size: 0.78rem;
      color: #887d72;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-decoration: none;

      &:hover {
        color: #8f1a20;
        text-decoration: underline;
      }
    }
  }
`;

export const CardBody = styled.div`
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  flex: 1;

  .desc {
    margin: 0;
    font-size: 0.85rem;
    color: #60574d;
    line-height: 1.45;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .variationsBadge {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.7rem;
    background: #fbf7ee;
    border: 1px solid #ebdcc5;
    border-radius: 5px;
    font-size: 0.78rem;
    font-weight: 600;
    color: #7a5d2e;

    .dots {
      font-size: 0.7rem;
      color: #c4a46a;
    }
  }

  .varChips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;

    .chip {
      background: #faf8f5;
      border: 1px solid #e0d7cb;
      border-radius: 4px;
      padding: 0.25rem 0.5rem;
      font-size: 0.74rem;
      font-weight: 600;
      color: #4a4239;
    }
  }
`;

export const CardFooter = styled.div`
  padding: 0.85rem 1.25rem;
  background: #faf8f5;
  border-top: 1px solid #f2ede6;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .orderButtons {
    display: flex;
    gap: 0.35rem;

    button {
      padding: 0.35rem 0.6rem;
      background: #ffffff;
      border: 1px solid #ded6ca;
      border-radius: 4px;
      font-size: 0.82rem;
      cursor: pointer;
      color: #554d44;

      &:hover:not(:disabled) {
        background: #f0ebe4;
        border-color: #c4a46a;
      }

      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    }
  }

  .actionButtons {
    display: flex;
    gap: 0.5rem;

    .btnEdit {
      padding: 0.45rem 0.85rem;
      background: #ffffff;
      border: 1px solid #c4a46a;
      border-radius: 5px;
      color: #7a5d2e;
      font-size: 0.82rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: #7a5d2e;
        color: #ffffff;
      }
    }

    .btnDelete {
      padding: 0.45rem 0.7rem;
      background: #ffffff;
      border: 1px solid #ebdcd2;
      border-radius: 5px;
      color: #9e3d36;
      font-size: 0.82rem;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: #fdf2f2;
        border-color: #e0b4b4;
      }
    }
  }
`;

/* ─────────────────────────────────────────
   MODAL DIALOG
───────────────────────────────────────── */
export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(16, 14, 12, 0.65);
  backdrop-filter: blur(4px);
  z-index: 2000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 2rem 1rem;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;

  ${customMedia.lessThan("mobile")`
    padding: 1rem 0.75rem;
  `}
`;

export const ModalDialog = styled.div`
  background: #ffffff;
  width: 100%;
  max-width: ${(p) => (p.$wide ? "920px" : "660px")};
  max-height: 80vh;
  max-height: 80dvh;
  margin: auto;
  border-radius: 12px;
  border: 1px solid #e7ded4;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  animation: ${modalFade} 0.25s ease-out;
  overflow: hidden;
  position: relative;

  ${customMedia.lessThan("mobile")`
    max-height: 85dvh;
    border-radius: 10px;
  `}
`;

export const ModalHeader = styled.div`
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f0ebe4;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  position: relative;
  z-index: 2;

  h2 {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 700;
    color: #1a1715;
    line-height: 1.3;
  }

  .btnClose {
    background: transparent;
    border: none;
    font-size: 1.3rem;
    line-height: 1;
    color: #887d72;
    cursor: pointer;
    padding: 0.3rem 0.45rem;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;

    &:hover {
      color: #1a1715;
      background: #f4efe9;
    }
  }

  ${customMedia.lessThan("mobile")`
    padding: 0.85rem 1.15rem;

    h2 {
      font-size: 1.05rem;
    }
  `}
`;

export const ModalBody = styled.div`
  padding: 1.25rem 1.5rem;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;

  ${customMedia.lessThan("mobile")`
    padding: 1rem;
    gap: 1rem;
  `}
`;

export const ModalFooter = styled.div`
  padding: 0.9rem 1.5rem;
  border-top: 1px solid #f0ebe4;
  background: #faf8f5;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
  flex-shrink: 0;
  position: relative;
  z-index: 2;

  .btnCancel {
    padding: 0.7rem 1.25rem;
    background: #ffffff;
    border: 1px solid #d5cbbf;
    border-radius: 6px;
    font-size: 0.9rem;
    font-weight: 600;
    color: #554d44;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      background: #f5f0e9;
    }
  }

  .btnSave {
    padding: 0.7rem 1.5rem;
    background: #8f1a20;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(143, 26, 32, 0.2);
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #6b1217;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  ${customMedia.lessThan("mobile")`
    padding: 0.9rem 1rem;

    .btnCancel, .btnSave {
      flex: 1;
      text-align: center;
      justify-content: center;
    }
  `}
`;

/* ─────────────────────────────────────────
   FORM SECTIONS
───────────────────────────────────────── */
export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;

  label {
    font-size: 0.84rem;
    font-weight: 700;
    color: #332d26;
    display: flex;
    align-items: center;
    gap: 0.35rem;

    .req {
      color: #8f1a20;
    }

    &.checkRow {
      font-weight: 600;
      cursor: pointer;
      user-select: none;

      input[type="checkbox"] {
        width: auto;
        margin: 0;
        flex-shrink: 0;
      }
    }
  }

  .hint {
    font-size: 0.76rem;
    color: #7a7065;
    margin-top: -0.15rem;
  }

  input,
  select,
  textarea {
    width: 100%;
    padding: 0.75rem 0.95rem;
    border: 1px solid #dcd3c7;
    border-radius: 6px;
    font-size: 0.92rem;
    background: #faf8f5;
    outline: none;
    transition: all 0.2s ease;
    font-family: inherit;

    &:focus {
      border-color: #8f1a20;
      background: #ffffff;
      box-shadow: 0 0 0 3px rgba(143, 26, 32, 0.1);
    }
  }

  textarea {
    resize: vertical;
    min-height: 80px;
  }
`;

export const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;

  ${customMedia.lessThan("mobile")`
    grid-template-columns: 1fr;
  `}
`;

/* ─────────────────────────────────────────
   IMAGE UPLOAD SECTION
───────────────────────────────────────── */
export const ImageUploadBox = styled.div`
  background: #faf8f5;
  border: 1px dashed #d5cbbf;
  border-radius: 8px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;

  .tabsRow {
    display: flex;
    gap: 0.5rem;
    border-bottom: 1px solid #e7dfd5;
    padding-bottom: 0.5rem;

    button {
      padding: 0.4rem 0.85rem;
      border: none;
      background: transparent;
      border-radius: 4px;
      font-size: 0.82rem;
      font-weight: 600;
      color: #60574d;
      cursor: pointer;

      &.active {
        background: #ffffff;
        color: #8f1a20;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
      }
    }
  }

  .dropZone {
    border: 2px dashed #cfc5b8;
    background: #ffffff;
    border-radius: 6px;
    padding: 1.5rem;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: #8f1a20;
      background: #fdfaf6;
    }

    .icon {
      font-size: 1.8rem;
      margin-bottom: 0.35rem;
    }

    p {
      margin: 0;
      font-size: 0.85rem;
      color: #554d44;
    }

    small {
      font-size: 0.74rem;
      color: #8a7f73;
    }

    input[type="file"] {
      display: none;
    }
  }

  .previewArea {
    display: flex;
    align-items: center;
    gap: 1rem;
    background: #ffffff;
    padding: 0.75rem;
    border-radius: 6px;
    border: 1px solid #e7ded4;

    .imgThumb {
      width: 70px;
      height: 70px;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid #dcd3c7;
      background: #f4efe9;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .infoCol {
      flex: 1;
      min-width: 0;

      .urlText {
        font-size: 0.78rem;
        color: #60574d;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .btnRemove {
        margin-top: 0.35rem;
        padding: 0.25rem 0.5rem;
        background: transparent;
        border: 1px solid #ebdcd2;
        color: #9e3d36;
        border-radius: 4px;
        font-size: 0.74rem;
        cursor: pointer;

        &:hover {
          background: #fdf2f2;
        }
      }
    }
  }
`;

/* ─────────────────────────────────────────
   VARIATIONS SECTION (SE FOR DO MESMO PRODUTO)
───────────────────────────────────────── */
export const VariationsContainer = styled.div`
  background: #fdfbf7;
  border: 1px solid #e8decb;
  border-radius: 8px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;

  .toggleRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;

    .toggleText {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;

      strong {
        font-size: 0.92rem;
        color: #1a1715;
      }

      span {
        font-size: 0.8rem;
        color: #70675c;
      }
    }

    /* Switch iOS style */
    .switch {
      position: relative;
      display: inline-block;
      width: 48px;
      height: 26px;
      min-width: 48px;

      input {
        opacity: 0;
        width: 0;
        height: 0;
      }

      .slider {
        position: absolute;
        cursor: pointer;
        inset: 0;
        background-color: #d1c8bb;
        transition: 0.25s;
        border-radius: 26px;

        &::before {
          position: absolute;
          content: "";
          height: 20px;
          width: 20px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.25s;
          border-radius: 50%;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
      }

      input:checked + .slider {
        background-color: #8f1a20;
      }

      input:checked + .slider::before {
        transform: translateX(22px);
      }
    }
  }

  .varList {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .varItem {
    background: #ffffff;
    border: 1px solid #e5dbcd;
    border-radius: 6px;
    padding: 0.9rem;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;

    .varItemHeader {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;

      span {
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #7a5d2e;
      }

      .btnRemoveVar {
        background: transparent;
        border: none;
        color: #9e3d36;
        font-size: 0.8rem;
        cursor: pointer;
        padding: 0.2rem 0.4rem;
        border-radius: 3px;

        &:hover {
          background: #fdf2f2;
        }
      }
    }

    .varFields {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;

      ${customMedia.lessThan("mobile")`
        grid-template-columns: 1fr;
      `}
    }

    .varFieldFull {
      width: 100%;
    }
  }

  .btnAddVar {
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.55rem 1rem;
    background: #ffffff;
    border: 1px dashed #c4a46a;
    border-radius: 6px;
    color: #7a5d2e;
    font-size: 0.84rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: #fbf7ee;
      border-color: #7a5d2e;
    }
  }
`;

/* ─────────────────────────────────────────
   FEATURES LIST BUILDER
───────────────────────────────────────── */
export const FeaturesBuilder = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .featureItem {
    display: flex;
    align-items: center;
    gap: 0.5rem;

    input {
      flex: 1;
    }

    .btnRemoveFeat {
      background: transparent;
      border: 1px solid #ebdcd2;
      border-radius: 4px;
      color: #9e3d36;
      width: 34px;
      height: 34px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        background: #fdf2f2;
      }
    }
  }

  .btnAddFeat {
    align-self: flex-start;
    background: transparent;
    border: none;
    color: #8f1a20;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    padding: 0.25rem 0;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const MoldeAssistantBox = styled.div`
  border: 1px solid #e7ded4;
  border-radius: 10px;
  background: #faf7f4;
  margin-bottom: ${(p) => (p.$onPage ? "1.5rem" : "1.25rem")};
  overflow: hidden;

  .assistantHead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.65rem 1rem;
    background: #f3ece4;
    border-bottom: 1px solid #e7ded4;

    h3 {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 700;
      color: #1a1715;
    }

    span.hint {
      font-size: 0.75rem;
      color: #887d72;
    }
  }

  .assistantBody {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.85rem 1rem 1rem;
    max-height: ${(p) => (p.$onPage ? "min(520px, 55vh)" : "340px")};
  }

  .uploadRow {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;

    input[type="file"] {
      font-size: 0.8rem;
      max-width: 100%;
    }

    .fileTags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;

      span {
        font-size: 0.72rem;
        background: #fff;
        border: 1px solid #e0d5c8;
        padding: 0.2rem 0.45rem;
        border-radius: 4px;
        color: #5c5349;
      }
    }
  }

  .chatScroll {
    flex: 1;
    min-height: 140px;
    max-height: ${(p) => (p.$onPage ? "280px" : "200px")};
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.35rem 0.15rem;
  }

  .bubble {
    max-width: 92%;
    padding: 0.55rem 0.75rem;
    border-radius: 8px;
    font-size: 0.82rem;
    line-height: 1.45;
    white-space: pre-wrap;

    &.user {
      align-self: flex-end;
      background: #8f1a20;
      color: #fff;
    }

    &.assistant {
      align-self: flex-start;
      background: #fff;
      border: 1px solid #e7ded4;
      color: #1a1715;
    }
  }

  .draftCard {
    border: 1px dashed #c4a574;
    background: #fffdf8;
    border-radius: 8px;
    padding: 0.75rem;
    font-size: 0.8rem;

    h4 {
      margin: 0 0 0.5rem;
      font-size: 0.85rem;
    }

  .draftActions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.65rem;
    }
  }

  .chatInputRow {
    display: flex;
    gap: 0.5rem;

    textarea {
      flex: 1;
      min-height: 2.5rem;
      max-height: 5rem;
      resize: vertical;
      border: 1px solid #e0d5c8;
      border-radius: 6px;
      padding: 0.45rem 0.6rem;
      font-size: 0.82rem;
      font-family: inherit;
    }

    button.send {
      background: #8f1a20;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 0.45rem 0.85rem;
      font-weight: 700;
      font-size: 0.8rem;
      cursor: pointer;

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }

  .btnGhostSm {
    background: #fff;
    border: 1px solid #d8cfc4;
    border-radius: 6px;
    padding: 0.4rem 0.7rem;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;

    &.primary {
      background: #14532d;
      border-color: #14532d;
      color: #fff;
    }
  }

  .assistantError {
    font-size: 0.78rem;
    color: #9e3d36;
  }
`;

export const ToastBanner = styled.div`
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  background: #1a1715;
  color: #ffffff;
  padding: 0.85rem 1.35rem;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.9rem;
  font-weight: 500;
  z-index: 2100;
  animation: ${fadeIn} 0.25s ease-out;

  &.success {
    background: #14532d;
    border-left: 4px solid #4ade80;
  }

  &.error {
    background: #7f1d1d;
    border-left: 4px solid #f87171;
  }
`;
