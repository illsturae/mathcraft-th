import type { SubtopicNote } from '../../../types';

export const FUNCTIONS_QUADRATIC_NOTES: readonly SubtopicNote[] = [
  {
    id: 'quadratic-vertex-form',
    topicId: 'functions-quadratic',
    order: 1,
    titleTh: 'รูปมาตรฐาน รูปจุดยอด และการแปลงรูปกำลังสองสมบูรณ์',
    titleEn: 'Standard Form, Vertex Form & Completing the Square',
    readTimeMin: 8,
    examTrack: 'both',
    examWeightBadgeTh: 'พื้นฐานสำคัญออกสอบทุกปี (คณิต 1 & 2)',
    learningObjectivesTh: [
      'แปลงสมการฟังก์ชันกำลังสองจากรูปมาตรฐาน $f(x) = ax^2 + bx + c$ เป็นรูปจุดยอด $f(x) = a(x - h)^2 + k$ ได้อย่างรวดเร็ว',
      'ระบุพิกัดจุดยอด $(h, k)$ แกนสมมาตร $x = h$ และทิศทางการหงาย-คว่ำของพาราโบลาจากค่า $a$ ได้ทันที',
      'เข้าใจผลของการเลื่อนแกนขนานและการยืด-หดกราฟพาราโบลาเมื่อปรับค่า $a, h, k$',
    ],
    sections: [
      {
        id: 'standard-vs-vertex',
        headingTh: 'ความสัมพันธ์ระหว่างรูปมาตรฐานและรูปจุดยอด',
        blocks: [
          {
            type: 'paragraph',
            content:
              'ฟังก์ชันกำลังสอง $f(x) = ax^2 + bx + c$ (เมื่อ $a \\neq 0$) มีกราฟเป็นรูปพาราโบลาที่มีแกนสมมาตรขนานกับแกน $y$ การจัดรูปเป็นกำลังสองสมบูรณ์ช่วยให้มองเห็นจุดยอดและค่าสูงสุด-ต่ำสุดได้โดยไม่ต้องวาดกราฟทั้งเส้น',
          },
          {
            type: 'display_math',
            latex: 'f(x) = ax^2 + bx + c = a(x - h)^2 + k,\\qquad h = -\\frac{b}{2a},\\quad k = \\frac{4ac - b^2}{4a} = f(h)',
            label: 'สูตรแปลงพิกัดจุดยอด (Vertex Formula)',
          },
          {
            type: 'comparison_table',
            headersTh: ['เงื่อนไขของ $a$', 'ลักษณะกราฟพาราโบลา', 'จุดยอด $(h, k)$', 'เรนจ์ของฟังก์ชัน $R_f$'],
            rows: [
              ['$a > 0$', 'พาราโบลาหงาย (เปิดขึ้น)', 'จุดต่ำสุดที่ $x = h$, ค่าต่ำสุดคือ $k$', '$[k, \\infty)$'],
              ['$a < 0$', 'พาราโบลาคว่ำ (เปิดลง)', 'จุดสูงสุดที่ $x = h$, ค่าสูงสุดคือ $k$', '$(-\\infty, k]$'],
              ['$a = 0$ (ลดรูป)', 'ไม่ใช่กำลังสอง — เป็นเส้นตรง $bx+c$', 'ไม่มีจุดยอดพาราโบลา', '$\\mathbb{R}$ (ถ้า $b \\neq 0$) หรือ $\\{c\\}$'],
            ],
          },
        ],
      },
      {
        id: 'completing-square',
        headingTh: 'ขั้นตอนการจัดกำลังสองสมบูรณ์ไม่ให้พลาดเครื่องหมาย',
        blocks: [
          {
            type: 'bullet_list',
            items: [
              '**ขั้นที่ 1:** ดึงสัมประสิทธิ์ $a$ ออกจากพจน์ $ax^2 + bx$ เท่านั้น เป็น $a\\left(x^2 + \\frac{b}{a}x\\right) + c$',
              '**ขั้นที่ 2:** บวกและลบด้วย $\\left(\\frac{b}{2a}\\right)^2$ ภายในวงเล็บ',
              '**ขั้นที่ 3:** แยกพจน์ลบออกมานอกวงเล็บโดย **อย่าลืมคูณด้วย $a$** ก่อนนำไปรวมกับ $c$',
            ],
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'ทางลัดคำนวณ $k$ ในห้องสอบ A-Level',
            content:
              'แทนที่จะท่องสูตร $k = \\frac{4ac-b^2}{4a}$ ซึ่งมักสลับเครื่องหมาย $b^2 - 4ac$ ให้หา $h = -\\frac{b}{2a}$ ก่อนแล้ว **แทนค่า $x = h$ กลับลงใน $f(x)$ โดยตรง** จะเร็วกว่าและลดโอกาสผิดเครื่องหมายได้มาก',
          },
        ],
      },
      {
        id: 'symmetry-property',
        headingTh: 'สมบัติความสมมาตรของพาราโบลา',
        blocks: [
          {
            type: 'paragraph',
            content:
              'กราฟพาราโบลามีเส้นตรง $x = h$ เป็นแกนสมมาตร นั่นคือถ้า $f(x_1) = f(x_2)$ โดย $x_1 \\neq x_2$ แล้วพิกัด $h$ ของจุดยอดจะอยู่กึ่งกลางระหว่าง $x_1$ และ $x_2$ เสมอ',
          },
          {
            type: 'display_math',
            latex: 'f(x_1) = f(x_2) \\; (x_1 \\neq x_2) \\implies h = \\frac{x_1 + x_2}{2}',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-quad-vertex-1',
        titleTh: 'จัดรูปจุดยอดและหาค่าสูงสุดของฟังก์ชันกำลังสอง',
        difficulty: 'easy',
        problemTh: 'กำหนดให้ $f(x) = -2x^2 + 12x - 13$ จงจัดรูปจุดยอด หาพิกัดจุดยอด และหาเรนจ์ของฟังก์ชัน $f$',
        strategyTh: 'ดึง $a = -2$ ออกจากสองพจน์แรก หรือใช้สูตร $h = -\\frac{b}{2a}$ และ $k = f(h)$ เพื่อความแม่นยำ',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'หาแกนสมมาตร $h = -\\frac{b}{2a}$',
            explanationTh: 'ระบุสัมประสิทธิ์ $a = -2, b = 12, c = -13$ แล้วแทนค่าหา $h$',
            mathLatex: 'h = -\\frac{12}{2(-2)} = -\\frac{12}{-4} = 3',
          },
          {
            stepNumber: 2,
            titleTh: 'หาค่าสูงสุด $k = f(3)$',
            explanationTh: 'แทน $x = 3$ ลงในสมการเดิมโดยตรง',
            mathLatex: 'k = f(3) = -2(3)^2 + 12(3) - 13 = -18 + 36 - 13 = 5',
          },
          {
            stepNumber: 3,
            titleTh: 'เขียนรูปจุดยอดและสรุปเรนจ์',
            explanationTh: 'เนื่องจาก $a = -2 < 0$ กราฟเป็นพาราโบลาคว่ำ จึงมีค่าสูงสุดคือ $5$ และเรนจ์เป็น $(-\\infty, 5]$',
            mathLatex: 'f(x) = -2(x - 3)^2 + 5,\\qquad R_f = (-\\infty, 5]',
          },
        ],
        finalAnswerLatex: 'f(x) = -2(x-3)^2 + 5,\\; V(3, 5),\\; R_f = (-\\infty, 5]',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-quad-vertex-1',
        promptTh: 'ฟังก์ชัน $f(x) = 3x^2 - 12x + 7$ มีจุดยอด $(h, k)$ ตรงกับข้อใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$(2, -5)$' },
          { id: '2', labelTh: '$(-2, -5)$' },
          { id: '3', labelTh: '$(2, 7)$' },
          { id: '4', labelTh: '$(4, 7)$' },
        ],
        correctOptionId: '1',
        explanationTh:
          'คำนวณ $h = -\\frac{-12}{2(3)} = 2$ และ $k = f(2) = 3(4) - 12(2) + 7 = 12 - 24 + 7 = -5$ ดังนั้นจุดยอดคือ $(2, -5)$',
      },
    ],
    formulaCards: [
      {
        id: 'quad-vertex-formula',
        topicId: 'functions-quadratic',
        subtopicId: 'quadratic-vertex-form',
        examTrack: 'both',
        titleTh: 'รูปจุดยอดและพิกัดจุดยอดพาราโบลา',
        latex: 'f(x) = a(x-h)^2 + k,\\qquad h = -\\frac{b}{2a},\\quad k = f(h) = \\frac{4ac - b^2}{4a}',
        variablesTh: [
          '$(h, k)$ คือพิกัดจุดยอด และ $x = h$ คือสมการแกนสมมาตร',
          '$a > 0$ กราฟหงายมีค่าต่ำสุด $k$, ส่วน $a < 0$ กราฟคว่ำมีค่าสูงสุด $k$',
        ],
        conditionTh: 'ใช้เมื่อ $a \\neq 0$',
        relatedLabId: 'lab-quadratic',
        relatedLabPresetId: 'two-roots',
        keywords: ['พาราโบลา', 'จุดยอด', 'vertex', 'parabola', 'กำลังสอง'],
      },
    ],
    embeddedLab: {
      labId: 'lab-quadratic',
      presetId: 'two-roots',
      captionTh: 'ทดลองสลับโหมดรูปมาตรฐานกับรูปจุดยอด และลากจุดยอด $(h, k)$ บนกราฟพาราโบลาแบบเรียลไทม์',
    },
    keywords: ['พาราโบลา', 'ฟังก์ชันกำลังสอง', 'จุดยอด', 'quadratic', 'parabola', 'vertex'],
  },
  {
    id: 'quadratic-discriminant-roots',
    topicId: 'functions-quadratic',
    order: 2,
    titleTh: 'ดิสคริมิแนนต์ รากของสมการ และความสัมพันธ์เวียต',
    titleEn: 'Discriminant, Roots & Vieta Formulas',
    readTimeMin: 8,
    examTrack: 'both',
    examWeightBadgeTh: 'ออกสอบบ่อยในโจทย์หาช่วงค่าพารามิเตอร์ $k$',
    learningObjectivesTh: [
      'จำแนกจำนวนและชนิดของรากสมการกำลังสองจากค่าดิสคริมิแนนต์ $\\Delta = b^2 - 4ac$ ได้ทันที',
      'ประยุกต์เงื่อนไข $\\Delta < 0$ กับอสมการพหุนามที่ "เป็นบวกเสมอทุกจำนวนจริง $x$" ได้อย่างถูกต้อง',
      'ใช้สูตรผลบวกและผลคูณของราก (Vieta\'s Formulas) แก้โจทย์สมมาตรของรากโดยไม่ต้องถอดราก',
    ],
    sections: [
      {
        id: 'discriminant-cases',
        headingTh: 'การวิเคราะห์ดิสคริมิแนนต์ $\\Delta = b^2 - 4ac$',
        blocks: [
          {
            type: 'paragraph',
            content:
              'จากสูตรคำตอบสมการกำลังสอง $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ ปริมาณใต้เครื่องหมายรากที่สอง $\\Delta = b^2 - 4ac$ เป็นตัวชี้ขาดลักษณะการตัดแกน $x$ ของพาราโบลา',
          },
          {
            type: 'comparison_table',
            headersTh: ['ค่าของ $\\Delta = b^2 - 4ac$', 'จำนวนจุดตัดแกน $x$', 'ลักษณะคำตอบของ $ax^2 + bx + c = 0$'],
            rows: [
              ['$\\Delta > 0$', 'ตัดแกน $x$ จำนวน $2$ จุด', 'มีรากจำนวนจริงที่แตกต่างกัน $2$ ค่า'],
              ['$\\Delta = 0$', 'สัมผัสแกน $x$ พอดี $1$ จุด (ที่จุดยอด)', 'มีรากจำนวนจริงซ้ำ $1$ ค่า คือ $x = -\\frac{b}{2a}$'],
              ['$\\Delta < 0$', 'ไม่ตัดแกน $x$ เลย', 'ไม่มีรากจำนวนจริง (มีรากเชิงซ้อนสังยุค $2$ ค่า)'],
            ],
          },
        ],
      },
      {
        id: 'always-positive-rule',
        headingTh: 'เงื่อนไขพหุนามเป็นบวกเสมอ ($ax^2 + bx + c > 0$ ทุก $x \\in \\mathbb{R}$)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'พาราโบลาจะลอยอยู่เหนือแกน $x$ ตลอดทั้งเส้นได้ ก็ต่อเมื่อกราฟต้อง **หงายขึ้น ($a > 0$)** และ **ไม่ตัดแกน $x$ ($\\Delta < 0$)** พร้อมกันทั้งสองเงื่อนไข',
          },
          {
            type: 'display_math',
            latex: 'ax^2 + bx + c > 0 \\; (\\forall x \\in \\mathbb{R}) \\iff a > 0 \\text{ และ } b^2 - 4ac < 0',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'อย่าลืมเช็กกรณีพารามิเตอร์ทำให้ $a = 0$!',
            content:
              'หากโจทย์ให้สมการ $kx^2 + 2kx + 3 > 0$ ทุก $x \\in \\mathbb{R}$ ต้องตรวจกรณี $k = 0$ แยกต่างหากด้วย! เพราะเมื่อ $k = 0$ จะได้ $3 > 0$ ซึ่งเป็นจริงทุก $x$ ดังนั้นคำตอบต้องรวม $k = 0$ ด้วย (เป็น $0 \\le k < 3$)',
          },
        ],
      },
      {
        id: 'vieta-formulas',
        headingTh: 'ผลบวกและผลคูณของราก (Vieta\'s Formulas)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'หาก $\\alpha, \\beta$ เป็นคำตอบของสมการ $ax^2 + bx + c = 0$ ($a \\neq 0$) เราทราบผลบวกและผลคูณของรากได้ทันทีโดยไม่ต้องใช้สูตรกำลังสอง',
          },
          {
            type: 'display_math',
            latex: '\\alpha + \\beta = -\\frac{b}{a},\\qquad \\alpha\\beta = \\frac{c}{a},\\qquad \\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-quad-disc-1',
        titleTh: 'หาช่วงค่า $m$ ที่ทำให้พาราโบลาไม่ตัดแกน $x$',
        difficulty: 'medium',
        problemTh: 'จงหาเซตของจำนวนจริง $m$ ทั้งหมดที่ทำให้ $x^2 + (m - 1)x + m + 2 > 0$ สำหรับทุกจำนวนจริง $x$',
        strategyTh: 'สัมประสิทธิ์หน้า $x^2$ คือ $a = 1 > 0$ อยู่แล้ว จึงเหลือเพียงแก้อสมการดิสคริมิแนนต์ $\\Delta < 0$',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'ตั้งเงื่อนไข $\\Delta = b^2 - 4ac < 0$',
            explanationTh: 'แทน $a = 1, b = m - 1, c = m + 2$',
            mathLatex: '(m - 1)^2 - 4(1)(m + 2) < 0',
          },
          {
            stepNumber: 2,
            titleTh: 'กระจายและจัดรูปอสมการกำลังสองของ $m$',
            explanationTh: 'รวมพจน์ที่คล้ายกันแล้วแยกตัวประกอบ',
            mathLatex: 'm^2 - 2m + 1 - 4m - 8 < 0 \\iff m^2 - 6m - 7 < 0 \\iff (m - 7)(m + 1) < 0',
          },
          {
            stepNumber: 3,
            titleTh: 'สรุปช่วงคำตอบของ $m$',
            explanationTh: 'รากของ $(m-7)(m+1)=0$ คือ $-1$ และ $7$ อสมการน้อยกว่า $0$ เลือกช่วงเปิดระหว่างราก',
            mathLatex: 'm \\in (-1, 7)',
          },
        ],
        finalAnswerLatex: '(-1, 7)',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-quad-disc-1',
        promptTh: 'ถ้า $\\alpha, \\beta$ เป็นรากของสมการ $2x^2 - 6x + 5 = 0$ ค่าของ $\\alpha^2 + \\beta^2$ เท่ากับข้อใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$4$' },
          { id: '2', labelTh: '$9$' },
          { id: '3', labelTh: '$14$' },
          { id: '4', labelTh: '$-1$' },
        ],
        correctOptionId: '1',
        explanationTh:
          'จากเวียตได้ $\\alpha + \\beta = \\frac{6}{2} = 3$ และ $\\alpha\\beta = \\frac{5}{2}$ ดังนั้น $\\alpha^2 + \\beta^2 = 3^2 - 2\\left(\\frac{5}{2}\\right) = 9 - 5 = 4$',
      },
    ],
    formulaCards: [
      {
        id: 'quad-discriminant-vieta',
        topicId: 'functions-quadratic',
        subtopicId: 'quadratic-discriminant-roots',
        examTrack: 'both',
        titleTh: 'สูตรคำตอบกำลังสอง ดิสคริมิแนนต์ และความสัมพันธ์เวียต',
        latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a},\\qquad \\alpha + \\beta = -\\frac{b}{a},\\quad \\alpha\\beta = \\frac{c}{a}',
        variablesTh: [
          '$\\Delta = b^2 - 4ac$ ระบุชนิดของรากสมการ',
          '$\\alpha, \\beta$ คือรากทั้งสองของสมการ $ax^2 + bx + c = 0$',
        ],
        conditionTh: 'ใช้เมื่อ $a \\neq 0$',
        relatedLabId: 'lab-quadratic',
        relatedLabPresetId: 'no-real-roots',
        keywords: ['ดิสคริมิแนนต์', 'เวียต', 'discriminant', 'vieta', 'รากสมการ'],
      },
    ],
    embeddedLab: {
      labId: 'lab-quadratic',
      presetId: 'double-root',
      captionTh: 'ทดลองสลับ Preset รากจริง 2 ค่า, รากซ้ำ ($\\Delta = 0$) และไม่มีรากจริง ($\\Delta < 0$)',
    },
    keywords: ['ดิสคริมิแนนต์', 'รากสมการ', 'discriminant', 'vieta', 'พาราโบลา'],
  },
  {
    id: 'quadratic-domain-range-apps',
    topicId: 'functions-quadratic',
    order: 3,
    titleTh: 'โดเมน เรนจ์ บนช่วงจำกัด และโจทย์ประยุกต์ค่าสูงสุด-ต่ำสุด',
    titleEn: 'Restricted Domain, Range & Optimization Applications',
    readTimeMin: 8,
    examTrack: 'both',
    examWeightBadgeTh: 'โจทย์ประยุกต์ยอดฮิตใน A-Level คณิต 1 & 2',
    learningObjectivesTh: [
      'หาค่าสูงสุดและค่าต่ำสุดของฟังก์ชันกำลังสองเมื่อกำหนดโดเมนเป็นช่วงปิด $[p, q]$ ได้อย่างแม่นยำ',
      'สร้างฟังก์ชันกำลังสองจากโจทย์ปัญหารายได้ กำไร หรือพื้นที่สี่เหลี่ยม และหาจุดที่ให้ค่าสูงสุดได้',
      'ตรวจสอบเงื่อนไขโดเมนตามบริบทจริงของโจทย์ (เช่น ความยาวและจำนวนสินค้าต้องเป็นบวก)',
    ],
    sections: [
      {
        id: 'restricted-domain',
        headingTh: 'การหาเรนจ์บนโดเมนจำกัด $x \\in [p, q]$',
        blocks: [
          {
            type: 'paragraph',
            content:
              'เมื่อโดเมนไม่ได้เป็น $\\mathbb{R}$ แต่ถูกจำกัดให้อยู่ในช่วงปิด $[p, q]$ เรา **ไม่สามารถตอบ $k$ เป็นค่าต่ำสุด/สูงสุดได้ทันที** ต้องตรวจสอบก่อนว่าแกนสมมาตร $h$ ตกอยู่ในช่วง $[p, q]$ หรือไม่',
          },
          {
            type: 'bullet_list',
            items: [
              '**กรณีที่ 1 ($p \\le h \\le q$):** จุดยอดอยู่ในช่วง! ให้เปรียบเทียบ $f(p), f(h), f(q)$ ค่าที่น้อยที่สุดและมากที่สุดจะเป็นขอบของเรนจ์',
              '**กรณีที่ 2 ($h < p$ หรือ $h > q$):** จุดยอดอยู่นอกช่วง! ฟังก์ชันจะเพิ่มหรือลดทางเดียวบน $[p, q]$ จึงเปรียบเทียบเฉพาะปลายช่วง $f(p)$ และ $f(q)$ เท่านั้น',
            ],
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'กับดักช่วงจำกัดที่นักเรียนพลาดมากที่สุด',
            content:
              'ข้อสอบ A-Level มักตั้งช่วง $[p, q]$ ที่ **ไม่ครอบคลุม $h$** (เช่น จุดยอดที่ $h = 1$ แต่ถามช่วง $x \\in [2, 5]$) เพื่อหลอกคนที่รีบตอบ $k = f(1)$ โดยไม่ตรวจโดเมน',
          },
        ],
      },
      {
        id: 'optimization-models',
        headingTh: 'การสร้างแบบจำลองโจทย์ประยุกต์รายได้และพื้นที่',
        blocks: [
          {
            type: 'paragraph',
            content:
              'โจทย์ประยุกต์ที่พบบ่อยใน A-Level คณิต 2 คือการตั้งราคาขายสินค้าหรือการล้อมรั้ว ซึ่งมักเขียนอยู่ในรูปผลคูณของนิพจน์เชิงเส้น $2$ พจน์ที่มีรากชัดเจน',
          },
          {
            type: 'display_math',
            latex: 'R(x) = (P_0 + \\Delta P \\cdot x)(Q_0 - \\Delta Q \\cdot x)',
            label: 'แบบจำลองรายได้ = ราคาต่อหน่วย × ปริมาณขาย',
          },
          {
            type: 'paragraph',
            content:
              'ข้อดีของรูปแยกตัวประกอบ $R(x) = a(x - r_1)(x - r_2)$ คือเราได้ตำแหน่งจุดสูงสุดทันทีจากค่าเฉลี่ยของรากทั้งสอง $h = \\frac{r_1 + r_2}{2}$ โดยไม่ต้องเสียเวลากระจายพหุนาม!',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-quad-app-1',
        titleTh: 'หาเรนจ์ของฟังก์ชันกำลังสองบนช่วงจำกัดและโจทย์รายได้สูงสุด',
        difficulty: 'medium',
        problemTh:
          'ร้านขายน้ำผลไม้ขายราคาแก้วละ $40$ บาท ขายได้วันละ $120$ แก้ว หากขึ้นราคาทุกๆ $5$ บาท ยอดขายจะลดลง $10$ แก้ว จงหาราคาขายต่อแก้วที่ทำให้ได้รายได้สูงสุด และรายได้สูงสุดนั้นเป็นกี่บาท',
        strategyTh: 'สมมติให้ขึ้นราคา $x$ ครั้ง แล้วเขียนรายได้เป็นรูปแยกตัวประกอบเพื่อหาจุดกึ่งกลางระหว่างรากทั้งสอง',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'สร้างฟังก์ชันรายได้ $R(x)$',
            explanationTh: 'ราคาใหม่คือ $40 + 5x$ บาท และจำนวนที่ขายได้คือ $120 - 10x$ แก้ว',
            mathLatex: 'R(x) = (40 + 5x)(120 - 10x) = 50(8 + x)(12 - x)',
          },
          {
            stepNumber: 2,
            titleTh: 'หาจุดยอดจากค่าเฉลี่ยของราก',
            explanationTh: 'รากของ $R(x) = 0$ คือ $x = -8$ และ $x = 12$ ดังนั้นจุดสูงสุดอยู่ที่ค่ากึ่งกลาง',
            mathLatex: 'h = \\frac{-8 + 12}{2} = 2',
          },
          {
            stepNumber: 3,
            titleTh: 'คำนวณราคาขายและรายได้สูงสุด',
            explanationTh: 'เมื่อ $x = 2$ ราคาต่อแก้วคือ $40 + 5(2) = 50$ บาท และขายได้ $120 - 10(2) = 100$ แก้ว',
            mathLatex: 'R(2) = 50 \\times 100 = 5{,}000\\text{ บาท}',
          },
        ],
        finalAnswerLatex: '\\text{ราคา } 50\\text{ บาท/แก้ว},\\; \\text{รายได้สูงสุด } 5{,}000\\text{ บาท}',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-quad-app-1',
        promptTh: 'กำหนดให้ $f(x) = (x - 1)^2 + 3$ เมื่อโดเมนคือ $x \\in [2, 5]$ ค่าต่ำสุดของ $f$ บนช่วงนี้เท่ากับเท่าใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$3$' },
          { id: '2', labelTh: '$4$' },
          { id: '3', labelTh: '$12$' },
          { id: '4', labelTh: '$19$' },
        ],
        correctOptionId: '2',
        explanationTh:
          'จุดยอดอยู่ที่ $x = 1$ ซึ่ง **ไม่อยู่ในช่วง $[2, 5]$** บนช่วง $[2, 5]$ กราฟเป็นฟังก์ชันเพิ่มตลอด ดังนั้นค่าต่ำสุดอยู่ที่ปลายซ้าย $f(2) = (2-1)^2 + 3 = 4$',
      },
    ],
    formulaCards: [
      {
        id: 'quad-factored-midpoint',
        topicId: 'functions-quadratic',
        subtopicId: 'quadratic-domain-range-apps',
        examTrack: 'both',
        titleTh: 'จุดยอดจากรูปแยกตัวประกอบ',
        latex: '\\begin{gathered} f(x) = a(x - r_1)(x - r_2) \\\\[4pt] h = \\frac{r_1 + r_2}{2},\\quad k = f(h) \\end{gathered}',
        variablesTh: [
          '$r_1, r_2$ คือรากของสมการ $f(x) = 0$',
          'เหมาะอย่างยิ่งกับโจทย์ประยุกต์รายได้และพื้นที่ที่อยู่ในรูปผลคูณอยู่แล้ว',
        ],
        relatedLabId: 'lab-quadratic',
        relatedLabPresetId: 'two-roots',
        keywords: ['โดเมน', 'เรนจ์', 'ค่าสูงสุด', 'ค่าต่ำสุด', 'optimization'],
      },
    ],
    keywords: ['โดเมน', 'เรนจ์', 'ค่าสูงสุด', 'ค่าต่ำสุด', 'ช่วงจำกัด', 'quadratic optimization'],
  },
];
