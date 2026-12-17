"use client";

import type { CSSProperties } from "react";
import { usePageScrollProgress } from "@/hooks/usePageScrollProgress";

/** 스크롤에 따라 드리프트하는 부드러운 브랜드 글로우만 유지 */
export default function ScrollAtmosphere() {
  const progress = usePageScrollProgress();
  const drift = progress * 48;
  const driftAlt = progress * -28;
  const mid = Math.sin(progress * Math.PI) * 0.35 + 0.45;

  return (
    <div
      className="scroll-atmosphere"
      aria-hidden="true"
      style={
        {
          "--sa-drift": `${drift}px`,
          "--sa-drift-alt": `${driftAlt}px`,
          "--sa-mid": mid,
        } as CSSProperties
      }
    >
      <div className="sa-wash sa-wash-left" />
      <div className="sa-wash sa-wash-right" />
      <div className="sa-wash sa-wash-center" />
    </div>
  );
}
