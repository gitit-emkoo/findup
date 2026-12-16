"use client";

import { useState } from "react";
import Reveal from "@/components/Reveal";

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

export default function HowSection() {
  const [tab, setTab] = useState<"startup" | "individual">("startup");
  const steps = tab === "startup" ? startupSteps : individualSteps;

  return (
    <section className="section how" id="how" aria-labelledby="how-title">
      <div className="container">
        <Reveal>
          <div className="section-head centered">
            <span className="kicker">HOW IT WORKS</span>
            <h2 id="how-title" className="section-title">
              서로에서 파트너가 되기까지
            </h2>
          </div>

          <div className="how-tabs" role="tablist" aria-label="이용 방법">
            <button
              type="button"
              role="tab"
              className={`how-tab${tab === "startup" ? " is-active" : ""}`}
              aria-selected={tab === "startup"}
              onClick={() => setTab("startup")}
            >
              FOR STARTUPS
            </button>
            <button
              type="button"
              role="tab"
              className={`how-tab${tab === "individual" ? " is-active" : ""}`}
              aria-selected={tab === "individual"}
              onClick={() => setTab("individual")}
            >
              FOR INDIVIDUALS
            </button>
          </div>

          <div className="how-steps" role="tabpanel">
            {steps.map((step, index) => (
              <div className="how-step" key={step}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
