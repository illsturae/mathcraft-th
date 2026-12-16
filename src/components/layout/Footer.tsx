import { Link } from 'react-router-dom';
import { ROUTES } from '../../app/routes';

/** Editorial site footer with IPST 2560 / TCAS A-Level notice and local-first privacy note. */
export function Footer() {
  return (
    <footer className="app-footer">
      <div className="app-footer__inner">
        <p className="app-footer__meta">
          <strong>MathCraft TH</strong> · คณิตศาสตร์ ม.ปลาย &amp; TCAS A-Level คณิตศาสตร์ประยุกต์ 1
          (รหัส 61) และ 2 (รหัส 62) ตามหลักสูตร สสวท. 2560 · บันทึกความก้าวหน้าไว้ในเบราว์เซอร์ของคุณเท่านั้น
        </p>

        <nav className="app-footer__links" aria-label="ลิงก์ท้ายหน้า">
          <Link to={ROUTES.DIAGNOSTIC} className="app-footer__link">
            วัดระดับ 3 นาที
          </Link>
          <Link to={ROUTES.PRICING} className="app-footer__link">
            ราคา Pro Pass
          </Link>
          <Link to={ROUTES.NOTES} className="app-footer__link">
            สรุปเนื้อหา
          </Link>
          <Link to={ROUTES.LABS} className="app-footer__link">
            ห้องทดลองโต้ตอบ
          </Link>
          <Link to={ROUTES.FORMULAS} className="app-footer__link">
            คลังสูตร
          </Link>
          <Link to={ROUTES.PRACTICE} className="app-footer__link">
            คลังโจทย์
          </Link>
          <Link to={ROUTES.MOCK} className="app-footer__link">
            จำลองสอบ
          </Link>
          <Link to={ROUTES.PROGRESS} className="app-footer__link">
            ความก้าวหน้า
          </Link>
        </nav>
      </div>
    </footer>
  );
}
