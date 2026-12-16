import Logo from "@/components/Logo";
import { APPLY_URL, CTA_REGISTER } from "@/lib/site";

export default function HeroSection() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-media" aria-hidden="true">
        <img src="/images/hero.jpg" alt="" />
      </div>
      <div className="hero-content">
        <div className="hero-brand">
          <Logo tone="dark" size="lg" withTagline />
        </div>
        <h1 id="hero-title" className="hero-title">
          VC보다 먼저 알아봐 줄 개인 투자자를 만나세요.
        </h1>
        <p className="hero-lead">
          좋은 서비스를 만들었다면, 더 많은 투자 기회를 만들어야 합니다.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href={APPLY_URL} target="_blank" rel="noopener noreferrer">
            {CTA_REGISTER}
          </a>
        </div>
        <p className="hero-note">50개 선별 무료 등록 (선착순)</p>
      </div>
    </section>
  );
}
