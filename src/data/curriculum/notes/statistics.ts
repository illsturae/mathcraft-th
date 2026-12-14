import type { SubtopicNote } from '../../../types';

export const STATISTICS_NOTES: readonly SubtopicNote[] = [
  {
    id: 'stats-central-spread',
    topicId: 'statistics',
    order: 1,
    titleTh: 'ค่ากลางของข้อมูลและการวัดการกระจาย (สสวท. 2560: $\\sigma$ เทียบ $s$)',
    titleEn: 'Measures of Central Tendency & Dispersion (Population vs Sample SD)',
    readTimeMin: 8,
    examTrack: 'both',
    examWeightBadgeTh: 'ออกสอบทุกปี 1–2 ข้อ (ทั้งคณิต 1 & 2)',
    learningObjectivesTh: [
      'คำนวณค่าเฉลี่ยเลขคณิต ($\\bar{x}$), มัธยฐาน (Median) และฐานนิยมตามเกณฑ์ สสวท. 2560 ได้อย่างถูกต้อง',
      'แยกความแตกต่างระหว่างส่วนเบี่ยงเบนมาตรฐานประชากร ($\\sigma$, หารด้วย $N$) กับตัวอย่าง ($s$, หารด้วย $n - 1$)',
      'ใช้สมบัติการแปลงเชิงเส้น $y_i = ax_i + b$ หาค่าเฉลี่ยและความแปรปรวนใหม่ได้ในไม่กี่วินาที',
    ],
    sections: [
      {
        id: 'central-tendency',
        headingTh: 'ค่ากลางทั้ง 3 ชนิดและข้อตกลงฐานนิยม สสวท. 2560',
        blocks: [
          {
            type: 'bullet_list',
            items: [
              '**ค่าเฉลี่ยเลขคณิต:** $\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i$ (ไวต่อค่านอกเกณฑ์ แต่มีสมบัติพีชคณิตดีที่สุด)',
              '**มัธยฐาน (Median):** ค่ากลางหลังเรียงข้อมูลจากน้อยไปมาก ตำแหน่งที่ $\\frac{n + 1}{2}$ (ทนทานต่อค่านอกเกณฑ์)',
              '**ฐานนิยม (Mode):** ค่าที่มีความถี่สูงสุด **ตามหลักสูตร สสวท. 2560 หากมีค่าที่ซ้ำสูงสุดมากกว่า $2$ ค่า หรือทุกค่าเท่ากันหมด ให้ถือว่าไม่มีฐานนิยม**',
            ],
          },
          {
            type: 'callout',
            variant: 'curriculum-note',
            titleTh: 'จุดเปลี่ยนแปลงสำคัญในหลักสูตร สสวท. 2560',
            content:
              'หลักสูตรใหม่ สสวท. 2560 แยกสัญลักษณ์และความหมายของ **ความแปรปรวนประชากร ($\\sigma^2$, ตัวหาร $N$)** กับ **ความแปรปรวนตัวอย่าง ($s^2$, ตัวหาร $n - 1$)** อย่างชัดเจน และตัดสูตรข้อมูลแจกแจงความถี่แบบอันตรภาคชั้นของฐานนิยม/มัธยฐานออก เน้นข้อมูลดิบและแผนภาพกล่องแทน',
          },
        ],
      },
      {
        id: 'population-vs-sample-sd',
        headingTh: 'ความแปรปรวนและส่วนเบี่ยงเบนมาตรฐาน ($\\sigma$ เทียบ $s$)',
        blocks: [
          {
            type: 'display_math',
            latex: '\\sigma = \\sqrt{\\frac{\\sum_{i=1}^{N}(x_i - \\mu)^2}{N}},\\qquad s = \\sqrt{\\frac{\\sum_{i=1}^{n}(x_i - \\bar{x})^2}{n - 1}}',
            label: 'สูตรประชากร (หาร $N$) เทียบกับกลุ่มตัวอย่าง (หาร $n - 1$)',
          },
          {
            type: 'paragraph',
            content:
              'สูตรคำนวณลัดที่ไม่ต้องลบค่าเฉลี่ยทีละตัวเมื่อ $\\bar{x}$ เป็นทศนิยม คือ $\\sum(x_i - \\bar{x})^2 = \\sum x_i^2 - n\\bar{x}^2$',
          },
        ],
      },
      {
        id: 'linear-transform-stats',
        headingTh: 'ผลของการแปลงข้อมูลเชิงเส้น $y_i = a x_i + b$',
        blocks: [
          {
            type: 'display_math',
            latex: '\\bar{y} = a\\bar{x} + b,\\qquad s_y = |a|\\,s_x,\\qquad s_y^2 = a^2\\,s_x^2',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'บวกคงที่ $b$ ไม่เปลี่ยนการกระจาย!',
            content:
              'หากครูบวกคะแนนเพิ่มให้นักเรียนทุกคนคนละ $+5$ คะแนน ค่าเฉลี่ยและมัธยฐานจะเพิ่มขึ้น $+5$ แต่พิสัย, $\\text{IQR}$, $s$ และ $s^2$ จะ **เท่าเดิมทุกประการ**',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-stats-spread-1',
        titleTh: 'คำนวณความแปรปรวนตัวอย่าง $s^2$ และการแปลงเชิงเส้น',
        difficulty: 'easy',
        problemTh:
          'ข้อมูลตัวอย่าง $5$ ค่า คือ $4, 6, 8, 10, 12$ จงหาค่าเฉลี่ย $\\bar{x}$ ส่วนเบี่ยงเบนมาตรฐานตัวอย่าง $s$ และถ้าปรับข้อมูลใหม่เป็น $y_i = 2x_i - 3$ จงหาค่าเฉลี่ยและความแปรปรวนตัวอย่างของ $y$',
        strategyTh: 'หา $\\bar{x}$ และ $\\sum (x_i - \\bar{x})^2$ ก่อน หารด้วย $n - 1 = 4$ แล้วใช้สมบัติแปลงเชิงเส้น',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'หาค่าเฉลี่ยเลขคณิต $\\bar{x}$',
            explanationTh: 'ข้อมูลสมมาตรรอบ $8$',
            mathLatex: '\\bar{x} = \\frac{4 + 6 + 8 + 10 + 12}{5} = 8',
          },
          {
            stepNumber: 2,
            titleTh: 'คำนวณความแปรปรวนและส่วนเบี่ยงเบนมาตรฐานตัวอย่าง (หาร $n - 1 = 4$)',
            explanationTh: 'ผลต่างจากค่าเฉลี่ยคือ $-4, -2, 0, 2, 4$',
            mathLatex: 's_x^2 = \\frac{(-4)^2 + (-2)^2 + 0^2 + 2^2 + 4^2}{5 - 1} = \\frac{40}{4} = 10 \\implies s_x = \\sqrt{10}',
          },
          {
            stepNumber: 3,
            titleTh: 'หาค่าเฉลี่ยและความแปรปรวนของ $y_i = 2x_i - 3$',
            explanationTh: 'ใช้ $\\bar{y} = 2\\bar{x} - 3$ และ $s_y^2 = 2^2 s_x^2$',
            mathLatex: '\\bar{y} = 2(8) - 3 = 13,\\qquad s_y^2 = 4(10) = 40',
          },
        ],
        finalAnswerLatex: '\\bar{x} = 8,\\; s_x = \\sqrt{10},\\; \\bar{y} = 13,\\; s_y^2 = 40',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-stats-spread-1',
        promptTh: 'ชุดข้อมูลหนึ่งมีค่าเฉลี่ย $\\bar{x} = 20$ และส่วนเบี่ยงเบนมาตรฐาน $s = 4$ หากแปลงข้อมูลทุกตัวด้วย $y_i = -3x_i + 10$ ส่วนเบี่ยงเบนมาตรฐานใหม่ $s_y$ เท่ากับเท่าใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$-12$' },
          { id: '2', labelTh: '$12$' },
          { id: '3', labelTh: '$22$' },
          { id: '4', labelTh: '$36$' },
        ],
        correctOptionId: '2',
        explanationTh:
          'ส่วนเบี่ยงเบนมาตรฐานไม่ติดลบและเปลี่ยนตาม $|a|$ เท่านั้น (ไม่ขึ้นกับ $+10$) ดังนั้น $s_y = |-3| \\cdot 4 = 12$',
      },
    ],
    formulaCards: [
      {
        id: 'stats-sd-linear',
        topicId: 'statistics',
        subtopicId: 'stats-central-spread',
        examTrack: 'both',
        titleTh: 'ส่วนเบี่ยงเบนมาตรฐาน (ประชากร vs ตัวอย่าง) และสมบัติเชิงเส้น',
        latex: 's = \\sqrt{\\frac{\\sum_{i=1}^n (x_i - \\bar{x})^2}{n - 1}},\\qquad y = ax + b \\implies \\bar{y} = a\\bar{x}+b,\\; s_y = |a|s_x',
        variablesTh: [
          '$s$ ใช้ตัวหาร $n - 1$ สำหรับข้อมูลตัวอย่าง ส่วนประชากร $\\sigma$ ใช้ตัวหาร $N$',
          'การคูณด้วย $a$ ขยายความแปรปรวนเป็น $a^2$ เท่า',
        ],
        conditionTh: 'ส่วนเบี่ยงเบนมาตรฐานตัวอย่าง $s$ นิยามเมื่อ $n \\ge 2$',
        relatedLabId: 'lab-stats',
        relatedLabPresetId: 'balanced',
        keywords: ['ค่าเฉลี่ย', 'ส่วนเบี่ยงเบนมาตรฐาน', 'ความแปรปรวน', 'statistics', 'sd'],
      },
    ],
    embeddedLab: {
      labId: 'lab-stats',
      presetId: 'balanced',
      captionTh: 'แก้ไขชุดข้อมูลในห้องทดลองสถิติเพื่อเปรียบเทียบค่า $\\sigma$ (ประชากร) กับ $s$ (ตัวอย่าง) แบบทันที',
    },
    keywords: ['สถิติ', 'ค่าเฉลี่ย', 'มัธยฐาน', 'ส่วนเบี่ยงเบนมาตรฐาน', 'statistics', 'mean', 'sd'],
  },
  {
    id: 'stats-quartiles-boxplot-outliers',
    topicId: 'statistics',
    order: 2,
    titleTh: 'ควอร์ไทล์ แผนภาพกล่อง และค่านอกเกณฑ์ ($1.5\\cdot\\text{IQR}$)',
    titleEn: 'Quartiles, Box Plots & IPST 2560 Outlier Fences',
    readTimeMin: 8,
    examTrack: 'both',
    examWeightBadgeTh: 'จุดเด่นของหลักสูตร สสวท. 2560 — ออกสอบเกือบทุกปี',
    learningObjectivesTh: [
      'คำนวณตำแหน่งและค่าของควอร์ไทล์ $Q_1, Q_2, Q_3$ และเปอร์เซ็นไทล์ $P_k$ ด้วยสูตร $\\frac{r(n+1)}{4}$ และ Linear Interpolation',
      'คำนวณพิสัยระหว่างควอร์ไทล์ $\\text{IQR} = Q_3 - Q_1$ และรั้วค่านอกเกณฑ์ $[Q_1 - 1.5\\,\\text{IQR},\\; Q_3 + 1.5\\,\\text{IQR}]$',
      'อ่านและสร้างแผนภาพกล่อง (Box-and-Whisker Plot) พร้อมตีความการเบ้ของข้อมูล (เบ้ซ้าย / สมมาตร / เบ้ขวา)',
    ],
    sections: [
      {
        id: 'quartiles-interpolation',
        headingTh: 'การหาควอร์ไทล์และพิสัยระหว่างควอร์ไทล์ (IQR)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'เรียงข้อมูล $n$ ตัวจากน้อยไปมากเป็น $x_{(1)} \\le x_{(2)} \\le \\dots \\le x_{(n)}$ จากนั้นหาตำแหน่งของควอร์ไทล์ที่ $r$ ($r \\in \\{1, 2, 3\\}$) ด้วยสูตร $\\text{ตำแหน่ง } Q_r = \\frac{r(n + 1)}{4}$ หากตำแหน่งไม่เป็นจำนวนเต็ม เช่น $p = k + d$ ให้ประมาณค่าเชิงเส้น (Linear Interpolation)',
          },
          {
            type: 'display_math',
            latex: 'Q_r = x_{(k)} + d\\bigl(x_{(k+1)} - x_{(k)}\\bigr),\\qquad \\mathrm{IQR} = Q_3 - Q_1',
          },
        ],
      },
      {
        id: 'outlier-fences-ipst',
        headingTh: 'เกณฑ์ตรวจสอบค่านอกเกณฑ์ (Outliers) และแผนภาพกล่อง',
        blocks: [
          {
            type: 'display_math',
            latex: '\\text{รั้วล่าง} = Q_1 - 1.5\\,\\mathrm{IQR},\\qquad \\text{รั้วบน} = Q_3 + 1.5\\,\\mathrm{IQR}',
            label: 'ข้อมูล $x$ ที่น้อยกว่ารั้วล่างหรือมากกว่ารั้วบน ถือเป็นค่านอกเกณฑ์ (Outlier)',
          },
          {
            type: 'callout',
            variant: 'curriculum-note',
            titleTh: 'ปลายหนวดของแผนภาพกล่องเมื่อมีค่านอกเกณฑ์',
            content:
              'ตามหนังสือเรียน สสวท. 2560 เมื่อพบค่านอกเกณฑ์ เราจะพล็อตค่านอกเกณฑ์แยกเป็นจุดเด่น (`*` หรือ `•`) แล้วลากเส้นหนวด (Whisker) ไปหยุดที่ **ค่าต่ำสุดและค่าสูงสุดของข้อมูลที่ยังอยู่ในช่วงรั้ว** ไม่ใช่ลากไปที่ค่ารั้วโดยตรง',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-stats-outlier-1',
        titleTh: 'หาควอร์ไทล์และตรวจสอบค่านอกเกณฑ์ตามแบบ สสวท. 2560',
        difficulty: 'medium',
        problemTh: 'กำหนดข้อมูลเรียงลำดับ $10$ ค่า คือ $12, 15, 18, 20, 21, 22, 24, 27, 30, 62$ จงหา $Q_1, Q_3, \\mathrm{IQR}$ และตรวจสอบว่า $62$ เป็นค่านอกเกณฑ์หรือไม่',
        strategyTh: 'คำนวณตำแหน่ง $Q_1$ และ $Q_3$ ด้วย $\\frac{r(10+1)}{4}$ แล้วเทียบกับรั้วบน $Q_3 + 1.5\\,\\mathrm{IQR}$',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'หา $Q_1$ ที่ตำแหน่ง $\\frac{1(11)}{4} = 2.75$',
            explanationTh: 'อยู่ระหว่างข้อมูลตัวที่ $2$ ($15$) และตัวที่ $3$ ($18$)',
            mathLatex: 'Q_1 = 15 + 0.75(18 - 15) = 15 + 2.25 = 17.25',
          },
          {
            stepNumber: 2,
            titleTh: 'หา $Q_3$ ที่ตำแหน่ง $\\frac{3(11)}{4} = 8.25$ และ $\\mathrm{IQR}$',
            explanationTh: 'อยู่ระหว่างข้อมูลตัวที่ $8$ ($27$) และตัวที่ $9$ ($30$)',
            mathLatex: 'Q_3 = 27 + 0.25(30 - 27) = 27.75,\\qquad \\mathrm{IQR} = 27.75 - 17.25 = 10.5',
          },
          {
            stepNumber: 3,
            titleTh: 'คำนวณรั้วบนและสรุปผล',
            explanationTh: 'รั้วบนคือ $Q_3 + 1.5(10.5) = 27.75 + 15.75 = 43.5$ เนื่องจาก $62 > 43.5$ จึงเป็นค่านอกเกณฑ์',
            mathLatex: '\\text{รั้วบน} = 27.75 + 1.5(10.5) = 43.5 < 62 \\implies 62\\text{ เป็นค่านอกเกณฑ์}',
          },
        ],
        finalAnswerLatex: 'Q_1 = 17.25,\\; Q_3 = 27.75,\\; \\mathrm{IQR} = 10.5,\\; 62\\text{ เป็นค่านอกเกณฑ์}',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-stats-iqr-1',
        promptTh: 'ชุดข้อมูลหนึ่งมี $Q_1 = 20$ และ $Q_3 = 32$ ค่าใดต่อไปนี้เป็น **ค่านอกเกณฑ์ (Outlier)** ตามเกณฑ์ สสวท. 2560',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$5$' },
          { id: '2', labelTh: '$48$' },
          { id: '3', labelTh: '$50$' },
          { id: '4', labelTh: '$52$' },
        ],
        correctOptionId: '4',
        explanationTh:
          'ได้ $\\mathrm{IQR} = 32 - 20 = 12$ ดังนั้น $1.5\\,\\mathrm{IQR} = 18$ รั้วล่าง $= 20 - 18 = 2$ และรั้วบน $= 32 + 18 = 50$ ค่าที่อยู่นอกช่วง $[2, 50]$ คือ $52$',
      },
    ],
    formulaCards: [
      {
        id: 'stats-quartile-outlier',
        topicId: 'statistics',
        subtopicId: 'stats-quartiles-boxplot-outliers',
        examTrack: 'both',
        titleTh: 'ตำแหน่งควอร์ไทล์และรั้วค่านอกเกณฑ์ สสวท. 2560',
        latex: '\\text{Pos}(Q_r) = \\frac{r(n+1)}{4},\\qquad \\mathrm{IQR} = Q_3 - Q_1,\\qquad [Q_1 - 1.5\\,\\mathrm{IQR},\\; Q_3 + 1.5\\,\\mathrm{IQR}]',
        variablesTh: [
          '$r \\in \\{1, 2, 3\\}$ และ $n$ คือจำนวนข้อมูลทั้งหมดที่เรียงลำดับแล้ว',
          'ข้อมูลที่น้อยกว่ารั้วล่างหรือมากกว่ารั้วบนจัดเป็นค่านอกเกณฑ์',
        ],
        relatedLabId: 'lab-stats',
        relatedLabPresetId: 'with-outlier',
        keywords: ['ควอร์ไทล์', 'แผนภาพกล่อง', 'ค่านอกเกณฑ์', 'boxplot', 'iqr', 'outlier'],
      },
    ],
    embeddedLab: {
      labId: 'lab-stats',
      presetId: 'with-outlier',
      captionTh: 'สำรวจแผนภาพกล่องพร้อมรั้วค่านอกเกณฑ์ $1.5\\cdot\\mathrm{IQR}$ บนชุดข้อมูลที่มีค่านอกเกณฑ์ $62$',
    },
    keywords: ['ควอร์ไทล์', 'แผนภาพกล่อง', 'ค่านอกเกณฑ์', 'boxplot', 'iqr', 'outlier'],
  },
  {
    id: 'normal-distribution-z',
    topicId: 'statistics',
    order: 3,
    titleTh: 'ค่ามาตรฐาน $Z$ และการแจกแจงปกติมาตรฐาน (ตาราง สสวท. 2560)',
    titleEn: 'Standard Score (Z-Score) & Standard Normal Distribution',
    readTimeMin: 9,
    examTrack: 'both',
    examWeightBadgeTh: 'ออกสอบแทบทุกปี 1–2 ข้อ (ทั้งคณิต 1 & 2)',
    learningObjectivesTh: [
      'แปลงตัวแปรสุ่มปกติ $X \\sim N(\\mu, \\sigma^2)$ เป็นค่ามาตรฐาน $Z = \\frac{X - \\mu}{\\sigma}$ ได้แม่นยำ',
      'อ่านและแปลงค่าความน่าจะเป็นจาก **ตารางสะสม สสวท. 2560 $\\Phi(z) = P(Z \\le z)$** เทียบกับตารางหลักสูตรเก่า $P(0 \\le Z \\le z)$',
      'ใช้สมบัติสมมาตรของโค้งปกติและกฎ $68\\text{–}95\\text{–}99.7$ แก้โจทย์หาเปอร์เซ็นต์และจุดตัดเกรด',
    ],
    sections: [
      {
        id: 'z-score-formula',
        headingTh: 'ค่ามาตรฐาน (Standard Score / $Z$-Score)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'ค่ามาตรฐาน $Z$ บอกว่าข้อมูล $X$ อยู่ห่างจากค่าเฉลี่ย $\\mu$ เป็นกี่เท่าของส่วนเบี่ยงเบนมาตรฐาน $\\sigma$ ช่วยให้เปรียบเทียบคะแนนต่างวิชาที่มีค่าเฉลี่ยและส่วนเบี่ยงเบนมาตรฐานต่างกันได้',
          },
          {
            type: 'display_math',
            latex: 'Z = \\frac{X - \\mu}{\\sigma},\\qquad \\sum_{i=1}^{n} z_i = 0,\\qquad \\bar{z} = 0,\\quad s_z = 1',
          },
        ],
      },
      {
        id: 'ipst-normal-table',
        headingTh: 'ตารางพื้นที่ใต้โค้งปกติมาตรฐาน สสวท. 2560 เทียบกับตารางเดิม',
        blocks: [
          {
            type: 'callout',
            variant: 'curriculum-note',
            titleTh: 'ข้อควรระวังในการอ่านตาราง $Z$ ในข้อสอบ A-Level ปัจจุบัน!',
            content:
              'ข้อสอบ A-Level ตามหลักสูตร สสวท. 2560 ให้ตารางพื้นที่สะสมจาก $-\\infty$ ถึง $z$ คือ $\\Phi(z) = P(Z \\le z)$ (เช่น $\\Phi(0) = 0.5000$, $\\Phi(1) \\approx 0.8413$) ต่างจากตารางรุ่นเก่าที่ให้พื้นที่จาก $0$ ถึง $z$ ($0.3413$) โดยเชื่อมโยงกันด้วย $\\Phi(z) = 0.5 + P(0 \\le Z \\le z)$ สำหรับ $z \\ge 0$',
          },
          {
            type: 'bullet_list',
            items: [
              '**พื้นที่ทางขวา:** $P(Z > a) = 1 - \\Phi(a)$',
              '**พื้นที่ระหว่างช่วง:** $P(a \\le Z \\le b) = \\Phi(b) - \\Phi(a)$',
              '**ความสมมาตรค่าติดลบ:** $\\Phi(-a) = 1 - \\Phi(a)$',
              '**ช่วงอ้างอิงสำคัญ:** $P(-1 \\le Z \\le 1) \\approx 68.27\\%$, $P(-1.96 \\le Z \\le 1.96) \\approx 95.00\\%$',
            ],
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-stats-z-1',
        titleTh: 'หาเปอร์เซ็นต์นักเรียนที่สอบผ่านเกณฑ์จากตารางโค้งปกติ สสวท.',
        difficulty: 'medium',
        problemTh:
          'คะแนนสอบวิชาคณิตศาสตร์มีการแจกแจงปกติ โดยมีค่าเฉลี่ย $\\mu = 60$ คะแนน และส่วนเบี่ยงเบนมาตรฐาน $\\sigma = 10$ คะแนน กำหนด $\\Phi(1.5) = 0.9332$ และ $\\Phi(0.5) = 0.6915$ จงหาสัดส่วนของนักเรียนที่ได้คะแนนระหว่าง $55$ ถึง $75$ คะแนน',
        strategyTh: 'แปลงทั้ง $X_1 = 55$ และ $X_2 = 75$ เป็นค่ามาตรฐาน $Z$ แล้วใช้ $\\Phi(z_2) - \\Phi(z_1)$ ร่วมกับสมบัติสมมาตร $\\Phi(-a) = 1 - \\Phi(a)$',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'แปลงคะแนนทั้งสองเป็นค่ามาตรฐาน $Z$',
            explanationTh: 'แทน $\\mu = 60, \\sigma = 10$ ลงใน $Z = \\frac{X - \\mu}{\\sigma}$',
            mathLatex: 'z_1 = \\frac{55 - 60}{10} = -0.5,\\qquad z_2 = \\frac{75 - 60}{10} = 1.5',
          },
          {
            stepNumber: 2,
            titleTh: 'หาค่า $\\Phi(-0.5)$ จากสมบัติสมมาตร',
            explanationTh: 'ใช้ $\\Phi(-0.5) = 1 - \\Phi(0.5)$',
            mathLatex: '\\Phi(-0.5) = 1 - 0.6915 = 0.3085',
          },
          {
            stepNumber: 3,
            titleTh: 'คำนวณความน่าจะเป็นในช่วง $[-0.5, 1.5]$',
            explanationTh: 'นำพื้นที่สะสมลบกัน',
            mathLatex: 'P(-0.5 \\le Z \\le 1.5) = \\Phi(1.5) - \\Phi(-0.5) = 0.9332 - 0.3085 = 0.6247',
          },
        ],
        finalAnswerLatex: '0.6247\\; (\\text{หรือ } 62.47\\%)',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-stats-z-1',
        promptTh: 'กำหนด $X \\sim N(50, 4^2)$ และ $\\Phi(1.5) = 0.9332$ ค่าของ $P(X > 56)$ เท่ากับข้อใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$0.9332$' },
          { id: '2', labelTh: '$0.4332$' },
          { id: '3', labelTh: '$0.0668$' },
          { id: '4', labelTh: '$0.1336$' },
        ],
        correctOptionId: '3',
        explanationTh:
          'แปลงค่ามาตรฐานได้ $z = \\frac{56 - 50}{4} = 1.5$ ดังนั้น $P(X > 56) = P(Z > 1.5) = 1 - \\Phi(1.5) = 1 - 0.9332 = 0.0668$',
      },
    ],
    formulaCards: [
      {
        id: 'stats-normal-z',
        topicId: 'statistics',
        subtopicId: 'normal-distribution-z',
        examTrack: 'both',
        titleTh: 'ค่ามาตรฐาน $Z$ และความน่าจะเป็นโค้งปกติมาตรฐาน',
        latex: 'Z = \\frac{X - \\mu}{\\sigma},\\qquad P(a \\le Z \\le b) = \\Phi(b) - \\Phi(a),\\qquad \\Phi(-z) = 1 - \\Phi(z)',
        variablesTh: [
          '$\\mu$ คือค่าเฉลี่ย และ $\\sigma > 0$ คือส่วนเบี่ยงเบนมาตรฐานของการแจกแจงปกติ',
          '$\\Phi(z) = P(Z \\le z)$ คือพื้นที่สะสมทางซ้ายตามตาราง สสวท. 2560',
        ],
        relatedLabId: 'lab-stats',
        relatedLabPresetId: 'normal-95',
        keywords: ['ค่ามาตรฐาน', 'z', 'z-score', 'โค้งปกติ', 'normal distribution', 'ตาราง z'],
      },
    ],
    embeddedLab: {
      labId: 'lab-stats',
      presetId: 'normal-95',
      captionTh: 'ลากขอบเขต $z_1, z_2$ บนโค้งปกติมาตรฐานเพื่อดูพื้นที่ $\\Phi(z)$ เทียบตาราง สสวท. 2560 และตารางเดิม',
    },
    keywords: ['ค่ามาตรฐาน', 'z', 'z-score', 'การแจกแจงปกติมาตรฐาน', 'normal', 'สถิติ'],
  },
];
