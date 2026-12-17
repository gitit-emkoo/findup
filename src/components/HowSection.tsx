"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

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
  activeIndex,
}: {
  label: string;
  steps: string[];
  accent: "startup" | "individual";
  activeIndex: number;
}) {
  return (
    <div className={`how-journey how-journey-${accent}`}>
      <p className="how-journey-label">{label}</p>
      <ol className="how-journey-list">
        {steps.map((step, index) => {
          const state =
            index < activeIndex ? "is-done" : index === activeIndex ? "is-active" : "is-pending";
          return (
            <li className={`how-journey-step ${state}`} key={step}>
              <span className="how-journey-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p>{step}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function HowSection() {
  const trackRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const view = window.innerHeight;
      const total = rect.height - view;
      if (total <= 0) {
        setProgress(rect.bottom > 0 && rect.top < view ? 1 : 0);
        return;
      }
      const raw = (view * 0.22 - rect.top) / total;
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const stepCount = startupSteps.length;
  const activeIndex = Math.min(stepCount - 1, Math.floor(progress * stepCount));
  const matched = progress >= 0.92;

  return (
    <section
      className="section how"
      id="how"
      aria-labelledby="how-title"
      ref={trackRef}
      style={{ "--how-progress": progress.toFixed(3) } as CSSProperties}
    >
      <div className="how-sticky">
        <div className="container">
          <div className="section-head centered">
            <h2 id="how-title" className="section-title">
              발견에서 투자까지
            </h2>
            <p className="section-lead">
              스타트업과 개인 투자자가 각자의 여정으로 만나, 투자 기회로 이어집니다.
            </p>
          </div>

          <div className="how-progress" aria-hidden="true">
            <span className="how-progress-bar" />
          </div>

          <div className="how-split">
            <JourneyColumn
              label="FOR STARTUPS"
              steps={startupSteps}
              accent="startup"
              activeIndex={activeIndex}
            />

            <div className={`how-split-rail${matched ? " is-matched" : ""}`} aria-hidden="true">
              <span className="how-split-dot" />
              <span className="how-split-line" />
              <span className="how-split-meet">MATCH</span>
              <span className="how-split-line" />
              <span className="how-split-dot" />
            </div>

            <JourneyColumn
              label="FOR INDIVIDUALS"
              steps={individualSteps}
              accent="individual"
              activeIndex={activeIndex}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
