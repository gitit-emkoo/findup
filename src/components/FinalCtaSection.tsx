import Reveal, { RevealItem } from "@/components/Reveal";
import { APPLY_URL, CTA_REGISTER_SHORT } from "@/lib/site";

export default function FinalCtaSection() {
  return (
    <section className="final-cta" id="apply" aria-labelledby="final-title">
      <div className="container">
        <Reveal variant="scale">
          <RevealItem index={0}>
            <h2 id="final-title" className="section-title">
              좋은 기업과 안목 있는 투자자가 성공을 만들어갑니다.
            </h2>
            <p className="section-lead">
              유망한 기업은 생존에 필요한 자금과 성장 기회를 얻고, 개인 투자자는 미래의
              유니콘을 가장 먼저 투자할 기회를 얻습니다.
            </p>
            <p className="hero-note">선착순 50개 기업 무료 등록</p>
            <div className="final-actions">
              <a
                className="btn btn-primary"
                href={APPLY_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                {CTA_REGISTER_SHORT}
              </a>
            </div>
            <p className="final-disclaimer">
              FINDUP은 기업과 개인투자자의 연결을 지원하는 플랫폼이며, 투자 권유·중개 또는
              투자 성사를 보장하지 않습니다.
            </p>
          </RevealItem>
        </Reveal>
      </div>
    </section>
  );
}
