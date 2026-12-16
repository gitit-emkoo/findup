type LogoProps = {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  withTagline?: boolean;
};

const sizes = {
  sm: { mark: 28, word: 20, gap: 8 },
  md: { mark: 36, word: 26, gap: 10 },
  lg: { mark: 56, word: 44, gap: 14 },
};

export default function Logo({ tone = "light", size = "sm", withTagline = false }: LogoProps) {
  const s = sizes[size];
  const navy = tone === "dark" ? "#F4F6FB" : "#1E2B58";
  const orange = "#FF6D24";
  const tag = tone === "dark" ? "rgba(196, 206, 230, 0.72)" : "#4A5E8A";

  return (
    <span className={`brand-lockup brand-lockup-${size}`} style={{ gap: s.gap }}>
      <svg
        className="brand-mark"
        width={s.mark}
        height={s.mark}
        viewBox="0 0 64 64"
        aria-hidden="true"
      >
        <rect x="27" y="2" width="10" height="22" rx="5" fill={orange} />
        <rect x="27" y="40" width="10" height="22" rx="5" fill="#1E2B58" />
        <rect
          x="40"
          y="10"
          width="10"
          height="22"
          rx="5"
          fill="#1E2B58"
          transform="rotate(55 45 21)"
        />
        <rect
          x="40"
          y="32"
          width="10"
          height="22"
          rx="5"
          fill={orange}
          transform="rotate(125 45 43)"
        />
        <path
          d="M8 20c0-3 2.2-5.5 5-5.5 1.4 0 2.7.5 3.7 1.5L30 30.2c.7.7.7 1.9 0 2.6L16.7 46c-1 1-2.3 1.5-3.7 1.5-2.8 0-5-2.5-5-5.5V20z"
          fill="#1E2B58"
        />
        <path
          d="M13 18.5c1.1 0 2.1.4 2.9 1.2L30 33.7 15.9 47.3c-.8.8-1.8 1.2-2.9 1.2-2.2 0-4-2-4-4.5V23c0-2.5 1.8-4.5 4-4.5z"
          fill="#152247"
          opacity="0.55"
        />
      </svg>
      <span className="brand-text">
        <span className="brand-word" style={{ color: navy, fontSize: s.word }}>
          FIND<span style={{ color: orange }}>.</span>UP
        </span>
        {withTagline ? (
          <span className="brand-tag" style={{ color: tag }}>
            STARTUP &amp; INVESTOR MATCHING PLATFORM
          </span>
        ) : null}
      </span>
    </span>
  );
}
