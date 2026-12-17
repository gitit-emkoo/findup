import Reveal, { RevealItem } from "@/components/Reveal";
import { APPLY_URL, CTA_BROWSE, CTA_COMPANY } from "@/lib/site";

export default function WhySection() {
  return (
    <section className="section why" id="why" aria-labelledby="why-title">
      <div className="container">
        <Reveal>
          <RevealItem index={0}>
            <div className="why-intro">
              <div className="path-story">
                <h2 id="why-title">좋은 기업이 사라지는 이유는?</h2>
                <p>
                  서비스나 제품을 잘 만들고도 초기 성장에 필요한 자금을 확보하지 못해 많은
                  기업들은 시장을 떠납니다.
                  <br />
                  FINDUP은 유망한 초기 기업에는 생존과 성장의 기회를, 안목 있는 개인
                  투자자에게는 전문 기관보다 먼저 발견할 기회를 제공합니다.
                </p>
              </div>
              <div className="why-visual">
                <img src="/images/why.jpg" alt="" />
              </div>
            </div>
          </RevealItem>

          <div className="path-grid">
            <RevealItem index={1}>
              <article className="path-panel is-primary">
                <h3>스타트업</h3>
                <p>우리 팀을 먼저 알아볼 새로운 투자자를 만나세요.</p>
                <ul>
                  <li>개인 투자자에게 기업 소개</li>
                  <li>제품·성과 등 성장 기록으로 관심 투자자 선택</li>
                  <li>미팅을 통한 투자 유치</li>
                </ul>
                <div className="path-cta">
                  <a
                    className="btn btn-primary"
                    href={APPLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {CTA_COMPANY}
                  </a>
                </div>
              </article>
            </RevealItem>

            <RevealItem index={2}>
              <article className="path-panel" id="browse">
                <h3>개인 투자자</h3>
                <p>미래의 유니콘을, 가장 먼저 발견하세요.</p>
                <ul>
                  <li>관심 기업 선택</li>
                  <li>성장 기록 무료 구독</li>
                  <li>투자 미팅 요청</li>
                </ul>
                <div className="path-cta">
                  <a className="btn btn-line" href="#browse">
                    {CTA_BROWSE}
                  </a>
                </div>
              </article>
            </RevealItem>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
