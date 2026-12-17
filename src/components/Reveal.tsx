"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** rise | fade | left | scale */
  variant?: "rise" | "fade" | "left" | "scale";
  delay?: number;
};

export default function Reveal({
  children,
  className = "",
  variant = "rise",
  delay = 0,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      node.classList.add("is-in");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("is-in");
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal reveal-${variant} ${className}`.trim()}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

type RevealItemProps = {
  children: ReactNode;
  className?: string;
  index?: number;
};

/** 부모 Reveal이 is-in 될 때 순차 등장 */
export function RevealItem({ children, className = "", index = 0 }: RevealItemProps) {
  return (
    <div
      className={`reveal-item ${className}`.trim()}
      style={{ "--reveal-i": index } as CSSProperties}
      data-reveal
    >
      {children}
    </div>
  );
}
