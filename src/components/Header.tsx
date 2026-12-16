"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import { CTA_BROWSE } from "@/lib/site";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="site-header-inner">
        <a className="logo-link" href="#top" aria-label="FIND.UP 홈">
          <Logo tone="light" size="sm" />
        </a>
        <nav className="nav-links" aria-label="주요 메뉴">
          <a href="#browse">{CTA_BROWSE}</a>
          <a className="nav-strong" href="#login">
            로그인
          </a>
        </nav>
      </div>
    </header>
  );
}
