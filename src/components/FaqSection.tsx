import Reveal, { RevealItem } from "@/components/Reveal";

const faqs = [
  {
    q: "기업 등록 비용이 있나요?",
    a: "등록 비용은 없습니다. 다만 심사를 기준으로 하기 때문에 신청한 모든 기업이 등록될 수는 없습니다.",
  },
  {
    q: "등록하면 투자자를 만날 수 있나요?",
    a: "FINDUP은 초기 스타트업과 개인 투자자(투자업계 종사자 포함)를 연결합니다. 등록한 기업은 더 다양한 투자 기회를 만날 수 있습니다. 다만 투자를 보장하지는 않습니다.",
  },
  {
    q: "개인 투자자만 가입할 수 있나요?",
    a: "파인드업에는 개인 전문 투자자와 일반 투자자가 모두 개인 자격으로 참여하고 있습니다. VC 등 투자기관의 법인 자격은 지원하지 않습니다.",
  },
  {
    q: "기업은 어떤 정보를 공개하나요?",
    a: "기업 소개, 서비스 정보, 제품과 사업의 성장 소식 등 기업이 공개하기로 선택한 정보를 등록할 수 있습니다.",
  },
];

export default function FaqSection() {
  return (
    <section className="section" id="faq" aria-labelledby="faq-title">
      <div className="container">
        <Reveal>
          <RevealItem index={0}>
            <div className="section-head centered">
              <h2 id="faq-title" className="section-title">
                자주 묻는 질문
              </h2>
            </div>
          </RevealItem>

          <div className="faq-list">
            {faqs.map((item, index) => (
              <RevealItem index={index + 1} key={item.q}>
                <details className="faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              </RevealItem>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
