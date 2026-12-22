"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { APPLY_URL, CTA_REGISTER } from "@/lib/site";

export default function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const [fade, setFade] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      // 히어로가 화면에 붙어 있을 때는 선명하게, 위로 스크롤될 때만 옅어짐
      const leave = rect.top >= 0 ? 0 : Math.min(1, -rect.top / Math.max(1, rect.height * 0.55));
      setFade(leave);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title" ref={ref}>
      <div
        className="hero-content"
        style={{
          opacity: 1 - fade * 0.9,
          transform: `translate3d(0, ${fade * -28}px, 0)`,
        }}
      >
        <div className="hero-brand">
          <Logo tone="dark" size="lg" withTagline />
        </div>

        <h1 id="hero-title" className="hero-title">
          VC보다 먼저 알아봐 줄
          <br />
          <span className="hero-title-accent">개인 투자자</span>를 만나세요
        </h1>

        <p className="hero-lead">
          좋은 서비스를 만들었다면,{" "}
          <br className="hero-lead-break" />
          최대한 많은 투자 기회를 얻는것이
          <br />
          성공의 Key 입니다.
        </p>

        <div className="hero-actions">
          <a className="btn btn-primary btn-hero" href={APPLY_URL} target="_blank" rel="noopener noreferrer">
            {CTA_REGISTER}
          </a>
          <a className="btn btn-ghost btn-hero" href="#how">
            어떻게 연결되나요?
          </a>
        </div>

        <p className="hero-note">50개 기업 무료 등록 (선착순)</p>
      </div>
    </section>
  );
}
