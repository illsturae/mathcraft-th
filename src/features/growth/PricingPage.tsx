import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Crown,
  ReceiptText,
  RefreshCwOff,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useGrowth } from '../../storage';
import { CheckoutModal } from './CheckoutModal';
import {
  CRAM_SCHOOL_ROI_ROWS,
  FREE_VS_PRO_ROWS,
  PRICING_FAQS,
  PRICING_TIERS,
  UPCOMING_ALLPASS_CHAPTERS,
  type PricingTier,
} from './pricingData';
import './growth.css';

const ACTIVE_PLAN_LABEL: Record<'free' | 'monthly' | 'term' | 'annual', string> = {
  free: 'แผนฟรี',
  monthly: 'Pro รายเดือน (฿299)',
  term: 'Pro รายเทอม 6 เดือน (฿1,290)',
  annual: 'TCAS All-Pass รายปี (฿1,990)',
};

/**
 * Conversion & Pricing Page (`/pricing`).
 * Strict heading hierarchy: single H1 (`page-heading`) -> H2 sections -> H3 cards/FAQs.
 */
export function PricingPage() {
  const { store, isPro, toggleProDemo } = useGrowth();
  const [selectedPlan, setSelectedPlan] = useState<PricingTier | null>(null);

  return (
    <div className="growth-page" data-testid="pricing-page">
      <header className="pricing-hero">
        <div className="pricing-hero__content">
          <p className="pricing-hero__eyebrow">
            MathCraft TH Pro Pass · คุ้มกว่ากวดวิชา 70% สำหรับ TCAS A-Level คณิต 1 &amp; 2
          </p>
          <h1 data-testid="page-heading" className="pricing-hero__title">
            อัปคะแนนคณิตศาสตร์ A-Level ทะลุเป้าคณะ ในราคาเฉลี่ยเพียง ฿166/เดือน
          </h1>
          <p className="pricing-hero__lead">
            เนื้อหาแกนหลักทั้ง 18 บทย่อย 6 แล็บโต้ตอบ และคลังโจทย์คัดสรรยังเรียนได้ฟรีตลอดชีพ
            อัปเกรดเป็น Pro Pass เพื่อปลดล็อกแผนติวส่วนตัว 14 วันตามคะแนนจริง วิเคราะห์กับดักช้อยส์ผิด + วิธีลัด 30 วิ
            จำลองสอบไม่จำกัด การ์ดสรุปผลผู้ปกครอง และสิทธิ์เข้าถึงบทใหม่ TCAS All-Pass ฟรีไม่มีบวกเพิ่ม
          </p>

          <div className="pricing-hero__demo-bar">
            <button
              type="button"
              className={`pricing-demo-toggle${isPro ? ' is-active' : ''}`}
              data-testid="pricing-demo-toggle"
              aria-pressed={isPro}
              onClick={toggleProDemo}
            >
              <Sparkles size={16} aria-hidden="true" />
              <span>
                {isPro
                  ? 'ปิดโหมด Pro Demo (กลับเป็นแผนฟรี)'
                  : 'ทดลองเปิด Pro Pass ทันที 1 คลิก (โหมด Demo)'}
              </span>
            </button>

            <span className="pricing-hero__status" data-testid="pricing-pro-status">
              {isPro ? (
                <>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>
                    สถานะปัจจุบัน:{' '}
                    <strong>
                      {store.proStatus === 'demo_trial'
                        ? 'Pro Pass ✓ (โหมดทดลอง Demo)'
                        : `${ACTIVE_PLAN_LABEL[store.proPlan]} ✓`}
                    </strong>
                  </span>
                </>
              ) : (
                <span>สถานะปัจจุบัน: แผนฟรีตลอดชีพ (เข้าถึงทุกบทเรียนแกนหลักฟรี)</span>
              )}
            </span>
          </div>
        </div>
      </header>

      <section className="editorial-section" aria-labelledby="pricing-tiers-heading">
        <div className="editorial-section__header">
          <h2 id="pricing-tiers-heading" className="editorial-section__title">
            เลือกแพ็กเกจ Pro Pass ที่ตรงกับไทม์ไลน์สอบของคุณ
          </h2>
          <Badge variant="emerald" size="md">
            จ่ายครั้งเดียว · ไม่มีต่ออายุอัตโนมัติ
          </Badge>
        </div>

        <div className="pricing-tiers-grid">
          {PRICING_TIERS.map((tier) => {
            const isCurrentActive = isPro && store.proPlan === tier.id && store.proStatus === 'active';
            return (
              <article
                key={tier.id}
                data-testid={`pricing-tier-${tier.id}`}
                className={`pricing-tier-card${tier.recommended ? ' pricing-tier-card--recommended' : ''}`}
              >
                <div className="pricing-tier-card__top">
                  <div className="pricing-tier-card__badges">
                    {tier.savingsBadgeTh ? (
                      <Badge variant={tier.recommended ? 'amber' : 'cobalt'} size="sm">
                        {tier.recommended ? <Crown size={12} aria-hidden="true" /> : null}
                        <span>{tier.savingsBadgeTh}</span>
                      </Badge>
                    ) : (
                      <Badge variant="neutral" size="sm">
                        เริ่มต้นยืดหยุ่น
                      </Badge>
                    )}
                    {isCurrentActive ? (
                      <Badge variant="emerald" size="sm">
                        แพ็กเกจปัจจุบัน ✓
                      </Badge>
                    ) : null}
                  </div>

                  <h3 className="pricing-tier-card__name">{tier.nameTh}</h3>
                  <p className="pricing-tier-card__tagline">{tier.taglineTh}</p>
                </div>

                <div className="pricing-tier-card__price-box">
                  <div className="pricing-tier-card__price tabular-nums">
                    <span>{tier.priceDisplayTh}</span>
                    <span className="pricing-tier-card__unit">{tier.billingUnitTh}</span>
                  </div>
                  <p className="pricing-tier-card__per-month">{tier.perMonthDisplayTh}</p>
                </div>

                <ul className="pricing-tier-card__list">
                  {tier.highlightsTh.map((item) => (
                    <li key={item}>
                      <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pricing-tier-card__footer pricing-tier__cta">
                  <Button
                    variant={tier.recommended ? 'primary' : 'secondary'}
                    size="md"
                    fullWidth
                    data-testid={`pricing-select-${tier.id}`}
                    onClick={() => setSelectedPlan(tier)}
                  >
                    {isCurrentActive ? 'ดูใบเสร็จ / เปลี่ยนช่องทางชำระ' : tier.ctaLabelTh}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pricing-roadmap-callout" data-testid="pricing-allpass-roadmap">
          <div className="pricing-roadmap-callout__head">
            <Badge variant="amber" size="sm">
              <Crown size={12} aria-hidden="true" />
              <span>Early-Bird TCAS All-Pass Roadmap</span>
            </Badge>
            <h3 className="pricing-roadmap-callout__title">
              สมัคร TCAS All-Pass วันนี้ รับสิทธิ์เข้าถึงบทใหม่ A-Level ทั้ง 5 บทฟรีไม่มีบวกเพิ่ม
            </h3>
            <p className="pricing-roadmap-callout__desc">
              เมื่อทีม MathCraft TH ปล่อยบทเรียนโต้ตอบ แล็บ SVG และคลังโจทย์บทใหม่ตามหลักสูตร สสวท. 2560
              สมาชิก All-Pass จะได้รับสิทธิ์ปลดล็อกอัตโนมัติในราคาเดิมโดยไม่ต้องซื้อคอร์สแยกเหมือนกวดวิชา
            </p>
          </div>
          <div className="pricing-roadmap-pills" aria-label="รายชื่อบทเรียนใหม่ใน TCAS All-Pass">
            {UPCOMING_ALLPASS_CHAPTERS.map((ch) => (
              <div key={ch.id} className="pricing-roadmap-pill">
                <CheckCircle2 size={15} aria-hidden="true" />
                <div>
                  <span className="pricing-roadmap-pill__title">{ch.titleTh}</span>
                  <span className="pricing-roadmap-pill__meta">{ch.strandTh} · ฟรีไม่มีบวกเพิ่ม</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="pricing-roi-heading">
        <div className="editorial-section__header editorial-section__header--stacked">
          <h2 id="pricing-roi-heading" className="editorial-section__title">
            เทียบความคุ้มค่า: กวดวิชาชั้นนำ (฿4,900/คอร์ส) vs MathCraft TH Pro (฿1,990/ปี)
          </h2>
          <p className="editorial-section__subtitle">
            ประหยัดค่าเรียนพิเศษให้ครอบครัวได้มากกว่า ฿18,000 ต่อปี พร้อมเครื่องมือฝึกทำโจทย์ที่แม่นยำกว่า
          </p>
        </div>

        <div data-testid="pricing-roi-table">
          <div className="note-table-wrap growth-desktop-compare">
            <table className="note-table growth-compare-table">
              <thead>
                <tr>
                  <th scope="col">หัวข้อเปรียบเทียบ</th>
                  <th scope="col">กวดวิชาชั้นนำ (฿4,900/คอร์ส)</th>
                  <th scope="col" className="growth-compare-table__pro-col">
                    MathCraft TH Pro (฿1,990/ปี)
                  </th>
                </tr>
              </thead>
              <tbody>
                {CRAM_SCHOOL_ROI_ROWS.map((row) => (
                  <tr key={row.criterionTh}>
                    <td>
                      <strong>{row.criterionTh}</strong>
                    </td>
                    <td>{row.cramSchoolTh}</td>
                    <td className="growth-compare-table__pro-cell">{row.mathCraftProTh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="growth-mobile-compare" aria-label="เปรียบเทียบกวดวิชาชั้นนำกับ MathCraft TH Pro">
            {CRAM_SCHOOL_ROI_ROWS.map((row) => (
              <article key={row.criterionTh} className="growth-mobile-compare__card">
                <h3 className="growth-mobile-compare__title">{row.criterionTh}</h3>
                <div className="growth-mobile-compare__grid">
                  <div className="growth-mobile-compare__col growth-mobile-compare__col--other">
                    <span className="growth-mobile-compare__col-label">กวดวิชาชั้นนำ (฿4,900/คอร์ส)</span>
                    <p className="growth-mobile-compare__col-text">{row.cramSchoolTh}</p>
                  </div>
                  <div className="growth-mobile-compare__col growth-mobile-compare__col--pro">
                    <span className="growth-mobile-compare__col-label growth-mobile-compare__col-label--pro">
                      <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                      <span>MathCraft TH Pro (฿1,990/ปี)</span>
                    </span>
                    <p className="growth-mobile-compare__col-text">{row.mathCraftProTh}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="pricing-matrix-heading">
        <div className="editorial-section__header editorial-section__header--stacked">
          <h2 id="pricing-matrix-heading" className="editorial-section__title">
            เปรียบเทียบสิทธิ์ใช้งาน: ฟรีตลอดชีพ vs Pro Pass
          </h2>
          <p className="editorial-section__subtitle">
            บทเรียนแกนหลักเปิดให้เรียนฟรีตลอดชีพ อัปเกรดเป็น Pro เมื่อพร้อมเร่งสปีดคะแนนและปลดล็อกบทใหม่ทั้งหมด
          </p>
        </div>

        <div className="note-table-wrap growth-desktop-compare">
          <table className="note-table growth-compare-table">
            <thead>
              <tr>
                <th scope="col">ฟีเจอร์และเครื่องมือการเรียนรู้</th>
                <th scope="col">ฟรีตลอดชีพ (฿0)</th>
                <th scope="col" className="growth-compare-table__pro-col">
                  Pro Pass (เริ่มต้น ฿166/เดือน)
                </th>
              </tr>
            </thead>
            <tbody>
              {FREE_VS_PRO_ROWS.map((row) => (
                <tr key={row.featureTh}>
                  <td>
                    <strong>{row.featureTh}</strong>
                  </td>
                  <td>{row.freeTh}</td>
                  <td className="growth-compare-table__pro-cell">{row.proTh}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="growth-mobile-compare" aria-label="เปรียบเทียบแผนฟรีตลอดชีพกับ Pro Pass">
          {FREE_VS_PRO_ROWS.map((row) => (
            <article key={row.featureTh} className="growth-mobile-compare__card">
              <h3 className="growth-mobile-compare__title">{row.featureTh}</h3>
              <div className="growth-mobile-compare__grid">
                <div className="growth-mobile-compare__col growth-mobile-compare__col--other">
                  <span className="growth-mobile-compare__col-label">ฟรีตลอดชีพ (฿0)</span>
                  <p className="growth-mobile-compare__col-text">{row.freeTh}</p>
                </div>
                <div className="growth-mobile-compare__col growth-mobile-compare__col--pro">
                  <span className="growth-mobile-compare__col-label growth-mobile-compare__col-label--pro">
                    <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                    <span>Pro Pass (฿166/ด.)</span>
                  </span>
                  <p className="growth-mobile-compare__col-text">{row.proTh}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="pricing-guarantee-heading">
        <div className="editorial-section__header">
          <h2 id="pricing-guarantee-heading" className="editorial-section__title">
            มาตรฐานความโปร่งใสสำหรับผู้ปกครองและนักเรียน
          </h2>
        </div>

        <div className="editorial-grid" data-testid="pricing-parent-guarantee">
          <Card variant="surface" padding="md" className="trust-card">
            <div className="trust-card__icon">
              <ShieldCheck size={20} aria-hidden="true" />
            </div>
            <h3 className="trust-card__title">คืนเงินใน 7 วัน</h3>
            <p className="trust-card__desc">
              ทดลองเรียนจริงได้เต็มที่ หากนักเรียนรู้สึกไม่ถนัดหรือไม่ตรงสไตล์การเตรียมสอบ ขอคืนเงินเต็มจำนวนได้ภายใน 7 วัน
            </p>
          </Card>

          <Card variant="surface" padding="md" className="trust-card">
            <div className="trust-card__icon">
              <RefreshCwOff size={20} aria-hidden="true" />
            </div>
            <h3 className="trust-card__title">ไม่มีต่ออายุอัตโนมัติ</h3>
            <p className="trust-card__desc">
              ชำระแบบครั้งเดียวผ่าน PromptPay QR หรือ 7-Eleven สบายใจได้ว่าจะไม่มีการตัดเงินจากบัญชีผู้ปกครองซ้ำโดยไม่รู้ตัว
            </p>
          </Card>

          <Card variant="surface" padding="md" className="trust-card">
            <div className="trust-card__icon">
              <ReceiptText size={20} aria-hidden="true" />
            </div>
            <h3 className="trust-card__title">ใบเสร็จผู้ปกครอง</h3>
            <p className="trust-card__desc">
              ออกรหัสใบเสร็จอิเล็กทรอนิกส์แสดงยอดเงินบาทและรายละเอียดแพ็กเกจชัดเจนทันทีหลังยืนยันการชำระเงิน
            </p>
          </Card>
        </div>
      </section>

      <section className="editorial-section" aria-labelledby="pricing-faq-heading">
        <div className="editorial-section__header">
          <h2 id="pricing-faq-heading" className="editorial-section__title">
            คำถามที่พบบ่อย (FAQ สำหรับนักเรียนและผู้ปกครอง)
          </h2>
        </div>

        <div className="editorial-grid--2">
          {PRICING_FAQS.map((faq) => (
            <Card key={faq.id} as="article" variant="surface" padding="md" className="faq-card">
              <h3 className="faq-card__q">{faq.questionTh}</h3>
              <p className="faq-card__a">{faq.answerTh}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="pricing-bottom-cta" aria-labelledby="pricing-bottom-cta-heading">
        <div className="pricing-bottom-cta__copy">
          <h2 id="pricing-bottom-cta-heading" className="pricing-bottom-cta__title">
            ยังไม่แน่ใจว่าควรเริ่มติวบทไหนก่อน? ลองวัดระดับ 3 นาที (6 ข้อ) ฟรี
          </h2>
          <p className="pricing-bottom-cta__desc">
            รู้คะแนนคาดการณ์ A-Level รายบทพร้อมแผนเร่งสปีด 14 วันเฉพาะตัวก่อนตัดสินใจอัปเกรด
          </p>
        </div>
        <Link to={ROUTES.DIAGNOSTIC} className="btn btn--primary btn--lg">
          <Compass size={18} aria-hidden="true" />
          <span>เริ่มวัดระดับ 3 นาทีฟรี</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <CheckoutModal
        plan={selectedPlan}
        isOpen={selectedPlan !== null}
        onClose={() => setSelectedPlan(null)}
      />
    </div>
  );
}
