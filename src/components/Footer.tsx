import Logo from "@/components/Logo";
import { COMPANY_ADDRESS, COMPANY_EMAIL, COMPANY_NAME, SITE_NAME } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Logo tone="dark" size="sm" />
        </div>

        <dl className="site-footer-meta">
          <div className="site-footer-row">
            <dt>회사명</dt>
            <dd>{COMPANY_NAME}</dd>
          </div>
          <div className="site-footer-row">
            <dt>주소</dt>
            <dd>{COMPANY_ADDRESS}</dd>
          </div>
          <div className="site-footer-row">
            <dt>이메일</dt>
            <dd>
              <a href={`mailto:${COMPANY_EMAIL}`}>{COMPANY_EMAIL}</a>
            </dd>
          </div>
        </dl>

        <p className="site-footer-copy">
          © {year} {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
