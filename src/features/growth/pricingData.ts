import type { PaidProPlanId } from '../../storage';

export interface PricingTier {
  id: PaidProPlanId;
  nameTh: string;
  taglineTh: string;
  priceBaht: number;
  priceDisplayTh: string;
  billingUnitTh: string;
  perMonthDisplayTh: string;
  savingsBadgeTh?: string;
  recommended?: boolean;
  highlightsTh: readonly string[];
  ctaLabelTh: string;
}

export interface UpcomingChapterRoadmapItem {
  id: string;
  titleTh: string;
  strandTh: string;
  targetReleaseTh: string;
}

export const UPCOMING_ALLPASS_CHAPTERS: readonly UpcomingChapterRoadmapItem[] = [
  {
    id: 'vectors',
    titleTh: 'เวกเตอร์ในสามมิติ',
    strandTh: 'สาระการวัดและเรขาคณิต',
    targetReleaseTh: 'อัปเดตฟรีใน TCAS All-Pass',
  },
  {
    id: 'matrices',
    titleTh: 'เมทริกซ์',
    strandTh: 'สาระจำนวนและพีชคณิต',
    targetReleaseTh: 'อัปเดตฟรีใน TCAS All-Pass',
  },
  {
    id: 'complex-numbers',
    titleTh: 'จำนวนเชิงซ้อน',
    strandTh: 'สาระจำนวนและพีชคณิต',
    targetReleaseTh: 'อัปเดตฟรีใน TCAS All-Pass',
  },
  {
    id: 'sequences-series',
    titleTh: 'ลำดับและอนุกรม',
    strandTh: 'สาระจำนวนและพีชคณิต',
    targetReleaseTh: 'อัปเดตฟรีใน TCAS All-Pass',
  },
  {
    id: 'counting-probability',
    titleTh: 'หลักการนับและความน่าจะเป็น',
    strandTh: 'สาระสถิติและความน่าจะเป็น',
    targetReleaseTh: 'อัปเดตฟรีใน TCAS All-Pass',
  },
] as const;

export const PRICING_TIERS: readonly PricingTier[] = [
  {
    id: 'monthly',
    nameTh: 'Pro รายเดือน',
    taglineTh: 'เหมาะสำหรับโค้งสุดท้ายก่อนสอบกลางภาค / ปลายภาค',
    priceBaht: 299,
    priceDisplayTh: '฿299',
    billingUnitTh: '/ เดือน',
    perMonthDisplayTh: 'จ่ายครั้งเดียว ไม่ผูกบัตรต่ออายุอัตโนมัติ',
    highlightsTh: [
      'แผนติวส่วนตัว 14 วันแบบอัปเดตตามคะแนนจริงทุกครั้งที่วัดระดับ',
      'วิเคราะห์กับดักช้อยส์ผิด + วิธีลัด 30 วิทุกข้อ',
      'จำลองสอบไม่จำกัด + โจทย์สุ่ม Procedural Drill ไม่จำกัดชุด',
      'การ์ดสรุปผลผู้ปกครอง & การ์ดความพร้อม TCAS เทียบคณะ กสพท./วิศวะ/บัญชี',
    ],
    ctaLabelTh: 'เลือกแผนรายเดือน · ฿299',
  },
  {
    id: 'term',
    nameTh: 'Pro รายเทอม (6 เดือน)',
    taglineTh: 'คุ้มค่าสำหรับการติวเข้มตลอดภาคเรียน ม.4–ม.6',
    priceBaht: 1290,
    priceDisplayTh: '฿1,290',
    billingUnitTh: '/ เทอม',
    perMonthDisplayTh: 'เฉลี่ยเพียง ฿215 / เดือน · ใช้งานได้ 6 เดือนเต็ม',
    savingsBadgeTh: 'ประหยัด 28%',
    highlightsTh: [
      'ครบทุกสิทธิ์ Pro: แผน 14 วันอัปเดตตามคะแนนจริง + วิธีลัด 30 วิทุกข้อ',
      'จำลองสอบไม่จำกัด + การ์ดสรุปผลผู้ปกครองพร้อมใบเสร็จรับเงิน',
      'รับสิทธิ์ Early-Bird เข้าถึงบทใหม่ TCAS All-Pass ที่ปล่อยในช่วงสมาชิกฟรี',
      'รับประกันความพึงพอใจคืนเงินเต็มจำนวนใน 7 วัน · ไม่มีต่ออายุอัตโนมัติ',
    ],
    ctaLabelTh: 'เลือกแผนรายเทอม · ฿1,290',
  },
  {
    id: 'annual',
    nameTh: 'TCAS All-Pass (รายปี)',
    taglineTh: 'ครบจบทั้งคณิต 1 (รหัส 61) & คณิต 2 (รหัส 62) จนถึงวันสอบจริง',
    priceBaht: 1990,
    priceDisplayTh: '฿1,990',
    billingUnitTh: '/ ปี',
    perMonthDisplayTh: 'เฉลี่ยเพียง ฿166 / เดือน · คุ้มกว่ากวดวิชา 1 คอร์ส',
    savingsBadgeTh: 'แนะนำ · ประหยัด 45%',
    recommended: true,
    highlightsTh: [
      'แผนติวส่วนตัว 14 วันแบบอัปเดตตามคะแนนจริง ครบทั้งคณิต 1 (61) & คณิต 2 (62)',
      'วิเคราะห์กับดักช้อยส์ผิด + วิธีลัด 30 วิทุกข้อ + จำลองสอบไม่จำกัด',
      'การ์ดสรุปผลผู้ปกครอง & แชร์ความพร้อม TCAS + ใบเสร็จรับเงิน',
      'สิทธิ์เข้าถึงบทใหม่ TCAS All-Pass ฟรีไม่มีบวกเพิ่ม (เวกเตอร์ · เมทริกซ์ · จำนวนเชิงซ้อน · ลำดับและอนุกรม · ความน่าจะเป็น)',
    ],
    ctaLabelTh: 'เลือก TCAS All-Pass · ฿1,990',
  },
] as const;

export interface CramSchoolRoiRow {
  criterionTh: string;
  cramSchoolTh: string;
  mathCraftProTh: string;
}

export const CRAM_SCHOOL_ROI_ROWS: readonly CramSchoolRoiRow[] = [
  {
    criterionTh: 'ค่าใช้จ่ายเตรียมสอบ A-Level',
    cramSchoolTh: '฿4,900 / คอร์ส (เรียนครบ 4–6 บท เฉลี่ย ฿20,000–฿30,000/ปี)',
    mathCraftProTh: '฿1,990 / ปี (TCAS All-Pass ครบทั้งคณิต 1 & 2 · เฉลี่ย ฿166/เดือน)',
  },
  {
    criterionTh: 'ความเข้าใจที่มาของสูตร',
    cramSchoolTh: 'นั่งฟังวิดีโอทางเดียว จดตามกระดาน เร่งสปีดแล้วหลุดคอนเซปต์',
    mathCraftProTh: 'แล็บ SVG ลากปรับค่าได้จริง 6 บท + พิสูจน์สูตร 3b1b + เรียนทีละขั้นแบบ Brilliant',
  },
  {
    criterionTh: 'การฝึกทำโจทย์และเฉลย',
    cramSchoolTh: 'หนังสือเล่มหนา เฉลยสั้น ไม่บอกจุดหลอกของแต่ละช้อยส์',
    mathCraftProTh: 'เกณฑ์คะแนน SaveMyExams [M1]/[A1] + วิธีลัด 30 วิ + อธิบายกับดักตัวเลือกหลอก',
  },
  {
    criterionTh: 'จำลองสอบและกระดาษ OMR',
    cramSchoolTh: 'ต้องซื้อชุด Mock แยกครั้งละ ฿300–฿500 และรอตรวจหลายวัน',
    mathCraftProTh: 'จำลองสอบไม่จำกัดจับเวลา 90 นาที พร้อมตารางระบาย OMR 0000.00 รู้ผลรายบททันที',
  },
  {
    criterionTh: 'แผนปิดจุดอ่อนเฉพาะตัว',
    cramSchoolTh: 'สอนเหมือนกันทั้งห้อง ไม่รู้ว่าตัวเองพลาดบทไหนบ่อยที่สุด',
    mathCraftProTh: 'แบบวัดระดับ 3 นาที + คลังข้อผิดพลาดอัตโนมัติ + แผนเร่งสปีด 14 วันตามคะแนนจริง',
  },
  {
    criterionTh: 'สิทธิ์เข้าถึงบทใหม่และความโปร่งใส',
    cramSchoolTh: 'ต้องจ่ายซื้อคอร์สบทใหม่เพิ่มทุกบท (บทละ ฿4,900+)',
    mathCraftProTh: 'อัปเดตบทใหม่ TCAS All-Pass ฟรีไม่มีบวกเพิ่ม · จ่ายครั้งเดียว ไม่ต่ออายุอัตโนมัติ · คืนเงินใน 7 วัน',
  },
] as const;

export interface FreeVsProRow {
  featureTh: string;
  freeTh: string;
  proTh: string;
}

export const FREE_VS_PRO_ROWS: readonly FreeVsProRow[] = [
  {
    featureTh: 'ชีทสรุป สสวท. 2560 ครบ 6 บท (18 บทย่อย) + 6 แล็บ SVG + โหมด Brilliant',
    freeTh: 'ใช้งานฟรีตลอดชีพ',
    proTh: 'ใช้งานเต็มรูปแบบ + แผนติวส่วนตัว 14 วันอัปเดตตามคะแนนจริง',
  },
  {
    featureTh: 'วิเคราะห์กับดักช้อยส์ผิด + วิธีลัด 30 วิทุกข้อ',
    freeTh: 'ตัวอย่างพื้นฐานในคลัง 60 ข้อ',
    proTh: 'ปลดล็อกเจาะลึกกับดักช้อยส์ผิด + วิธีลัด 30 วิครบทุกข้อและโจทย์สุ่ม',
  },
  {
    featureTh: 'จำลองสอบจับเวลา OMR 0000.00 และโจทย์สุ่ม Procedural Drill',
    freeTh: 'ใช้งานพื้นฐานได้ฟรี',
    proTh: 'จำลองสอบไม่จำกัด + โจทย์สุ่มไม่จำกัด + การ์ดสรุปผลผู้ปกครอง',
  },
  {
    featureTh: 'สิทธิ์เข้าถึงบทใหม่ TCAS All-Pass (เวกเตอร์ · เมทริกซ์ · จำนวนเชิงซ้อน · ลำดับและอนุกรม · ความน่าจะเป็น)',
    freeTh: 'เปิดเฉพาะบทแกนหลัก 6 บท',
    proTh: 'เข้าถึงบทใหม่ทั้งหมดฟรีไม่มีบวกเพิ่ม (Early-Bird All-Pass)',
  },
  {
    featureTh: 'ใบเสร็จผู้ปกครองและการรับประกันคืนเงิน 7 วัน',
    freeTh: '—',
    proTh: 'ออกใบเสร็จได้ทันที · จ่ายครั้งเดียว ไม่ต่ออายุอัตโนมัติ',
  },
] as const;

export interface PricingFaqItem {
  id: string;
  questionTh: string;
  answerTh: string;
}

export const PRICING_FAQS: readonly PricingFaqItem[] = [
  {
    id: 'faq-free-forever',
    questionTh: 'ถ้ายังไม่ได้อัปเกรด Pro ยังใช้งานชีทสรุป แล็บ และคลังโจทย์ฟรีได้ไหม?',
    answerTh:
      'ได้ 100% ครับ เนื้อหาแกนหลักทั้ง 18 บทย่อย 6 ห้องทดลอง SVG คลังสูตร แฟลชการ์ด และคลังโจทย์คัดสรรยังเปิดให้เรียนฟรีโดยไม่ล็อกเนื้อหา แพ็กเกจ Pro Pass ออกแบบมาเพื่อนักเรียนที่ต้องการแผนเร่งคะแนน 14 วันอย่างเป็นระบบ การติดตามผลเทียบคณะ และการฝึกซ้ำอย่างเข้มข้นในราคาประหยัดกว่ากวดวิชา',
  },
  {
    id: 'faq-no-auto-renew',
    questionTh: 'ระบบมีการหักเงินหรือต่ออายุอัตโนมัติไหม? ผู้ปกครองจ่ายผ่าน PromptPay ได้หรือเปล่า?',
    answerTh:
      'ไม่มีการต่ออายุอัตโนมัติครับ ทุกแพ็กเกจเป็นการชำระแบบครั้งเดียว รองรับทั้ง PromptPay QR โอนผ่านแอปธนาคารไทยทุกแห่ง, เคาน์เตอร์เซอร์วิส 7-Eleven และบัตรเครดิต/เดบิต พร้อมแสดงยอดเงินบาทชัดเจนก่อนยืนยันทุกครั้ง',
  },
  {
    id: 'faq-both-tracks',
    questionTh: 'แพ็กเกจ TCAS All-Pass (฿1,990/ปี) ใช้เรียนได้ทั้ง A-Level คณิต 1 และ คณิต 2 ใช่ไหม?',
    answerTh:
      'ใช่ครับ ครอบคลุมทั้งคณิตศาสตร์ประยุกต์ 1 (รหัส 61 — สายวิทย์ แพทย์ วิศวะ วิทย์-คอม) และคณิตศาสตร์ประยุกต์ 2 (รหัส 62 — สายศิลป์ บัญชี บริหาร เศรษฐศาสตร์) สลับสายสอบได้ตลอดเวลาในบัญชีเดียว',
  },
  {
    id: 'faq-refund-receipt',
    questionTh: 'หากนักเรียนใช้งานแล้วไม่ถนัด สามารถขอคืนเงินได้หรือไม่ และขอใบเสร็จให้ผู้ปกครองได้ไหม?',
    answerTh:
      'รับประกันความพึงพอใจคืนเงินเต็มจำนวนภายใน 7 วันหลังเปิดใช้งานโดยไม่มีเงื่อนไขซับซ้อน และสามารถบันทึกรหัสใบเสร็จอิเล็กทรอนิกส์หลังชำระเงินเพื่อให้ผู้ปกครองตรวจสอบได้ทันที (ในเวอร์ชันสาธิตนี้สามารถทดลองเปิดโหมด Pro Demo หรือทดสอบขั้นตอนชำระเงินจำลองได้ฟรีโดยไม่มีการตัดเงินจริง)',
  },
] as const;

export const PAYMENT_METHOD_LABELS_TH: Record<'promptpay' | 'seven_eleven' | 'card', string> = {
  promptpay: 'PromptPay QR (พร้อมเพย์)',
  seven_eleven: 'เคาน์เตอร์เซอร์วิส 7-Eleven',
  card: 'บัตรเครดิต / เดบิต',
};

export function getPricingTierById(id: PaidProPlanId): PricingTier {
  return PRICING_TIERS.find((tier) => tier.id === id) ?? PRICING_TIERS[2];
}
