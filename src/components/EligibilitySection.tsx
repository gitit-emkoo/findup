import Reveal, { RevealItem } from "@/components/Reveal";

const yes = [
  "법인 사업자",
  "실제 운영 중인 웹서비스 또는 앱",
  "실제 판매 및 운영 중인 제품",
  "기업 및 서비스 확인 절차에 동의하는 기업",
];

const no = [
  "개인 사업자",
  "아이디어만 보유한 기업",
  "아직 개발 중인 서비스",
  "출시 준비 또는 베타 단계의 서비스",
  "성장 확인이 불가능한 서비스",
];

export default function EligibilitySection() {
  return (
    <section className="section" id="eligibility" aria-labelledby="eligibility-title">
      <div className="container">
        <Reveal>
          <RevealItem index={0}>
            <div className="section-head centered">
              <h2 id="eligibility-title" className="section-title">
                운영 중인 서비스나 제품이 있다면<br />기회는 열려 있습니다.
              </h2>
              <p className="section-lead">
                FINDUP은 실제 고객이 이용할 수 있는 서비스나 제품이 출시된 초기 스타트업을
                대상으로 합니다.
              </p>
            </div>
          </RevealItem>

          <div className="eligibility-grid">
            <RevealItem index={1}>
              <div className="elig-col is-yes">
                <h3>신청 대상</h3>
                <ul>
                  {yes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </RevealItem>
            <RevealItem index={2}>
              <div className="elig-col is-no">
                <h3>신청 불가</h3>
                <ul>
                  {no.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </RevealItem>
          </div>

          <RevealItem index={3}>
            <p className="elig-foot">기업 등록 신청 후 운영사의 확인을 거쳐 공개됩니다.</p>
          </RevealItem>
        </Reveal>
      </div>
    </section>
  );
}
