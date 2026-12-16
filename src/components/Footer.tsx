import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Logo tone="dark" size="sm" withTagline />
        <span>Find opportunities. Grow together.</span>
      </div>
    </footer>
  );
}
