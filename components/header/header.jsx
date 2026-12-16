import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";

import * as S from "./style";
import { useCart } from "../../context/CartContext";

const NAV_LINKS = [
  { href: "/", label: "Início" },
  { href: "/aprenda-a-costurar", label: "Aprenda a Costurar" },
  { href: "/pecas-de-alfaiataria", label: "Peças de Alfaiataria" },
  { href: "/modulo-blazer", label: "Módulo Blazer" },
  { href: "/moldes", label: "Moldes" },
  { href: "/minha-conta", label: "Minha Conta" },
  { href: "/maratona", label: "Maratona" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const { count, openCart } = useCart();

  // Fecha o menu móvel ao iniciar navegação
  useEffect(() => {
    const handleRouteChange = () => setMenuOpen(false);
    router.events.on("routeChangeStart", handleRouteChange);
    return () => {
      router.events.off("routeChangeStart", handleRouteChange);
    };
  }, [router]);

  // Trava o scroll da página enquanto o menu mobile estiver aberto
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Fecha o menu com tecla ESC
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    if (menuOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <S.HeaderWrapper>
      <S.Header>
        <Link href="/" prefetch={false} className="logoLink" onClick={() => setMenuOpen(false)}>
          <Image
            src="/images/logo.png"
            alt="Logo Grazyela Couto — Modelagem e Costura"
            width={180}
            height={70}
            priority
          />
        </Link>

        {/* Links de navegação desktop */}
        <div className="containerLinks">
          {NAV_LINKS.map((item) => {
            const isActive = router.asPath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={isActive ? "active" : ""}
              >
                {item.label}
              </Link>
            );
          })}
          {count > 0 && (
            <button
              type="button"
              onClick={openCart}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.42rem 0.85rem",
                background: "#8f1a20",
                color: "#ffffff",
                border: "none",
                borderRadius: "999px",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
              aria-label={`Abrir carrinho com ${count} item(ns)`}
            >
              🛒 Carrinho ({count})
            </button>
          )}
        </div>

        {/* Botão Hambúrguer mobile */}
        <S.MenuToggle
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          $open={menuOpen}
        >
          <span />
          <span />
          <span />
        </S.MenuToggle>
      </S.Header>

      {/* Backdrop para fechar ao tocar fora */}
      <S.Backdrop
        $open={menuOpen}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Gaveta do menu mobile */}
      <S.MobileDrawer $open={menuOpen}>
        <S.MobileNav>
          {NAV_LINKS.map((item) => {
            const isActive = router.asPath === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={`mobileLink ${isActive ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
                <span className="arrow">›</span>
              </Link>
            );
          })}
          {count > 0 && (
            <button
              type="button"
              className="mobileLink"
              onClick={() => {
                setMenuOpen(false);
                openCart();
              }}
              style={{
                width: "100%",
                background: "#8f1a20",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                marginTop: "0.75rem",
                cursor: "pointer",
              }}
            >
              <span>🛒 Carrinho ({count})</span>
              <span className="arrow">›</span>
            </button>
          )}
        </S.MobileNav>
        <S.MobileFooter>
          <span>Grazyela Couto</span>
          <small>Cursos Online & Ateliê de Moda</small>
        </S.MobileFooter>
      </S.MobileDrawer>
    </S.HeaderWrapper>
  );
}

export default Header;
