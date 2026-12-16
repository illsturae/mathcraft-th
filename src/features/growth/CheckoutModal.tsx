import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { ROUTES } from '../../app/routes';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Tabs, type TabItem } from '../../components/ui/Tabs';
import { useGrowth, type PaymentMethodId } from '../../storage';
import { PAYMENT_METHOD_LABELS_TH, type PricingTier } from './pricingData';

export interface CheckoutModalProps {
  plan: PricingTier | null;
  isOpen: boolean;
  onClose: () => void;
}

/** Deterministic 21×21 QR matrix generator for 100% offline PromptPay QR visual. */
function buildOfflineQrCells(seedKey: string): Array<{ x: number; y: number }> {
  const size = 21;
  const cells: Array<{ x: number; y: number }> = [];

  const isFinderArea = (x: number, y: number): boolean => {
    const topLeft = x < 8 && y < 8;
    const topRight = x >= size - 8 && y < 8;
    const bottomLeft = x < 8 && y >= size - 8;
    return topLeft || topRight || bottomLeft;
  };

  const isFinderDark = (lx: number, ly: number): boolean => {
    if (lx > 6 || ly > 6) return false;
    if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
    return lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
  };

  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i += 1) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (isFinderArea(x, y)) {
        const lx = x >= size - 8 ? x - (size - 7) : x;
        const ly = y >= size - 8 ? y - (size - 7) : y;
        if (lx >= 0 && ly >= 0 && isFinderDark(lx, ly)) {
          cells.push({ x, y });
        }
        continue;
      }

      if (x === 6 || y === 6) {
        if ((x + y) % 2 === 0) cells.push({ x, y });
        continue;
      }

      // Deterministic pseudo-random data module
      const mix = Math.imul(hash ^ (x * 73 + y * 151), 2246822519) >>> 0;
      if ((mix & 7) < 4) {
        cells.push({ x, y });
      }
    }
  }
  return cells;
}

/** Deterministic offline Code-128 style bar widths for 7-Eleven Counter Service slip. */
function buildOfflineBarcodeBars(code: string): Array<{ x: number; w: number }> {
  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 8;
  for (let i = 0; i < code.length; i += 1) {
    const ch = code.charCodeAt(i);
    const w1 = (ch % 3) + 1.4;
    const gap1 = ((ch >> 2) % 2) + 1.4;
    const w2 = ((ch >> 3) % 2) + 1.8;
    const gap2 = ((ch >> 4) % 2) + 1.6;
    bars.push({ x: cursor, w: w1 });
    cursor += w1 + gap1;
    bars.push({ x: cursor, w: w2 });
    cursor += w2 + gap2;
    if (cursor > 250) break;
  }
  return bars;
}

export function CheckoutModal({ plan, isOpen, onClose }: CheckoutModalProps) {
  const { activateProPlan } = useGrowth();
  const [activeMethod, setActiveMethod] = useState<PaymentMethodId>('promptpay');
  const [receiptCode, setReceiptCode] = useState<string | null>(null);
  const [confirmedMethod, setConfirmedMethod] = useState<PaymentMethodId>('promptpay');

  useEffect(() => {
    if (isOpen) {
      setReceiptCode(null);
      setActiveMethod('promptpay');
    }
  }, [isOpen, plan?.id]);

  const qrCells = useMemo(
    () => buildOfflineQrCells(`mathcraft-th-${plan?.id ?? 'annual'}-${plan?.priceBaht ?? 1990}`),
    [plan?.id, plan?.priceBaht],
  );

  const refCode = useMemo(() => {
    if (!plan) return 'MC-PRO-2569';
    const suffix = plan.id === 'monthly' ? '0299' : plan.id === 'term' ? '1290' : '1990';
    return `MC2569-${plan.id.toUpperCase()}-${suffix}`;
  }, [plan]);

  const barcodeBars = useMemo(() => buildOfflineBarcodeBars(`|0105568001990${refCode}`), [refCode]);

  if (!plan) return null;

  const handleConfirmDemoPayment = () => {
    activateProPlan(plan.id, activeMethod);
    setConfirmedMethod(activeMethod);
    setReceiptCode(`INV-${plan.id.slice(0, 3).toUpperCase()}-${plan.priceBaht}-TH`);
  };

  const tabItems: TabItem[] = [
    {
      id: 'promptpay',
      testId: 'checkout-tab-promptpay',
      label: (
        <span className="checkout-tab-label">
          <QrCode size={15} aria-hidden="true" />
          <span>PromptPay QR</span>
        </span>
      ),
      content: (
        <div className="checkout-method-panel" data-testid="checkout-panel-promptpay">
          <div className="checkout-qr-card">
            <div className="checkout-qr-header">
              <span className="checkout-qr-brand">THAI QR PAYMENT · พร้อมเพย์</span>
              <Badge variant="cobalt" size="sm">
                สแกนได้ทุกแอปธนาคาร
              </Badge>
            </div>
            <div className="checkout-qr-svg-wrap">
              <svg
                viewBox="0 0 21 21"
                width={156}
                height={156}
                className="checkout-qr-svg"
                role="img"
                aria-label={`คิวอาร์โค้ดพร้อมเพย์สำหรับยอดชำระ ${plan.priceDisplayTh}`}
              >
                <rect x={0} y={0} width={21} height={21} className="checkout-qr-bg" />
                {qrCells.map((cell) => (
                  <rect
                    key={`${cell.x}-${cell.y}`}
                    x={cell.x}
                    y={cell.y}
                    width={1}
                    height={1}
                    className="checkout-qr-cell"
                  />
                ))}
              </svg>
            </div>
            <p className="checkout-qr-meta">
              <strong>ผู้รับเงิน:</strong> MathCraft TH Education (โหมดจำลอง)
              <br />
              <strong>รหัสอ้างอิง:</strong> <span className="tabular-nums">{refCode}</span>
            </p>
          </div>
          <p className="checkout-helper-note">
            สแกนผ่านแอปธนาคารไทยทุกแห่ง (K PLUS, SCB EASY, Krungthai NEXT, Bangkok Bank) ระบบเปิดสิทธิ์ทันทีหลังยืนยัน ไม่มีการหักซ้ำรายเดือน
          </p>
        </div>
      ),
    },
    {
      id: 'seven_eleven',
      testId: 'checkout-tab-seven-eleven',
      label: (
        <span className="checkout-tab-label">
          <Store size={15} aria-hidden="true" />
          <span>7-Eleven</span>
        </span>
      ),
      content: (
        <div className="checkout-method-panel" data-testid="checkout-panel-seven-eleven">
          <div className="checkout-barcode-card">
            <div className="checkout-qr-header">
              <span className="checkout-qr-brand">Counter Service · 7-Eleven</span>
              <Badge variant="emerald" size="sm">
                ไม่ต้องใช้บัตรเครดิต
              </Badge>
            </div>
            <svg
              viewBox="0 0 264 68"
              className="checkout-barcode-svg"
              role="img"
              aria-label={`บาร์โค้ดเคาน์เตอร์เซอร์วิส 7-Eleven รหัส ${refCode}`}
            >
              <rect x={0} y={0} width={264} height={68} className="checkout-qr-bg" />
              {barcodeBars.map((bar, idx) => (
                <rect
                  key={idx}
                  x={bar.x}
                  y={8}
                  width={bar.w}
                  height={44}
                  className="checkout-qr-cell"
                />
              ))}
            </svg>
            <p className="checkout-barcode-code tabular-nums">
              Ref 1: {refCode} · Ref 2: {plan.priceBaht}00
            </p>
          </div>
          <p className="checkout-helper-note">
            ยื่นบาร์โค้ดนี้ให้พนักงานเซเว่นอีเลฟเว่นทุกสาขา หรือชำระด้วยเงินสด เหมาะสำหรับนักเรียนและผู้ปกครองที่ไม่สะดวกผูกบัตร
          </p>
        </div>
      ),
    },
    {
      id: 'card',
      testId: 'checkout-tab-card',
      label: (
        <span className="checkout-tab-label">
          <CreditCard size={15} aria-hidden="true" />
          <span>บัตรเครดิต/เดบิต</span>
        </span>
      ),
      content: (
        <div className="checkout-method-panel" data-testid="checkout-panel-card">
          <div className="checkout-card-preview">
            <div className="checkout-card-row">
              <span className="checkout-card-label">หมายเลขบัตร (โหมดจำลอง)</span>
              <span className="checkout-card-val tabular-nums">•••• •••• •••• 4242</span>
            </div>
            <div className="checkout-card-row">
              <span className="checkout-card-label">เครือข่ายที่รองรับ</span>
              <span className="checkout-card-val">Visa · Mastercard · JCB</span>
            </div>
            <div className="checkout-card-row">
              <span className="checkout-card-label">การต่ออายุอัตโนมัติ</span>
              <Badge variant="emerald" size="sm">
                ปิดอัตโนมัติ (จ่ายครั้งเดียว)
              </Badge>
            </div>
          </div>
          <p className="checkout-helper-note">
            ในโหมดสาธิตนี้ไม่มีการกรอกหรือส่งข้อมูลบัตรจริง กดปุ่มยืนยันด้านล่างเพื่อทดสอบการเปิดใช้งาน Pro Pass ทันที
          </p>
        </div>
      ),
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={receiptCode ? 'เปิดใช้งาน MathCraft TH Pro สำเร็จ!' : `ชำระเงินแพ็กเกจ ${plan.nameTh}`}
      description={
        receiptCode
          ? 'สิทธิ์ Pro Pass ของคุณพร้อมใช้งานทันทีในเบราว์เซอร์นี้ พร้อมใบเสร็จรับเงินสำหรับผู้ปกครอง'
          : 'ชำระครั้งเดียว ไม่มีต่ออายุอัตโนมัติ · โหมดจำลองไม่มีการหักเงินจริง'
      }
      size="md"
      testId="pricing-checkout-modal"
      footer={
        receiptCode ? (
          <>
            <Link to={ROUTES.DIAGNOSTIC} className="btn btn--secondary btn--md" onClick={onClose}>
              ทำแบบวัดระดับ 3 นาที
            </Link>
            <Button variant="emerald" size="md" onClick={onClose}>
              เริ่มใช้งาน Pro Pass
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" size="md" onClick={onClose}>
              ยกเลิก
            </Button>
            <Button
              variant="emerald"
              size="md"
              data-testid="checkout-confirm-btn"
              onClick={handleConfirmDemoPayment}
            >
              ยืนยันการชำระเงิน (โหมดจำลอง)
            </Button>
          </>
        )
      }
    >
      {receiptCode ? (
        <div className="checkout-receipt" data-testid="checkout-success-receipt">
          <div className="checkout-receipt__banner">
            <CheckCircle2 size={24} strokeWidth={2} aria-hidden="true" />
            <div>
              <p className="checkout-receipt__headline">เปิดใช้งาน {plan.nameTh} เรียบร้อยแล้ว</p>
              <p className="checkout-receipt__sub">
                สถานะในแถบด้านบนและเมนูด้านข้างอัปเดตเป็น Pro Pass ✓ อัตโนมัติ
              </p>
            </div>
          </div>

          <dl className="checkout-receipt__details">
            <div>
              <dt>เลขที่ใบเสร็จ (ผู้ปกครอง)</dt>
              <dd className="tabular-nums">{receiptCode}</dd>
            </div>
            <div>
              <dt>แพ็กเกจที่เปิดใช้งาน</dt>
              <dd>{plan.nameTh}</dd>
            </div>
            <div>
              <dt>ช่องทางชำระเงิน</dt>
              <dd>{PAYMENT_METHOD_LABELS_TH[confirmedMethod]}</dd>
            </div>
            <div>
              <dt>ยอดชำระสุทธิ</dt>
              <dd className="tabular-nums">
                <strong>{plan.priceDisplayTh}</strong> (รวม VAT แล้ว · จ่ายครั้งเดียว)
              </dd>
            </div>
          </dl>

          <div className="checkout-receipt__guarantee">
            <ReceiptText size={16} aria-hidden="true" />
            <span>
              รับประกันคืนเงินใน 7 วัน · สามารถสลับหรือปิดโหมดทดลองได้ทุกเมื่อจากหน้าแพ็กเกจ Pro
            </span>
          </div>
        </div>
      ) : (
        <div className="checkout-body">
          <div className="checkout-summary-bar">
            <div>
              <span className="checkout-summary-bar__label">แพ็กเกจที่เลือก</span>
              <p className="checkout-summary-bar__name">{plan.nameTh}</p>
            </div>
            <div className="checkout-summary-bar__total">
              <span className="checkout-summary-bar__label">ยอดชำระสุทธิ</span>
              <p className="checkout-summary-bar__amount tabular-nums">
                {plan.priceDisplayTh} <span>บาท</span>
              </p>
            </div>
          </div>

          <Tabs
            items={tabItems}
            activeId={activeMethod}
            onChange={(id) => setActiveMethod(id as PaymentMethodId)}
            ariaLabel="เลือกช่องทางการชำระเงิน"
            testId="checkout-payment-tabs"
          />

          <div className="checkout-trust-line">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>คืนเงินใน 7 วัน · ไม่มีต่ออายุอัตโนมัติ · ออกใบเสร็จผู้ปกครองได้ทันที</span>
          </div>
        </div>
      )}
    </Modal>
  );
}
