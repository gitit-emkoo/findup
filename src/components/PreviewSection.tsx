import Reveal, { RevealItem } from "@/components/Reveal";
import { APPLY_URL, CTA_COMPANY } from "@/lib/site";

export default function PreviewSection() {
  return (
    <section className="section preview" id="preview" aria-labelledby="preview-title">
      <div className="container">
        <Reveal>
          <RevealItem index={0}>
            <div className="section-head centered">
              <h2 id="preview-title" className="section-title">
                기업과 서비스가 FIND.UP에 공개되고
                <br />
                개인 투자자의 성장 구독 &amp; 투자 미팅으로 이어집니다.
              </h2>
            </div>
          </RevealItem>

          <RevealItem index={1}>
            <figure className="preview-frame">
              <img
                src="/images/startup-directory.png"
                alt="FIND.UP 스타트업 목록 화면 미리보기"
              />
            </figure>
          </RevealItem>

          <RevealItem index={2}>
            <div className="preview-cta">
              <a
                className="btn btn-primary"
                href={APPLY_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                {CTA_COMPANY}
              </a>
            </div>
          </RevealItem>
        </Reveal>
      </div>
    </section>
  );
}
