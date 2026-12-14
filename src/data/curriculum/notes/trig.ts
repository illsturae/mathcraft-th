import type { SubtopicNote } from '../../../types';

export const TRIG_NOTES: readonly SubtopicNote[] = [
  {
    id: 'unit-circle-trig',
    topicId: 'trig',
    order: 1,
    titleTh: 'วงกลมหนึ่งหน่วย มุมเรเดียน และกฎเครื่องหมาย ASTC',
    titleEn: 'Unit Circle, Radians & ASTC Quadrant Rules',
    readTimeMin: 8,
    examTrack: 'math1',
    examWeightBadgeTh: 'พื้นฐานจำเป็นสำหรับ A-Level คณิต 1',
    learningObjectivesTh: [
      'แปลงหน่วยมุมระหว่างองศาและเรเดียน ($180^\\circ = \\pi\\text{ rad}$) ได้อย่างคล่องแคล่ว',
      'ระบุพิกัด $(\\cos\\theta, \\sin\\theta)$ บนวงกลมหนึ่งหน่วยและค่าแม่นตรงของมุมพิเศษทั้ง $17$ มุมในช่วง $0^\\circ\\text{–}360^\\circ$',
      'ใช้กฎ ASTC และมุมอ้างอิง (Reference Angle) หาค่าฟังก์ชันตรีโกณมิติในทุกจตุภาคและมุมติดลบได้โดยไม่ผิดเครื่องหมาย',
    ],
    sections: [
      {
        id: 'unit-circle-definition',
        headingTh: 'นิยามฟังก์ชันตรีโกณมิติบนวงกลมหนึ่งหน่วย',
        blocks: [
          {
            type: 'paragraph',
            content:
              'บนวงกลมหนึ่งหน่วย $x^2 + y^2 = 1$ เมื่อวัดความยาวส่วนโค้ง $\\theta$ เรเดียนจากจุด $(1, 0)$ ทวนเข็มนาฬิกา (มุมบวก) หรือตามเข็มนาฬิกา (มุมลบ) ไปยังจุดปลายส่วนโค้ง $P(x, y)$ จะนิยาม $\\cos\\theta = x$ และ $\\sin\\theta = y$',
          },
          {
            type: 'display_math',
            latex: '(\\cos\\theta,\\; \\sin\\theta) = (x, y),\\qquad \\sin^2\\theta + \\cos^2\\theta = 1,\\qquad \\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}\\;(\\cos\\theta \\neq 0)',
          },
          {
            type: 'comparison_table',
            headersTh: ['มุม $\\theta$ (องศา / เรเดียน)', '$\\sin\\theta$', '$\\cos\\theta$', '$\\tan\\theta$'],
            rows: [
              ['$0^\\circ$ ($0$)', '$0$', '$1$', '$0$'],
              ['$30^\\circ$ ($\\frac{\\pi}{6}$)', '$\\frac{1}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{\\sqrt{3}}{3}$'],
              ['$45^\\circ$ ($\\frac{\\pi}{4}$)', '$\\frac{\\sqrt{2}}{2}$', '$\\frac{\\sqrt{2}}{2}$', '$1$'],
              ['$60^\\circ$ ($\\frac{\\pi}{3}$)', '$\\frac{\\sqrt{3}}{2}$', '$\\frac{1}{2}$', '$\\sqrt{3}$'],
              ['$90^\\circ$ ($\\frac{\\pi}{2}$)', '$1$', '$0$', 'ไม่นิยาม (เส้นกำกับ)'],
            ],
          },
        ],
      },
      {
        id: 'astc-quadrants',
        headingTh: 'กฎ ASTC และฟังก์ชันคู่-คี่ (Even / Odd)',
        blocks: [
          {
            type: 'bullet_list',
            items: [
              '**จตุภาคที่ 1 (All):** $\\sin, \\cos, \\tan$ เป็นบวกทั้งหมด',
              '**จตุภาคที่ 2 (Sin):** เฉพาะ $\\sin$ (และ $\\csc$) เป็นบวก — มุมอ้างอิงคือ $\\pi - \\theta$',
              '**จตุภาคที่ 3 (Tan):** เฉพาะ $\\tan$ (และ $\\cot$) เป็นบวก — มุมอ้างอิงคือ $\\theta - \\pi$',
              '**จตุภาคที่ 4 (Cos):** เฉพาะ $\\cos$ (และ $\\sec$) เป็นบวก — มุมอ้างอิงคือ $2\\pi - \\theta$',
            ],
          },
          {
            type: 'display_math',
            latex: '\\sin(-\\theta) = -\\sin\\theta,\\qquad \\cos(-\\theta) = \\cos\\theta,\\qquad \\tan(-\\theta) = -\\tan\\theta',
            label: 'สมบัติมุมติดลบ (cos เป็นฟังก์ชันคู่, sin และ tan เป็นฟังก์ชันคี่)',
          },
        ],
      },
      {
        id: 'cofunction-reduction',
        headingTh: 'สูตรยุบมุมแกน $x$ (ไม่เปลี่ยนโคฟังก์ชัน) และแกน $y$ (เปลี่ยนโคฟังก์ชัน)',
        blocks: [
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'หลักจำ "นอนไม่เปลี่ยน ตั้งเปลี่ยน"',
            content:
              'หากยุบมุมเทียบแกนนอน ($n\\pi \\pm \\alpha$) ชื่อฟังก์ชันคงเดิม เช่น $\\sin(\\pi - \\alpha) = \\sin\\alpha$ แต่หากยุบมุมเทียบแกนตั้ง ($\\frac{\\pi}{2} \\pm \\alpha$ หรือ $\\frac{3\\pi}{2} \\pm \\alpha$) ให้สลับเป็นโคฟังก์ชัน ($\\sin \\leftrightarrow \\cos$, $\\tan \\leftrightarrow \\cot$) แล้วใส่เครื่องหมายตามจตุภาคของฟังก์ชันเดิม',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-trig-unit-1',
        titleTh: 'หาค่าแม่นตรงของนิพจน์ตรีโกณมิติจากมุมเกิน $2\\pi$ และมุมติดลบ',
        difficulty: 'easy',
        problemTh: 'จงหาค่าแม่นตรงของ $\\sin\\left(\\frac{13\\pi}{6}\\right) + \\cos\\left(-\\frac{5\\pi}{3}\\right) - \\tan\\left(\\frac{3\\pi}{4}\\right)$',
        strategyTh: 'ตัดรอบ $2\\pi$ ออก ใช้สมบัติมุมลบของ $\\cos$ และเช็กเครื่องหมายตามกฎ ASTC',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'ยุบมุมแต่ละพจน์ให้อยู่ในวงกลมรอบแรก',
            explanationTh: 'แยก $\\frac{13\\pi}{6} = 2\\pi + \\frac{\\pi}{6}$ และใช้ $\\cos(-\\theta) = \\cos\\theta$',
            mathLatex: '\\sin\\left(\\frac{13\\pi}{6}\\right) = \\sin\\left(\\frac{\\pi}{6}\\right) = \\frac{1}{2}',
          },
          {
            stepNumber: 2,
            titleTh: 'หาค่า $\\cos\\left(\\frac{5\\pi}{3}\\right)$ และ $\\tan\\left(\\frac{3\\pi}{4}\\right)$',
            explanationTh: '$\\frac{5\\pi}{3}$ อยู่ใน Q4 ($\\cos > 0$) ส่วน $\\frac{3\\pi}{4}$ อยู่ใน Q2 ($\\tan < 0$)',
            mathLatex: '\\cos\\left(\\frac{5\\pi}{3}\\right) = \\cos\\left(\\frac{\\pi}{3}\\right) = \\frac{1}{2},\\qquad \\tan\\left(\\frac{3\\pi}{4}\\right) = -\\tan\\left(\\frac{\\pi}{4}\\right) = -1',
          },
          {
            stepNumber: 3,
            titleTh: 'รวมค่าทั้งหมดอย่างระมัดระวังเรื่องเครื่องหมายลบ',
            explanationTh: 'ลบด้วย $(-1)$ กลายเป็น $+1$',
            mathLatex: '\\frac{1}{2} + \\frac{1}{2} - (-1) = 1 + 1 = 2',
          },
        ],
        finalAnswerLatex: '2',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-trig-unit-1',
        promptTh: 'ค่าของ $\\cos\\left(\\frac{5\\pi}{6}\\right) \\cdot \\sin\\left(\\frac{4\\pi}{3}\\right)$ เท่ากับข้อใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$-\\frac{3}{4}$' },
          { id: '2', labelTh: '$\\frac{3}{4}$' },
          { id: '3', labelTh: '$\\frac{\\sqrt{3}}{4}$' },
          { id: '4', labelTh: '$-\\frac{\\sqrt{3}}{4}$' },
        ],
        correctOptionId: '2',
        explanationTh:
          'มุม $\\frac{5\\pi}{6}$ อยู่ใน Q2 ได้ $\\cos\\left(\\frac{5\\pi}{6}\\right) = -\\frac{\\sqrt{3}}{2}$ และมุม $\\frac{4\\pi}{3}$ อยู่ใน Q3 ได้ $\\sin\\left(\\frac{4\\pi}{3}\\right) = -\\frac{\\sqrt{3}}{2}$ คูณกันได้ $\\frac{3}{4}$',
      },
    ],
    formulaCards: [
      {
        id: 'trig-pythagorean',
        topicId: 'trig',
        subtopicId: 'unit-circle-trig',
        examTrack: 'math1',
        titleTh: 'เอกลักษณ์พีทาโกรัสของตรีโกณมิติ',
        latex: '\\sin^2\\theta + \\cos^2\\theta = 1,\\qquad 1 + \\tan^2\\theta = \\sec^2\\theta,\\qquad 1 + \\cot^2\\theta = \\csc^2\\theta',
        variablesTh: [
          'สมการแรกเป็นจริงทุกจำนวนจริง $\\theta$',
          'สมการที่สองใช้เมื่อ $\\cos\\theta \\neq 0$ และสมการที่สามใช้เมื่อ $\\sin\\theta \\neq 0$',
        ],
        relatedLabId: 'lab-trig',
        relatedLabPresetId: 'q1-30',
        keywords: ['ตรีโกณมิติ', 'วงกลมหนึ่งหน่วย', 'sin', 'cos', 'tan', 'pythagorean'],
      },
    ],
    embeddedLab: {
      labId: 'lab-trig',
      presetId: 'q1-30',
      captionTh: 'หมุนจุดบนวงกลมหนึ่งหน่วยเพื่อสังเกตค่าแม่นตรงของ $\\sin\\theta, \\cos\\theta, \\tan\\theta$ และกราฟคลื่นพร้อมกัน',
    },
    keywords: ['วงกลมหนึ่งหน่วย', 'ตรีโกณมิติ', 'เรเดียน', 'unit circle', 'trig', 'astc'],
  },
  {
    id: 'trig-identities-equations',
    topicId: 'trig',
    order: 2,
    titleTh: 'เอกลักษณ์ผลบวก-ผลต่าง มุมสองเท่า และสมการตรีโกณมิติ',
    titleEn: 'Sum-Difference, Double-Angle Identities & Trig Equations',
    readTimeMin: 9,
    examTrack: 'math1',
    examWeightBadgeTh: 'หัวใจหลักของข้อสอบ A-Level คณิต 1 (1–2 ข้อ)',
    learningObjectivesTh: [
      'ใช้สูตรผลบวก-ผลต่างของมุม ($\\sin(A\\pm B), \\cos(A\\pm B), \\tan(A\\pm B)$) แปลงนิพจน์ได้แม่นยำ',
      'เลือกใช้สูตรมุมสองเท่าของ $\\cos 2A$ ทั้ง $3$ รูปแบบให้เหมาะกับการแก้สมการ',
      'แก้สมการตรีโกณมิติในช่วง $[0, 2\\pi)$ และตรวจสอบคำตอบที่ไม่ทำให้ตัวส่วนเป็นศูนย์',
    ],
    sections: [
      {
        id: 'sum-difference-formulas',
        headingTh: 'สูตรผลบวกและผลต่างของมุม',
        blocks: [
          {
            type: 'display_math',
            latex: '\\sin(A \\pm B) = \\sin A\\cos B \\pm \\cos A\\sin B',
          },
          {
            type: 'display_math',
            latex: '\\cos(A \\pm B) = \\cos A\\cos B \\mp \\sin A\\sin B',
          },
          {
            type: 'display_math',
            latex: '\\tan(A \\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A\\tan B}',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'จุดเช็กเครื่องหมาย $\\cos(A \\pm B)$',
            content:
              'สูตรของ $\\sin$ มีเครื่องหมาย **ตรงกัน** ($+$ ได้ $+$, $-$ ได้ $-$) ส่วนสูตรของ $\\cos$ มีเครื่องหมาย **ตรงข้ามกัน** ($+$ ได้ $-$, $-$ ได้ $+$) เสมอ',
          },
        ],
      },
      {
        id: 'double-angle-formulas',
        headingTh: 'สูตรมุมสองเท่า (Double-Angle Identities)',
        blocks: [
          {
            type: 'display_math',
            latex: '\\sin 2A = 2\\sin A\\cos A',
          },
          {
            type: 'display_math',
            latex: '\\cos 2A = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A',
            label: 'เลือกรูปที่เหลือฟังก์ชันชนิดเดียวกับพจน์อื่นในสมการ',
          },
          {
            type: 'display_math',
            latex: '\\tan 2A = \\frac{2\\tan A}{1 - \\tan^2 A}',
          },
        ],
      },
      {
        id: 'trig-equations',
        headingTh: 'กลยุทธ์แก้สมการตรีโกณมิติในช่วง $[0, 2\\pi)$',
        blocks: [
          {
            type: 'bullet_list',
            items: [
              '**รวมให้อยู่ในฟังก์ชันเดียวและมุมเดียว:** ใช้ $\\cos 2x = 1 - 2\\sin^2 x$ เมื่อสมการมี $\\sin x$ หรือใช้ $2\\cos^2 x - 1$ เมื่อมี $\\cos x$',
              '**ห้ามหารตัวแปรทิ้งโดยไม่แยกกรณี:** เช่น $2\\sin x\\cos x = \\sin x$ ต้องย้ายข้างดึงตัวร่วม $\\sin x(2\\cos x - 1) = 0$ เพื่อไม่ให้ราก $\\sin x = 0$ หายไป',
              '**ตรวจเงื่อนไขช่วงและตัวส่วน:** ตรวจสอบว่าคำตอบอยู่ในช่วงที่โจทย์กำหนดและไม่ทำให้ $\\tan x$ หรือตัวส่วนเป็น $0$',
            ],
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-trig-eq-1',
        titleTh: 'แก้สมการตรีโกณมิติด้วยสูตรมุมสองเท่าของโคไซน์',
        difficulty: 'medium',
        problemTh: 'จงหาผลบวกของคำตอบทั้งหมดของสมการ $\\cos 2x + 3\\sin x - 2 = 0$ ในช่วง $[0, 2\\pi)$',
        strategyTh: 'เปลี่ยน $\\cos 2x = 1 - 2\\sin^2 x$ เพื่อให้ทั้งสมการอยู่ในรูปพหุนามกำลังสองของ $\\sin x$',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'แปลง $\\cos 2x$ เป็นพจน์ของ $\\sin x$',
            explanationTh: 'แทน $\\cos 2x = 1 - 2\\sin^2 x$ ลงในสมการแล้วจัดรูป',
            mathLatex: '(1 - 2\\sin^2 x) + 3\\sin x - 2 = 0 \\iff 2\\sin^2 x - 3\\sin x + 1 = 0',
          },
          {
            stepNumber: 2,
            titleTh: 'แยกตัวประกอบหาค่า $\\sin x$',
            explanationTh: 'แยกเป็นสองวงเล็บของ $\\sin x$',
            mathLatex: '(2\\sin x - 1)(\\sin x - 1) = 0 \\implies \\sin x = \\frac{1}{2} \\text{ หรือ } \\sin x = 1',
          },
          {
            stepNumber: 3,
            titleTh: 'หามุมทั้งหมดในช่วง $[0, 2\\pi)$ แล้วหาผลบวก',
            explanationTh: 'ได้ $x = \\frac{\\pi}{6}, \\frac{5\\pi}{6}$ จาก $\\sin x = \\frac{1}{2}$ และ $x = \\frac{\\pi}{2}$ จาก $\\sin x = 1$',
            mathLatex: '\\frac{\\pi}{6} + \\frac{5\\pi}{6} + \\frac{\\pi}{2} = \\pi + \\frac{\\pi}{2} = \\frac{3\\pi}{2}',
          },
        ],
        finalAnswerLatex: '\\frac{3\\pi}{2}',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-trig-id-1',
        promptTh: 'ถ้า $\\sin A = \\frac{3}{5}$ โดยที่ $\\frac{\\pi}{2} < A < \\pi$ ค่าของ $\\sin 2A$ เท่ากับข้อใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$\\frac{24}{25}$' },
          { id: '2', labelTh: '$-\\frac{24}{25}$' },
          { id: '3', labelTh: '$-\\frac{12}{25}$' },
          { id: '4', labelTh: '$\\frac{7}{25}$' },
        ],
        correctOptionId: '2',
        explanationTh:
          'มุม $A$ อยู่ในจตุภาคที่ $2$ จึงได้ $\\cos A = -\\frac{4}{5}$ แทนใน $\\sin 2A = 2\\sin A\\cos A = 2\\left(\\frac{3}{5}\\right)\\left(-\\frac{4}{5}\\right) = -\\frac{24}{25}$',
      },
    ],
    formulaCards: [
      {
        id: 'trig-double-angle',
        topicId: 'trig',
        subtopicId: 'trig-identities-equations',
        examTrack: 'math1',
        titleTh: 'สูตรมุมสองเท่า (Double-Angle Identities)',
        latex: '\\sin 2A = 2\\sin A\\cos A,\\qquad \\cos 2A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A',
        variablesTh: [
          'ใช้ลดมุม $2A$ เป็น $A$ หรือรวม $2\\sin A\\cos A$ กลับเป็น $\\sin 2A$',
          'มีรูปพหุนามของ $\\cos A$ หรือ $\\sin A$ ล้วนเพื่อแก้สมการกำลังสองได้ทันที',
        ],
        relatedLabId: 'lab-trig',
        relatedLabPresetId: 'q2-135',
        keywords: ['มุมสองเท่า', 'เอกลักษณ์ตรีโกณ', 'double angle', 'identities'],
      },
    ],
    keywords: ['เอกลักษณ์ตรีโกณมิติ', 'มุมสองเท่า', 'สมการตรีโกณมิติ', 'trig identities'],
  },
  {
    id: 'trig-graphs-sine-cosine-laws',
    topicId: 'trig',
    order: 3,
    titleTh: 'กราฟคลื่นตรีโกณมิติ เส้นกำกับ และกฎของไซน์-โคไซน์',
    titleEn: 'Trig Wave Graphs, Asymptotes & Laws of Sines/Cosines',
    readTimeMin: 8,
    examTrack: 'math1',
    examWeightBadgeTh: 'ออกสอบสลับกับโจทย์สามเหลี่ยมประยุกต์',
    learningObjectivesTh: [
      'หาแอมพลิจูด คาบ (Period) และเส้นกำกับแนวดิ่งของกราฟ $y = a\\sin(bx)$, $y = a\\cos(bx)$ และ $y = a\\tan(bx)$ ได้ทันที',
      'ประยุกต์กฎของไซน์และกฎของโคไซน์เพื่อหาความยาวด้าน มุม และพื้นที่ของรูปสามเหลี่ยมใดๆ',
      'เลือกใช้กฎของไซน์เทียบกับกฎของโคไซน์ได้อย่างเหมาะสมจากข้อมูลที่โจทย์กำหนด',
    ],
    sections: [
      {
        id: 'wave-amplitude-period',
        headingTh: 'แอมพลิจูด คาบ และเส้นกำกับของกราฟตรีโกณมิติ',
        blocks: [
          {
            type: 'comparison_table',
            headersTh: ['ฟังก์ชัน', 'แอมพลิจูด', 'คาบ (Period)', 'เรนจ์ / เส้นกำกับ (Asymptote)'],
            rows: [
              ['$y = a\\sin(bx) + d$', '$|a|$', '$\\frac{2\\pi}{|b|}$', 'เรนจ์ $[d - |a|,\\; d + |a|]$'],
              ['$y = a\\cos(bx) + d$', '$|a|$', '$\\frac{2\\pi}{|b|}$', 'เรนจ์ $[d - |a|,\\; d + |a|]$'],
              ['$y = a\\tan(bx)$', 'ไม่มีแอมพลิจูด', '$\\frac{\\pi}{|b|}$', 'เส้นกำกับเมื่อ $bx = \\frac{\\pi}{2} + k\\pi$ ($k \\in \\mathbb{Z}$)'],
            ],
          },
        ],
      },
      {
        id: 'sine-cosine-laws',
        headingTh: 'กฎของไซน์ (Law of Sines) และกฎของโคไซน์ (Law of Cosines)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'ในรูปสามเหลี่ยม $ABC$ ที่มีความยาวด้านตรงข้ามมุม $A, B, C$ เป็น $a, b, c$ ตามลำดับ และมีรัศมีวงกลมล้อมรอบเท่ากับ $R$',
          },
          {
            type: 'display_math',
            latex: '\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R',
            label: 'กฎของไซน์',
          },
          {
            type: 'display_math',
            latex: 'c^2 = a^2 + b^2 - 2ab\\cos C,\\qquad \\text{พื้นที่ } \\triangle ABC = \\frac{1}{2}ab\\sin C',
            label: 'กฎของโคไซน์และสูตรพื้นที่สามเหลี่ยม',
          },
          {
            type: 'callout',
            variant: 'definition',
            titleTh: 'เกณฑ์เลือกใช้กฎอย่างรวดเร็ว',
            content:
              'ใช้ **กฎของโคไซน์** เมื่อทราบความยาว $3$ ด้าน (ด.ด.ด.) หรือทราบ $2$ ด้านกับมุมที่คั่นระหว่างสองด้านนั้น (ด.ม.ด.) และใช้ **กฎของไซน์** เมื่อทราบคู่ด้านกับมุมตรงข้ามอย่างน้อย $1$ คู่',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-trig-law-1',
        titleTh: 'ประยุกต์กฎของโคไซน์หาความยาวด้านและพื้นที่สามเหลี่ยม',
        difficulty: 'medium',
        problemTh: 'รูปสามเหลี่ยม $ABC$ มีด้าน $a = 5$, $b = 8$ และมุม $C = 60^\\circ$ จงหาความยาวด้าน $c$ และพื้นที่ของรูปสามเหลี่ยม $ABC$',
        strategyTh: 'ทราบ $2$ ด้านและมุมระหว่างด้านทั้งสอง (ด.ม.ด.) จึงใช้กฎของโคไซน์หา $c$ และใช้สูตร $\\frac{1}{2}ab\\sin C$ หาพื้นที่',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'แทนค่าลงในกฎของโคไซน์',
            explanationTh: 'ทราบ $\\cos 60^\\circ = \\frac{1}{2}$',
            mathLatex: 'c^2 = 5^2 + 8^2 - 2(5)(8)\\cos 60^\\circ = 25 + 64 - 80\\left(\\frac{1}{2}\\right) = 49',
          },
          {
            stepNumber: 2,
            titleTh: 'ถอดรากหาความยาวด้าน $c$',
            explanationTh: 'ความยาวด้านเป็นบวกเสมอ จึงได้ $c = 7$',
            mathLatex: 'c = \\sqrt{49} = 7',
          },
          {
            stepNumber: 3,
            titleTh: 'คำนวณพื้นที่รูปสามเหลี่ยม',
            explanationTh: 'ใช้สูตรพื้นที่ $\\frac{1}{2}ab\\sin C$ โดย $\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$',
            mathLatex: '\\text{พื้นที่} = \\frac{1}{2}(5)(8)\\left(\\frac{\\sqrt{3}}{2}\\right) = 10\\sqrt{3}',
          },
        ],
        finalAnswerLatex: 'c = 7,\\quad \\text{พื้นที่ } = 10\\sqrt{3}',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-trig-graph-1',
        promptTh: 'คาบ (Period) ของฟังก์ชัน $f(x) = 3\\sin(4x) - 2$ เท่ากับข้อใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$\\frac{\\pi}{4}$' },
          { id: '2', labelTh: '$\\frac{\\pi}{2}$' },
          { id: '3', labelTh: '$\\pi$' },
          { id: '4', labelTh: '$2\\pi$' },
        ],
        correctOptionId: '2',
        explanationTh:
          'คาบของ $a\\sin(bx) + d$ คือ $\\frac{2\\pi}{|b|} = \\frac{2\\pi}{4} = \\frac{\\pi}{2}$ (ค่า $a = 3$ และ $d = -2$ ไม่เปลี่ยนคาบ)',
      },
    ],
    formulaCards: [
      {
        id: 'trig-cosine-law',
        topicId: 'trig',
        subtopicId: 'trig-graphs-sine-cosine-laws',
        examTrack: 'math1',
        titleTh: 'กฎของโคไซน์และกฎของไซน์',
        latex: 'c^2 = a^2 + b^2 - 2ab\\cos C,\\qquad \\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R',
        variablesTh: [
          '$a, b, c$ คือความยาวด้านตรงข้ามมุม $A, B, C$ ของสามเหลี่ยม $ABC$',
          '$R$ คือรัศมีวงกลมล้อมรอบรูปสามเหลี่ยม $ABC$',
        ],
        relatedLabId: 'lab-trig',
        relatedLabPresetId: 'asymptote-90',
        keywords: ['กฎของไซน์', 'กฎของโคไซน์', 'asymptote', 'เส้นกำกับ', 'คาบ'],
      },
    ],
    embeddedLab: {
      labId: 'lab-trig',
      presetId: 'asymptote-90',
      captionTh: 'สำรวจเส้นกำกับแนวตั้งของ $\\tan\\theta$ ที่ $90^\\circ$ และความสัมพันธ์ระหว่างวงกลมหนึ่งหน่วยกับกราฟคลื่น',
    },
    keywords: ['กราฟตรีโกณมิติ', 'เส้นกำกับ', 'asymptote', 'กฎของไซน์', 'กฎของโคไซน์'],
  },
];
