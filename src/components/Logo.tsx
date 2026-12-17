type LogoProps = {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  withTagline?: boolean;
};

const heights = {
  sm: 28,
  md: 36,
  lg: 132,
} as const;

function logoSrc(tone: "light" | "dark", withTagline: boolean) {
  if (withTagline) {
    return tone === "dark" ? "/images/logo-full-light.png" : "/images/logo-full.png";
  }
  return tone === "dark" ? "/images/logo-header-light.png" : "/images/logo-header.png";
}

export default function Logo({ tone = "light", size = "sm", withTagline = false }: LogoProps) {
  const height = withTagline ? (size === "lg" ? 156 : 72) : heights[size];

  return (
    <span className={`brand-lockup brand-lockup-${size}${withTagline ? " has-tagline" : ""}`}>
      <img
        className="brand-logo"
        src={logoSrc(tone, withTagline)}
        alt="FIND.UP"
        height={height}
        style={{ height, width: "auto" }}
      />
    </span>
  );
}
