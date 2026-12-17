import Reveal, { RevealItem } from "@/components/Reveal";

const startupSteps = [
  "기업 등록 신청",
  "기업 및 실제 운영 서비스 확인",
  "기업 및 사업 소개",
  "성장 소식과 성과 업데이트",
  "관심 있는 투자자와 연결",
];

const individualSteps = [
  "개인 회원 가입",
  "스타트업 탐색",
  "관심 기업 선택",
  "관심 기업 성장 과정 알림",
  "투자 미팅 제안",
];

function JourneyColumn({
  label,
  steps,
  accent,
}: {
  label: string;
  steps: string[];
  accent: "startup" | "individual";
}) {
  return (
    <div className={`how-journey how-journey-${accent}`}>
      <p className="how-journey-label">{label}</p>
      <ol className="how-journey-list">
        {steps.map((step, index) => (
          <li className="how-journey-step is-done" key={step}>
            <span className="how-journey-index" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <p>{step}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function HowSection() {
  return (
    <section className="section how" id="how" aria-labelledby="how-title">
      <div className="container">
        <Reveal>
          <RevealItem index={0}>
            <div className="section-head centered">
              <h2 id="how-title" className="section-title">
                발견에서 투자까지
              </h2>
              <p className="section-lead">
                스타트업과 개인 투자자가 각자의 여정으로 만나, 투자 기회로 이어집니다.
              </p>
            </div>
          </RevealItem>

          <div className="how-split">
            <RevealItem index={1}>
              <JourneyColumn label="FOR STARTUPS" steps={startupSteps} accent="startup" />
            </RevealItem>

            <div className="how-split-rail is-matched" aria-hidden="true">
              <span className="how-split-dot" />
              <span className="how-split-line" />
              <span className="how-split-meet">MATCH</span>
              <span className="how-split-line" />
              <span className="how-split-dot" />
            </div>

            <RevealItem index={2}>
              <JourneyColumn label="FOR INDIVIDUALS" steps={individualSteps} accent="individual" />
            </RevealItem>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
