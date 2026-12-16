import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Crown } from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { useOptionalGrowth } from '../../storage';
import './growth.css';

const PLAN_LABELS_TH: Record<'free' | 'monthly' | 'term' | 'annual', string> = {
  free: 'ฟรีตลอดชีพ',
  monthly: 'Pro รายเดือน',
  term: 'Pro รายเทอม',
  annual: 'TCAS All-Pass รายปี',
};

/**
 * Compact sidebar conversion & activation block.
 * STRICT INVARIANT: ZERO <h1>..<h6> tags inside SidebarProCard so AppRoutes heading outline
 * always starts cleanly at main <h1>!
 */
export function SidebarProCard() {
  const growth = useOptionalGrowth();
  const isPro = growth?.isPro ?? false;
  const proStatus = growth?.store.proStatus ?? 'inactive';
  const proPlan = growth?.store.proPlan ?? 'free';

  return (
    <div className="sidebar-growth">
      <Link
        to={ROUTES.DIAGNOSTIC}
        className="sidebar-diagnostic-btn"
        data-testid="sidebar-diagnostic-cta"
      >
        <Compass size={16} strokeWidth={2} aria-hidden="true" />
        <span className="sidebar-diagnostic-btn__copy">
          <span className="sidebar-diagnostic-btn__title">วัดระดับ 3 นาที (6 ข้อ)</span>
          <span className="sidebar-diagnostic-btn__sub">รู้คะแนนคาดการณ์ + แผน 14 วัน</span>
        </span>
      </Link>

      <Link
        to={ROUTES.PRICING}
        className={`sidebar-pro-card${isPro ? ' sidebar-pro-card--active' : ''}`}
        data-testid="sidebar-pro-cta"
      >
        <div className="sidebar-pro-card__top">
          <span className="sidebar-pro-card__badge">
            {isPro ? (
              <>
                <CheckCircle2 size={13} strokeWidth={2.2} aria-hidden="true" />
                <span>Pro Pass ✓</span>
              </>
            ) : (
              <>
                <Crown size={13} strokeWidth={2.2} aria-hidden="true" />
                <span>Pro Pass · ฿166/ด.</span>
              </>
            )}
          </span>
        </div>

        <p className="sidebar-pro-card__title">
          {isPro
            ? proStatus === 'demo_trial'
              ? 'โหมดทดลอง Pro Demo เปิดอยู่'
              : `${PLAN_LABELS_TH[proPlan]} พร้อมใช้งาน`
            : 'อัปเกรด TCAS All-Pass'}
        </p>

        <p className="sidebar-pro-card__desc">
          {isPro
            ? 'ปลดล็อกแผนเร่งคะแนน 14 วันและสิทธิ์ Pro ครบทุกบทแล้ว'
            : 'ประหยัดกว่ากวดวิชา 70% · ไม่มีต่ออายุอัตโนมัติ'}
        </p>

        <span className="sidebar-pro-card__cta">
          <span>{isPro ? 'จัดการแพ็กเกจ Pro' : 'ดูราคาและสิทธิ์ Pro'}</span>
          <ArrowRight size={13} aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}
