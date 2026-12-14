import type { SubtopicNote } from '../../../types';

export const CALCULUS_NOTES: readonly SubtopicNote[] = [
  {
    id: 'calculus-limits-continuity',
    topicId: 'calculus',
    order: 1,
    titleTh: 'ลิมิตของฟังก์ชัน รูปแบบไม่กำหนด $0/0$ และความต่อเนื่อง',
    titleEn: 'Limits, Indeterminate Forms 0/0 & Continuity',
    readTimeMin: 8,
    examTrack: 'math1',
    examWeightBadgeTh: 'ออกสอบสม่ำเสมอ 1 ข้อใน A-Level คณิต 1',
    learningObjectivesTh: [
      'ตรวจสอบการมีอยู่ของลิมิตจากลิมิตซ้าย $\\lim_{x\\to a^-} f(x)$ และลิมิตขวา $\\lim_{x\\to a^+} f(x)$ ได้แม่นยำ',
      'กำจัดรูปแบบไม่กำหนด $\\frac{0}{0}$ ด้วยการแยกตัวประกอบและการคูณด้วยสังยุค (Conjugate)',
      'ตรวจสอบเงื่อนไขความต่อเนื่องทั้ง $3$ ข้อของฟังก์ชันที่จุด $x = a$ โดยเฉพาะฟังก์ชันแบ่งช่วง (Piecewise)',
    ],
    sections: [
      {
        id: 'limits-indeterminate',
        headingTh: 'เทคนิคหาลิมิตเมื่อแทนค่าตรงได้ $\\frac{0}{0}$',
        blocks: [
          {
            type: 'paragraph',
            content:
              'เมื่อแทนค่า $x = a$ ลงในเศษส่วนแล้วได้ $\\frac{0}{0}$ หมายความว่าทั้งเศษและส่วนมีตัวประกอบร่วม $(x - a)$ ซ่อนอยู่ ห้ามสรุปว่าลิมิตหาค่าไม่ได้ทันที ต้องจัดรูปตัดตัวประกอบร่วมออกก่อน',
          },
          {
            type: 'bullet_list',
            items: [
              '**พหุนาม:** แยกตัวประกอบเศษและส่วนแล้วตัด $(x - a)$ ทิ้ง',
              '**ติดรากที่สอง:** คูณทั้งเศษและส่วนด้วยสังยุค (Conjugate) เช่น $\\sqrt{x+3} - 2$ คูณด้วย $\\sqrt{x+3} + 2$',
              '**ฟังก์ชันค่าสัมบูรณ์ $|x - a|$:** แยกพิจารณาด้านซ้าย ($x < a$ แทนด้วย $-(x-a)$) และด้านขวา ($x > a$ แทนด้วย $+(x-a)$)',
            ],
          },
        ],
      },
      {
        id: 'continuity-three-conditions',
        headingTh: 'เงื่อนไขความต่อเนื่องของฟังก์ชัน ณ จุด $x = a$',
        blocks: [
          {
            type: 'display_math',
            latex: 'f\\text{ ต่อเนื่องที่ } x = a \\iff \\text{1) } f(a)\\text{ หาค่าได้},\\; \\text{2) } \\lim_{x\\to a^-} f(x) = \\lim_{x\\to a^+} f(x),\\; \\text{3) } \\lim_{x\\to a} f(x) = f(a)',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'ลัดคิดโจทย์ฟังก์ชันแบ่งช่วงหาค่าคงตัว $a, b$',
            content:
              'หากโจทย์บอกว่าฟังก์ชันแบ่งช่วงต่อเนื่องที่รอยต่อ $x = c$ ให้ตั้งสมการ "สูตรซ้ายที่ $c$ = สูตรขวาที่ $c$ = ค่า $f(c)$" ทันที (และถ้าโจทย์บอกว่าหาอนุพันธ์ได้ที่ $c$ ด้วย ให้ตั้ง "อนุพันธ์ซ้าย = อนุพันธ์ขวา" เพิ่มอีกสมการ)',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-calc-limit-1',
        titleTh: 'หาลิมิตรูปแบบ $0/0$ ที่มีรากที่สองด้วยสังยุค',
        difficulty: 'medium',
        problemTh: 'จงหาค่าของ $\\lim_{x \\to 1} \\frac{\\sqrt{x + 3} - 2}{x^2 - 1}$',
        strategyTh: 'แทน $x = 1$ ได้ $\\frac{0}{0}$ จึงคูณด้วยสังยุค $\\sqrt{x + 3} + 2$ และแยกตัวประกอบตัวส่วน $x^2 - 1$',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'คูณเศษและส่วนด้วยสังยุคของตัวเศษ',
            explanationTh: 'ใช้ผลต่างกำลังสอง $(\\sqrt{x+3}-2)(\\sqrt{x+3}+2) = (x+3) - 4 = x - 1$',
            mathLatex: '\\lim_{x \\to 1} \\frac{(x - 1)}{(x - 1)(x + 1)(\\sqrt{x + 3} + 2)}',
          },
          {
            stepNumber: 2,
            titleTh: 'ตัดตัวประกอบร่วม $(x - 1)$ แล้วแทนค่า $x = 1$',
            explanationTh: 'เมื่อ $x \\to 1$ ($x \\neq 1$) สามารถตัด $(x - 1)$ ได้อย่างสมบูรณ์',
            mathLatex: '\\lim_{x \\to 1} \\frac{1}{(x + 1)(\\sqrt{x + 3} + 2)} = \\frac{1}{(2)(2 + 2)} = \\frac{1}{8}',
          },
        ],
        finalAnswerLatex: '\\frac{1}{8}',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-calc-limit-1',
        promptTh: 'ค่าของ $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$ เท่ากับเท่าใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$0$' },
          { id: '2', labelTh: '$3$' },
          { id: '3', labelTh: '$6$' },
          { id: '4', labelTh: 'หาค่าไม่ได้' },
        ],
        correctOptionId: '3',
        explanationTh:
          'แยกตัวประกอบได้ $\\frac{(x-3)(x+3)}{x-3} = x + 3$ (สำหรับ $x \\neq 3$) เมื่อ $x \\to 3$ จึงได้ลิมิตเท่ากับ $3 + 3 = 6$',
      },
    ],
    formulaCards: [
      {
        id: 'calc-limit-continuity',
        topicId: 'calculus',
        subtopicId: 'calculus-limits-continuity',
        examTrack: 'math1',
        titleTh: 'เงื่อนไขการมีลิมิตและความต่อเนื่อง',
        latex: '\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = f(a)',
        variablesTh: [
          'ลิมิตซ้ายและลิมิตขวาต้องเท่ากันและเป็นจำนวนจริงจำกัด',
          'ค่าลิมิตต้องเท่ากับค่าของฟังก์ชัน $f(a)$ จึงจะต่อเนื่องที่ $x = a$',
        ],
        relatedLabId: 'lab-calculus',
        relatedLabPresetId: 'cubic-tangent',
        keywords: ['ลิมิต', 'ความต่อเนื่อง', 'limit', 'continuity', 'แคลคูลัส'],
      },
    ],
    keywords: ['ลิมิต', 'ความต่อเนื่อง', 'สังยุค', 'limit', 'continuity', 'calculus'],
  },
  {
    id: 'derivatives-tangent',
    topicId: 'calculus',
    order: 2,
    titleTh: 'อนุพันธ์ เส้นสัมผัส ความชัน และค่าสุดขีดสัมพัทธ์',
    titleEn: 'Derivatives, Tangent Lines & Local Extrema',
    readTimeMin: 9,
    examTrack: 'math1',
    examWeightBadgeTh: 'บททำคะแนนหลักของแคลคูลัส A-Level คณิต 1',
    learningObjectivesTh: [
      'เข้าใจความหมายเชิงเรขาคณิตของอนุพันธ์ (ดิฟ) ในฐานะลิมิตของความชันเส้นตัดโค้งเมื่อ $h \\to 0$',
      'ใช้กฎยกกำลัง กฎผลคูณ กฎผลหาร และกฎลูกโซ่หาอนุพันธ์และสมการเส้นสัมผัสเส้นโค้งได้อย่างรวดเร็ว',
      'หาช่วงฟังก์ชันเพิ่ม-ลด จุดวิกฤต ($f\'(x) = 0$) และจำแนกค่าสูงสุด-ต่ำสุดสัมพัทธ์ด้วยอนุพันธ์อันดับที่ $1$ และ $2$',
    ],
    sections: [
      {
        id: 'derivative-definition-rules',
        headingTh: 'นิยามอนุพันธ์ (ดิฟ) และสูตรพื้นฐานที่ต้องแม่น',
        blocks: [
          {
            type: 'paragraph',
            content:
              'อนุพันธ์ของฟังก์ชัน $f$ ที่จุด $x_0$ คือลิมิตของความชันเส้นตัดโค้ง (Secant Line) ระหว่าง $(x_0, f(x_0))$ กับ $(x_0 + h, f(x_0 + h))$ เมื่อระยะห่าง $h$ ลู่เข้าใกล้ $0$ ซึ่งเป็นความชันของเส้นสัมผัส (Tangent Line) พอดี',
          },
          {
            type: 'display_math',
            latex: 'f\'(x_0) = \\lim_{h \\to 0} \\frac{f(x_0 + h) - f(x_0)}{h},\\qquad \\frac{d}{dx}(x^n) = nx^{n-1}',
          },
          {
            type: 'bullet_list',
            items: [
              '**กฎผลคูณ:** $(uv)\' = u\'v + uv\'$',
              '**กฎผลหาร:** $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}$',
              '**กฎลูกโซ่ (Chain Rule):** $\\frac{d}{dx}f(g(x)) = f\'(g(x)) \\cdot g\'(x)$',
              '**สมการเส้นสัมผัสที่จุด $(x_0, y_0)$:** $y - y_0 = f\'(x_0)(x - x_0)$',
            ],
          },
        ],
      },
      {
        id: 'extrema-critical-points',
        headingTh: 'ฟังก์ชันเพิ่ม-ลด จุดวิกฤต และค่าสูงสุด-ต่ำสุดสัมพัทธ์',
        blocks: [
          {
            type: 'comparison_table',
            headersTh: ['เงื่อนไขของอนุพันธ์', 'พฤติกรรมของกราฟ $y = f(x)$', 'การทดสอบด้วย $f\'\'(c)$ (เมื่อ $f\'(c) = 0$)'],
            rows: [
              ['$f\'(x) > 0$', 'ฟังก์ชันเพิ่ม (กราฟพุ่งขึ้นจากซ้ายไปขวา)', '—'],
              ['$f\'(x) < 0$', 'ฟังก์ชันลด (กราฟดิ่งลงจากซ้ายไปขวา)', '—'],
              ['$f\'(c) = 0$ และ $f\'\'(c) > 0$', 'จุดต่ำสุดสัมพัทธ์ (กราฟหงาย)', 'ค่าต่ำสุดสัมพัทธ์คือ $f(c)$'],
              ['$f\'(c) = 0$ และ $f\'\'(c) < 0$', 'จุดสูงสุดสัมพัทธ์ (กราฟคว่ำ)', 'ค่าสูงสุดสัมพัทธ์คือ $f(c)$'],
            ],
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'ระวังคำว่า "ค่าสุดขีดสัมพัทธ์" กับ "ค่าสุดขีดสัมบูรณ์บนช่วงปิด $[a, b]$"',
            content:
              'หากโจทย์ถามค่าสูงสุดหรือต่ำสุด **บนช่วงปิด $[a, b]$** ต้องนำค่าของฟังก์ชันที่จุดปลายช่วง $f(a), f(b)$ มาเปรียบเทียบกับค่าที่จุดวิกฤต $f(c)$ ทุกจุดภายในช่วงด้วยเสมอ!',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-calc-deriv-1',
        titleTh: 'หาความชันเส้นสัมผัสและจุดต่ำสุดสัมพัทธ์ของ $f(x) = x^3 - 3x$',
        difficulty: 'medium',
        problemTh: 'กำหนดให้ $f(x) = x^3 - 3x$ จงหาสมการเส้นสัมผัสกราฟที่จุด $x_0 = 2$ และหาพิกัดของจุดสูงสุด-ต่ำสุดสัมพัทธ์ทั้งหมด',
        strategyTh: 'หาอนุพันธ์ $f\'(x) = 3x^2 - 3$ เพื่อหาทั้งความชันที่ $x_0 = 2$ และแก้ $f\'(x) = 0$ เพื่อหาจุดวิกฤต',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'หาอนุพันธ์อันดับหนึ่งและอันดับสอง',
            explanationTh: 'ดิฟทีละพจน์ด้วยกฎยกกำลัง',
            mathLatex: 'f\'(x) = 3x^2 - 3,\\qquad f\'\'(x) = 6x',
          },
          {
            stepNumber: 2,
            titleTh: 'หาสมการเส้นสัมผัสที่ $x_0 = 2$',
            explanationTh: 'คำนวณพิกัดจุดสัมผัส $f(2) = 8 - 6 = 2$ และความชัน $f\'(2) = 3(4) - 3 = 9$',
            mathLatex: 'y - 2 = 9(x - 2) \\iff y = 9x - 16',
          },
          {
            stepNumber: 3,
            titleTh: 'หาจุดวิกฤตและทดสอบด้วยอนุพันธ์อันดับสอง',
            explanationTh: 'แก้ $3x^2 - 3 = 0$ ได้ $x = -1, 1$ แล้วแทนใน $f\'\'(x) = 6x$',
            mathLatex: 'f\'\'(-1) = -6 < 0 \\;(\\text{สูงสุดสัมพัทธ์ที่ } (-1, 2)),\\qquad f\'\'(1) = 6 > 0 \\;(\\text{ต่ำสุดสัมพัทธ์ที่ } (1, -2))',
          },
        ],
        finalAnswerLatex: '\\text{เส้นสัมผัส } y = 9x - 16,\\quad \\text{สูงสุด } (-1, 2),\\; \\text{ต่ำสุด } (1, -2)',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-calc-deriv-1',
        promptTh: 'ความชันของเส้นสัมผัสกราฟ $f(x) = x^3 - 3x$ ณ จุดที่ $x = 2$ มีค่าเท่ากับเท่าใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$2$' },
          { id: '2', labelTh: '$6$' },
          { id: '3', labelTh: '$9$' },
          { id: '4', labelTh: '$12$' },
        ],
        correctOptionId: '3',
        explanationTh: 'อนุพันธ์คือ $f\'(x) = 3x^2 - 3$ แทน $x = 2$ จะได้ $f\'(2) = 3(2)^2 - 3 = 12 - 3 = 9$',
      },
    ],
    formulaCards: [
      {
        id: 'calc-derivative-tangent',
        topicId: 'calculus',
        subtopicId: 'derivatives-tangent',
        examTrack: 'math1',
        titleTh: 'สูตรอนุพันธ์พื้นฐานและสมการเส้นสัมผัส',
        latex: '\\frac{d}{dx}(x^n) = nx^{n-1},\\qquad y - f(x_0) = f\'(x_0)(x - x_0)',
        variablesTh: [
          '$f\'(x_0)$ คือความชันของเส้นสัมผัสเส้นโค้งที่จุด $(x_0, f(x_0))$',
          'จุดวิกฤตเกิดเมื่อ $f\'(x_0) = 0$ หรือหาอนุพันธ์ไม่ได้',
        ],
        relatedLabId: 'lab-calculus',
        relatedLabPresetId: 'cubic-tangent',
        keywords: ['อนุพันธ์', 'ดิฟ', 'เส้นสัมผัส', 'ความชัน', 'derivative', 'tangent'],
      },
    ],
    embeddedLab: {
      labId: 'lab-calculus',
      presetId: 'cubic-tangent',
      captionTh: 'เลื่อนจุด $x_0$ และลดค่า $h \\to 0$ เพื่อสังเกตความชันเส้นตัดโค้งลู่เข้าสู่อนุพันธ์ $f\'(x_0)$ พร้อมสมการเส้นสัมผัส',
    },
    keywords: ['อนุพันธ์', 'ดิฟ', 'เส้นสัมผัส', 'ค่าสูงสุดต่ำสุด', 'derivative', 'tangent', 'calculus'],
  },
  {
    id: 'definite-integrals-area',
    topicId: 'calculus',
    order: 3,
    titleTh: 'ปริพันธ์จำกัดเขต ทฤษฎีบทหลักมูล และพื้นที่ปิดล้อม',
    titleEn: 'Definite Integrals, Fundamental Theorem & Enclosed Area',
    readTimeMin: 9,
    examTrack: 'math1',
    examWeightBadgeTh: 'ออกสอบบ่อย 1–2 ข้อ (เน้นแยกปริพันธ์มีเครื่องหมายกับพื้นที่จริง)',
    learningObjectivesTh: [
      'หาปฏิยานุพันธ์และคำนวณปริพันธ์จำกัดเขตด้วยทฤษฎีบทหลักมูลของแคลคูลัส $\\int_a^b f(x)\\,dx = F(b) - F(a)$',
      'แยกแยะ **ปริพันธ์จำกัดเขตที่มีเครื่องหมาย (Signed Integral)** ออกจาก **พื้นที่เรขาคณิตปิดล้อม ($\\ge 0$)** เมื่อกราฟอยู่ใต้แกน $x$',
      'เข้าใจความเชื่อมโยงระหว่างผลบวกรีมันน์ (Riemann Sum) กับพื้นที่ใต้เส้นโค้งเมื่อจำนวนแท่ง $n \\to \\infty$',
    ],
    sections: [
      {
        id: 'ftc-integral-rules',
        headingTh: 'ทฤษฎีบทหลักมูลของแคลคูลัสและสมบัติปริพันธ์จำกัดเขต',
        blocks: [
          {
            type: 'display_math',
            latex: '\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C\\;(n \\neq -1),\\qquad \\int_a^b f(x)\\,dx = F(b) - F(a)',
            label: 'โดยที่ $F\'(x) = f(x)$',
          },
          {
            type: 'bullet_list',
            items: [
              '**สลับขอบเขตเครื่องหมายกลับ:** $\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$ และ $\\int_a^a f(x)\\,dx = 0$',
              '**แยกช่วงการอินทิเกรต:** $\\int_a^c f(x)\\,dx + \\int_c^b f(x)\\,dx = \\int_a^b f(x)\\,dx$',
              '**อนุพันธ์ของปริพันธ์:** $\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$',
            ],
          },
        ],
      },
      {
        id: 'signed-vs-geometric-area',
        headingTh: 'ปริพันธ์มีเครื่องหมาย เทียบกับ พื้นที่ปิดล้อมด้วยเส้นโค้ง',
        blocks: [
          {
            type: 'paragraph',
            content:
              'เมื่อกราฟ $y = f(x)$ ตัดแกน $x$ ภายในช่วง $[a, b]$ ส่วนที่อยู่ใต้แกน $x$ ($f(x) < 0$) จะให้ค่าปริพันธ์เป็น **ลบ** ดังนั้นหากโจทย์ถาม "พื้นที่ปิดล้อม" ต้องแบ่งช่วงที่จุดตัดแกน $x$ แล้วใส่ค่าสัมบูรณ์ (หรือติดลบหน้าส่วนที่อยู่ใต้แกน)',
          },
          {
            type: 'display_math',
            latex: '\\text{พื้นที่เรขาคณิต} = \\int_a^b |f(x)|\\,dx,\\qquad \\text{พื้นที่ระหว่าง 2 เส้นโค้ง} = \\int_a^b \\bigl(f_{\\text{บน}}(x) - f_{\\text{ล่าง}}(x)\\bigr)\\,dx',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'จุดพลาดอันดับ 1 ในโจทย์พื้นที่ใต้กราฟ!',
            content:
              'ก่อนคำนวณพื้นที่ปิดล้อมบน $[a, b]$ ให้แก้สมการ $f(x) = 0$ เพื่อหาจุดตัดแกน $x$ ภายในช่วง $(a, b)$ เสมอ! เช่น $f(x) = x^3 - 3x$ บน $[-1, 2]$ ตัดแกน $x$ ที่ $0$ และ $\\sqrt{3}$ ทำให้ปริพันธ์ได้ $-0.75$ แต่พื้นที่จริงคือ $3.75$',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-calc-int-1',
        titleTh: 'คำนวณพื้นที่ปิดล้อมของกราฟที่ตัดแกน $x$',
        difficulty: 'medium',
        problemTh: 'จงหาพื้นที่ที่ปิดล้อมด้วยเส้นโค้ง $y = x^2 - 4$ กับแกน $x$ ตั้งแต่ $x = 0$ ถึง $x = 3$',
        strategyTh: 'หาจุดตัดแกน $x$ ในช่วง $(0, 3)$ จะพบว่าตัดที่ $x = 2$ จึงแบ่งอินทิเกรตเป็นช่วง $[0, 2]$ (ใต้แกน $x$) และ $[2, 3]$ (เหนือแกน $x$)',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'ตรวจสอบเครื่องหมายของ $y = x^2 - 4$ บน $[0, 3]$',
            explanationTh: 'แก้ $x^2 - 4 = 0$ ได้จุดตัดใน $(0, 3)$ คือ $x = 2$ โดยบน $[0, 2]$ ค่า $y \\le 0$ และบน $[2, 3]$ ค่า $y \\ge 0$',
            mathLatex: 'A = -\\int_0^2 (x^2 - 4)\\,dx + \\int_2^3 (x^2 - 4)\\,dx',
          },
          {
            stepNumber: 2,
            titleTh: 'หาปฏิยานุพันธ์ $F(x) = \\frac{x^3}{3} - 4x$ แล้วแทนขอบเขต',
            explanationTh: 'คำนวณค่า $F(0) = 0$, $F(2) = \\frac{8}{3} - 8 = -\\frac{16}{3}$, $F(3) = 9 - 12 = -3$',
            mathLatex: 'A_1 = -\\bigl(F(2) - F(0)\\bigr) = \\frac{16}{3},\\qquad A_2 = F(3) - F(2) = -3 - \\left(-\\frac{16}{3}\\right) = \\frac{7}{3}',
          },
          {
            stepNumber: 3,
            titleTh: 'รวมพื้นที่ทั้งสองส่วน',
            explanationTh: 'บวกพื้นที่บวกทั้งสองช่วงเข้าด้วยกัน',
            mathLatex: 'A = \\frac{16}{3} + \\frac{7}{3} = \\frac{23}{3}',
          },
        ],
        finalAnswerLatex: '\\frac{23}{3}',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-calc-int-1',
        promptTh: 'ค่าของปริพันธ์จำกัดเขต $\\int_0^3 x^2\\,dx$ เท่ากับเท่าใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$3$' },
          { id: '2', labelTh: '$6$' },
          { id: '3', labelTh: '$9$' },
          { id: '4', labelTh: '$27$' },
        ],
        correctOptionId: '3',
        explanationTh:
          'หาปฏิยานุพันธ์ได้ $\\left[\\frac{x^3}{3}\\right]_0^3 = \\frac{27}{3} - 0 = 9$',
      },
    ],
    formulaCards: [
      {
        id: 'calc-definite-integral',
        topicId: 'calculus',
        subtopicId: 'definite-integrals-area',
        examTrack: 'math1',
        titleTh: 'ทฤษฎีบทหลักมูลของแคลคูลัสและพื้นที่ปิดล้อม',
        latex: '\\int_a^b f(x)\\,dx = F(b) - F(a),\\qquad \\text{พื้นที่} = \\int_a^b |f(x)|\\,dx',
        variablesTh: [
          '$F(x)$ คือปฏิยานุพันธ์ของ $f(x)$ ($F\'(x) = f(x)$)',
          'หากกราฟอยู่ใต้แกน $x$ ต้องใส่ค่าสัมบูรณ์เพื่อคำนวณพื้นที่เรขาคณิต',
        ],
        relatedLabId: 'lab-calculus',
        relatedLabPresetId: 'signed-area',
        keywords: ['อินทิกรัล', 'ปริพันธ์', 'พื้นที่ใต้กราฟ', 'integral', 'riemann', 'area'],
      },
    ],
    embeddedLab: {
      labId: 'lab-calculus',
      presetId: 'signed-area',
      captionTh: 'เปรียบเทียบผลบวกรีมันน์ ปริพันธ์มีเครื่องหมาย ($-0.75$) และพื้นที่เรขาคณิต ($3.75$) ของ $x^3 - 3x$ บน $[-1, 2]$',
    },
    keywords: ['อินทิกรัล', 'ปริพันธ์', 'อินทิเกรต', 'พื้นที่ใต้กราฟ', 'integral', 'riemann'],
  },
];
