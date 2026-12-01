import styled from "styled-components";
import { generateMedia } from "styled-media-query";

const customMedia = generateMedia({
  tablet: "768px",
  mobile: "576px",
});

export const Page = styled.div`
  min-height: 82vh;
  background: #faf8f5;
  color: #1a1715;
  padding: 2.5rem 1.25rem 4rem;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "DM Sans", sans-serif;
`;

export const Container = styled.div`
  max-width: 1080px;
  margin: 0 auto;
`;

export const AuthCard = styled.div`
  max-width: 480px;
  margin: 2rem auto;
  background: #ffffff;
  border: 1px solid #e7dfd4;
  border-radius: 14px;
  padding: 2.25rem 2rem;
  box-shadow: 0 16px 40px rgba(26, 23, 21, 0.06);

  ${customMedia.lessThan("mobile")`
    padding: 1.75rem 1.25rem;
    margin: 1rem auto;
  `}

  .header {
    text-align: center;
    margin-bottom: 1.75rem;

    .eyebrow {
      display: inline-block;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #7a5d2e;
      background: #f6efe4;
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      margin-bottom: 0.75rem;
    }

    h1 {
      margin: 0 0 0.5rem;
      font-family: Georgia, "Cormorant Garamond", serif;
      font-size: 1.9rem;
      color: #1a1715;
      font-weight: 600;
    }

    p {
      margin: 0;
      font-size: 0.92rem;
      color: #6b6155;
      line-height: 1.5;
    }
  }
`;

export const TabsRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  background: #f4efe8;
  padding: 0.35rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;

  button {
    border: none;
    background: transparent;
    padding: 0.65rem 0.75rem;
    border-radius: 6px;
    font-size: 0.85rem;
    font-weight: 700;
    color: #6b6155;
    cursor: pointer;
    transition: all 0.2s ease;

    &.active {
      background: #ffffff;
      color: #8f1a20;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    }
  }
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;

    label {
      font-size: 0.82rem;
      font-weight: 700;
      color: #4a4035;
    }

    input {
      width: 100%;
      padding: 0.82rem 1rem;
      border: 1px solid #d9cfc2;
      border-radius: 8px;
      font-size: 0.95rem;
      background: #faf8f5;
      outline: none;
      transition: all 0.2s ease;

      &:focus {
        border-color: #8f1a20;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(143, 26, 32, 0.1);
      }
    }

    .codeInput {
      text-align: center;
      font-size: 1.45rem;
      font-weight: 800;
      letter-spacing: 0.35em;
    }
  }

  .submitBtn {
    width: 100%;
    padding: 0.9rem 1.25rem;
    background: #8f1a20;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    font-size: 0.95rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: #6f1318;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .secondaryBtn {
    width: 100%;
    padding: 0.7rem 1rem;
    background: transparent;
    color: #7a5d2e;
    border: 1px solid #e0d3bf;
    border-radius: 8px;
    font-size: 0.86rem;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      background: #faf6ef;
    }
  }
`;

export const AlertBox = styled.div`
  padding: 0.8rem 1rem;
  border-radius: 8px;
  font-size: 0.86rem;
  line-height: 1.45;
  margin-bottom: 1rem;

  &.error {
    background: #fdf2f2;
    border: 1px solid #f8b4b4;
    color: #9b1c1c;
  }

  &.success {
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    color: #166534;
  }

  &.info {
    background: #fdfbf7;
    border: 1px solid #e6d6bc;
    color: #5c4928;
  }
`;

export const PortalHeader = styled.div`
  background: #ffffff;
  border: 1px solid #e7dfd4;
  border-radius: 14px;
  padding: 1.75rem 2rem;
  margin-bottom: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  flex-wrap: wrap;
  box-shadow: 0 8px 24px rgba(26, 23, 21, 0.04);

  .welcome {
    .eyebrow {
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #7a5d2e;
    }

    h1 {
      margin: 0.25rem 0 0.25rem;
      font-family: Georgia, "Cormorant Garamond", serif;
      font-size: 1.85rem;
      color: #1a1715;
    }

    p {
      margin: 0;
      font-size: 0.9rem;
      color: #6b6155;
    }
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;

    a.shopBtn {
      padding: 0.65rem 1.15rem;
      background: #8f1a20;
      color: #ffffff;
      border-radius: 8px;
      text-decoration: none;
      font-size: 0.88rem;
      font-weight: 700;
      transition: background 0.2s;

      &:hover {
        background: #6f1318;
      }
    }

    button.logoutBtn {
      padding: 0.65rem 1.05rem;
      background: #faf8f5;
      color: #554d44;
      border: 1px solid #dcd3c7;
      border-radius: 8px;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;

      &:hover {
        background: #f0e9df;
      }
    }
  }
`;

export const PortalTabs = styled.div`
  display: flex;
  gap: 0.6rem;
  margin-bottom: 1.75rem;
  flex-wrap: wrap;

  button {
    padding: 0.7rem 1.2rem;
    border-radius: 999px;
    border: 1px solid #dfd6c9;
    background: #ffffff;
    color: #554d44;
    font-size: 0.88rem;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s ease;

    &.active {
      background: #8f1a20;
      border-color: #8f1a20;
      color: #ffffff;
    }

    &:hover:not(.active) {
      border-color: #8f1a20;
      color: #8f1a20;
    }
  }
`;

export const LibraryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 1.35rem;
`;

export const LibraryCard = styled.div`
  background: #ffffff;
  border: 1px solid #e7dfd4;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 6px 20px rgba(26, 23, 21, 0.04);

  .topRow {
    display: flex;
    gap: 1rem;
    padding: 1.2rem;
    border-bottom: 1px solid #f2ece3;

    .thumb {
      width: 78px;
      height: 78px;
      border-radius: 8px;
      overflow: hidden;
      background: #f4efe9;
      flex-shrink: 0;
      position: relative;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .meta {
      flex: 1;
      min-width: 0;

      h3 {
        margin: 0 0 0.3rem;
        font-size: 1.02rem;
        font-weight: 700;
        color: #1a1715;
        line-height: 1.3;
      }

      .varBadge {
        display: inline-block;
        background: #fdf6ec;
        border: 1px solid #e7d4b4;
        color: #7a5d2e;
        font-size: 0.78rem;
        font-weight: 700;
        padding: 0.2rem 0.55rem;
        border-radius: 4px;
        margin-bottom: 0.35rem;
      }

      .dateInfo {
        font-size: 0.76rem;
        color: #857a6e;
      }
    }
  }

  .filesBox {
    padding: 1rem 1.2rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    background: #fdfcf9;
    flex: 1;

    .filesHeading {
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #7a7065;
      margin-bottom: 0.15rem;
    }

    a.downloadBtn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0.7rem 0.95rem;
      background: #8f1a20;
      color: #ffffff;
      border-radius: 7px;
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 700;
      transition: all 0.2s ease;

      &:hover {
        background: #6f1318;
        transform: translateY(-1px);
      }

      &.secondary {
        background: #ffffff;
        color: #7a5d2e;
        border: 1px solid #d7c3a0;

        &:hover {
          background: #faf5ec;
        }
      }
    }
  }
`;

export const EmptyBox = styled.div`
  background: #ffffff;
  border: 1px dashed #d8ccb9;
  border-radius: 12px;
  padding: 3rem 1.5rem;
  text-align: center;

  h3 {
    margin: 0 0 0.5rem;
    font-family: Georgia, serif;
    font-size: 1.4rem;
    color: #1a1715;
  }

  p {
    margin: 0 0 1.25rem;
    font-size: 0.92rem;
    color: #6b6155;
  }

  a {
    display: inline-block;
    padding: 0.8rem 1.5rem;
    background: #8f1a20;
    color: #ffffff;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 700;
    font-size: 0.9rem;
  }
`;

export const OrdersList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const OrderCard = styled.div`
  background: #ffffff;
  border: 1px solid #e7dfd4;
  border-radius: 12px;
  padding: 1.25rem 1.5rem;

  .orderTop {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid #f0e9df;
    margin-bottom: 0.85rem;

    .orderId {
      font-weight: 700;
      font-size: 0.92rem;
      color: #1a1715;
    }

    .orderDate {
      font-size: 0.82rem;
      color: #7a7065;
    }

    .orderStatus {
      background: #f0fdf4;
      color: #166534;
      border: 1px solid #bbf7d0;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      font-size: 0.76rem;
      font-weight: 700;
    }
  }

  .orderItems {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    font-size: 0.9rem;
    color: #4a4035;
  }
`;

export const SettingsCard = styled.div`
  max-width: 560px;
  background: #ffffff;
  border: 1px solid #e7dfd4;
  border-radius: 12px;
  padding: 1.75rem;

  h2 {
    margin: 0 0 0.4rem;
    font-family: Georgia, serif;
    font-size: 1.35rem;
  }

  p.desc {
    margin: 0 0 1.4rem;
    font-size: 0.88rem;
    color: #6b6155;
    line-height: 1.5;
  }
`;
