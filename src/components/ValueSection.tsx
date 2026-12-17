import Reveal, { RevealItem } from "@/components/Reveal";
import ValueTry from "@/components/ValueTry";

export default function ValueSection() {
  return (
    <section className="section value" id="value" aria-labelledby="value-title">
      <div className="container">
        <Reveal>
          <RevealItem index={0}>
            <div className="section-head centered">
              <h2 id="value-title" className="section-title">
                우리 회사의 현재 가치는 어느 정도일까?
              </h2>
              <p className="section-lead">
                FIND.UP에 등록한 기업은 일반적 근거에 의한 기업가치를 추산해 볼 수 있습니다.
              </p>
            </div>
          </RevealItem>

          <RevealItem index={1}>
            <ValueTry />
          </RevealItem>

          <RevealItem index={2}>
            <p className="value-note">
              기업만 볼 수 있고, 개인 투자자와 기업 페이지·채팅·IR에는 쓰이지 않습니다.
            </p>
          </RevealItem>
        </Reveal>
      </div>
    </section>
  );
}
