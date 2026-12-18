import Reveal, { RevealItem } from "@/components/Reveal";

const programs = [
  {
    title: "오피스아워",
    image: "/images/program-office-1on1.jpg",
    body: "먼저 성장한 창업가와 직접 소통하며 사업 운영과 성장 전략에 대한 인사이트를 얻습니다.",
  },
  {
    title: "IR피드백",
    image: "/images/program-ir.jpg",
    body: "투자 전문가에게 IR 자료와 기업 소개를 검토받고, 투자 유치를 위한 개선 방향을 확인합니다.",
  },
  {
    title: "스타트업 Meetup",
    image: "/images/program-meetup.jpg",
    body: "초기 스타트업, 개인 투자자, 투자사가 한자리에 모여 네트워크를 확장하고 새로운 기회를 만납니다.",
  },
];

export default function ProgramsSection() {
  return (
    <section className="section programs" id="programs" aria-labelledby="programs-title">
      <div className="container">
        <Reveal>
          <RevealItem index={0}>
            <div className="section-head">
              <h2 id="programs-title" className="section-title">
                성공을 위한 그 다음도 준비되고 있습니다.
              </h2>
              <p className="section-lead">
                VC 투자 심사역, 성공한 선배 창업자들과 교류할 수 있는 기회를 넓혀 드리려고
                합니다.
              </p>
            </div>
          </RevealItem>

          <div className="program-grid">
            {programs.map((item, index) => (
              <RevealItem index={index + 1} key={item.title}>
                <article className="program-item">
                  <div className="program-media">
                    <img src={item.image} alt="" />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              </RevealItem>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
