"use client";

import { usePageScrollProgress } from "@/hooks/usePageScrollProgress";

/** 페이지 전체 스크롤 진행도 — 상단 얇은 바 */
export default function ScrollProgress() {
  const progress = usePageScrollProgress();

  return (
    <div className="page-scroll-progress" aria-hidden="true">
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
