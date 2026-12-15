import type { SubtopicNote } from '../../../types';

export const SETS_NOTES: readonly SubtopicNote[] = [
  {
    id: 'sets-operations',
    topicId: 'sets',
    order: 1,
    titleTh: 'สับเซต พาวเวอร์เซต และการดำเนินการของเซต',
    titleEn: 'Subsets, Power Sets & Set Operations',
    readTimeMin: 8,
    examTrack: 'both',
    examWeightBadgeTh: 'ออกสอบบ่อย 1 ข้อ/ปี (คณิต 1 & 2)',
    learningObjectivesTh: [
      'แยกแยะความหมายของสัญลักษณ์ $\\in$ (เป็นสมาชิก) และ $\\subset$ (เป็นสับเซต) ได้อย่างถูกต้องแม่นยำ',
      'หาจำนวนสับเซตทั้งหมดและจำนวนสมาชิกของพาวเวอร์เซต $n(P(A)) = 2^{n(A)}$ ได้ทันที',
      'ดำเนินการยูเนียน ($\\cup$) อินเตอร์เซกชัน ($\\cap$) ผลต่าง ($-$) และคอมพลีเมนต์ ($A\'$) ของเซตได้อย่างคล่องแคล่ว',
    ],
    sections: [
      {
        id: 'subset-powerset',
        headingTh: 'สับเซต (Subset) และพาวเวอร์เซต (Power Set)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'เซต $A$ เป็นสับเซตของเซต $B$ เขียนแทนด้วย $A \\subset B$ ก็ต่อเมื่อสมาชิกทุกตัวของ $A$ เป็นสมาชิกของ $B$ ด้วย โดยเซตว่าง $\\varnothing$ เป็นสับเซตของทุกเซต และทุกเซตเป็นสับเซตของตัวมันเองเสมอ',
          },
          {
            type: 'display_math',
            latex: 'P(A) = \\{ X \\mid X \\subset A \\},\\qquad n(P(A)) = 2^{n(A)}',
            label: 'นิยามและจำนวนสมาชิกของพาวเวอร์เซต',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'จุดหลอกยอดนิยมในข้อสอบ A-Level (ข้อ ก. ข. ค.)',
            content:
              'ระวังความต่างระหว่าง $\\varnothing \\in P(A)$ (จริงเสมอ เพราะ $\\varnothing \\subset A$) กับ $\\varnothing \\in A$ (อาจจริงหรือเท็จก็ได้ ขึ้นอยู่กับว่ามีสมาชิกชื่อ $\\varnothing$ อยู่ในเซต $A$ หรือไม่) และจำไว้ว่า $A \\subset B \\iff P(A) \\subset P(B)$ เสมอ',
          },
        ],
      },
      {
        id: 'basic-operations',
        headingTh: 'การดำเนินการพื้นฐานของเซตทั้ง 4 รูปแบบ',
        blocks: [
          {
            type: 'paragraph',
            content:
              'เมื่อกำหนดเอกภพสัมพัทธ์ $\\mathcal{U}$ และเซตย่อย $A, B \\subset \\mathcal{U}$ เราสามารถสร้างเซตใหม่จากการดำเนินการพื้นฐาน $4$ ชนิด ดังตารางเปรียบเทียบต่อไปนี้',
          },
          {
            type: 'comparison_table',
            headersTh: ['การดำเนินการ', 'สัญลักษณ์', 'นิยามแบบบอกเงื่อนไข', 'ความหมายภาษาไทย'],
            rows: [
              ['ยูเนียน (Union)', '$A \\cup B$', '$\\{x \\mid x \\in A \\text{ หรือ } x \\in B\\}$', 'รวมสมาชิกทั้งหมดของ $A$ และ $B$'],
              ['อินเตอร์เซกชัน (Intersection)', '$A \\cap B$', '$\\{x \\mid x \\in A \\text{ และ } x \\in B\\}$', 'เฉพาะสมาชิกที่ซ้ำกันทั้ง $A$ และ $B$'],
              ['ผลต่าง (Difference)', '$A - B$', '$\\{x \\mid x \\in A \\text{ และ } x \\notin B\\}$', 'อยู่ใน $A$ แต่ไม่อยู่ใน $B$ (เท่ากับ $A \\cap B\'$)'],
              ['คอมพลีเมนต์ (Complement)', '$A\'$', '$\\{x \\in \\mathcal{U} \\mid x \\notin A\\}$', 'สมาชิกใน $\\mathcal{U}$ ทั้งหมดที่อยู่นอก $A$'],
            ],
          },
          {
            type: 'callout',
            variant: 'curriculum-note',
            titleTh: 'สัญลักษณ์ตามหลักสูตร สสวท. 2560',
            content:
              'หนังสือเรียน สสวท. 2560 ใช้ $A\'$ แทนคอมพลีเมนต์ของ $A$ และใช้ $A - B$ แทนผลต่างของเซต (เทียบเท่ากับ $A^c$ และ $A \\setminus B$ ในตำราสากล) โดยสมบัติสำคัญที่ใช้แปลงรูปบ่อยที่สุดคือ $A - B = A \\cap B\'$',
          },
        ],
      },
      {
        id: 'algebra-laws',
        headingTh: 'สมบัติพีชคณิตของเซตที่ช่วยลดรูปได้เร็ว',
        blocks: [
          {
            type: 'bullet_list',
            items: [
              '**กฎการแจกแจง:** $A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$ และ $A \\cup (B \\cap C) = (A \\cup B) \\cap (A \\cup C)$',
              '**กฎการดูดกลืน:** $A \\cup (A \\cap B) = A$ และ $A \\cap (A \\cup B) = A$',
              '**สมบัติผลต่าง:** $A - B = A - (A \\cap B) = A \\cap B\'$',
              '**เอกลักษณ์กับเซตว่างและเอกภพสัมพัทธ์:** $A \\cup \\varnothing = A$, $A \\cap \\varnothing = \\varnothing$, $A \\cup A\' = \\mathcal{U}$, $A \\cap A\' = \\varnothing$',
            ],
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-sets-ops-1',
        titleTh: 'หาจำนวนสับเซตของพาวเวอร์เซตที่มีเงื่อนไขเฉพาะ',
        difficulty: 'medium',
        problemTh:
          'กำหนดให้ $A = \\{1, 2, \\{1\\}, \\{2, 3\\}\\}$ จงหาจำนวนสมาชิกของเซต $P(A)$ และตรวจสอบว่า $\\{1, \\{1\\}\\} \\subset A$ และ $\\{1, 2\\} \\in P(A)$ เป็นจริงหรือไม่',
        strategyTh: 'นับจำนวนสมาชิกที่แท้จริงของ $A$ โดยมองเซตซ้อนด้านในแต่ละตัวเป็นสมาชิก $1$ ตัวก่อน จากนั้นตรวจสอบความสัมพันธ์สมาชิกกับสับเซตทีละข้อ',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'แจกแจงสมาชิกของเซต $A$',
            explanationTh: 'เซต $A$ มีสมาชิกทั้งหมด $4$ ตัว ได้แก่ $1$, $2$, $\\{1\\}$ และ $\\{2, 3\\}$ ดังนั้น $n(A) = 4$',
            mathLatex: 'n(A) = 4 \\implies n(P(A)) = 2^4 = 16',
          },
          {
            stepNumber: 2,
            titleTh: 'ตรวจสอบข้อความ $\\{1, \\{1\\}\\} \\subset A$',
            explanationTh: 'สมาชิกของ $\\{1, \\{1\\}\\}$ คือ $1$ และ $\\{1\\}$ ซึ่งทั้งสองตัวเป็นสมาชิกของ $A$ จึงเป็นจริง',
            mathLatex: '1 \\in A \\text{ และ } \\{1\\} \\in A \\implies \\{1, \\{1\\}\\} \\subset A',
          },
          {
            stepNumber: 3,
            titleTh: 'ตรวจสอบข้อความ $\\{1, 2\\} \\in P(A)$',
            explanationTh: 'เนื่องจาก $1 \\in A$ และ $2 \\in A$ จะได้ $\\{1, 2\\} \\subset A$ ซึ่งตามนิยามพาวเวอร์เซตหมายความว่า $\\{1, 2\\} \\in P(A)$ เป็นจริง',
            mathLatex: '\\{1, 2\\} \\subset A \\iff \\{1, 2\\} \\in P(A)',
            tipTh: 'วิธีเช็ก $X \\in P(A)$ ที่เร็วที่สุดคือเปลี่ยนเป็นคำถามว่า $X \\subset A$ จริงหรือไม่',
          },
        ],
        finalAnswerLatex: 'n(P(A)) = 16,\\quad \\text{และข้อความทั้งสองเป็นจริง}',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-sets-ops-1',
        promptTh: 'กำหนดให้ $A = \\{\\varnothing, 1, \\{1, 2\\}\\}$ ข้อใดต่อไปนี้ **ไม่ถูกต้อง**',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$n(P(A)) = 8$' },
          { id: '2', labelTh: '$\\varnothing \\in A$' },
          { id: '3', labelTh: '$\\{1, 2\\} \\subset A$' },
          { id: '4', labelTh: '$\\{\\varnothing, 1\\} \\in P(A)$' },
        ],
        correctOptionId: '3',
        explanationTh:
          'ในเซต $A$ มีสมาชิก $3$ ตัว คือ $\\varnothing$, $1$ และ $\\{1, 2\\}$ ไม่มีเลข $2$ เดี่ยวๆ เป็นสมาชิกของ $A$ ดังนั้น $\\{1, 2\\} \\in A$ เป็นจริง แต่ $\\{1, 2\\} \\subset A$ เป็น **เท็จ** (ต้องเป็น $\\{\\{1, 2\\}\\} \\subset A$ จึงจะจริง)',
      },
    ],
    formulaCards: [
      {
        id: 'sets-powerset-count',
        topicId: 'sets',
        subtopicId: 'sets-operations',
        examTrack: 'both',
        titleTh: 'จำนวนสมาชิกของพาวเวอร์เซตและสับเซตแท้',
        latex: 'n(P(A)) = 2^{n(A)},\\qquad \\text{จำนวนสับเซตแท้} = 2^{n(A)} - 1',
        variablesTh: [
          '$n(A)$ คือจำนวนสมาชิกของเซตจำกัด $A$',
          '$P(A)$ คือเซตของสับเซตทั้งหมดของ $A$',
        ],
        conditionTh: 'ใช้ได้กับเซตจำกัด $A$ ทุกเซต (รวมถึง $A = \\varnothing$ ที่ได้ $n(P(\\varnothing)) = 2^0 = 1$)',
        relatedLabId: 'lab-sets',
        keywords: ['พาวเวอร์เซต', 'สับเซต', 'power set', 'subset'],
      },
      {
        id: 'sets-diff-identity',
        topicId: 'sets',
        subtopicId: 'sets-operations',
        examTrack: 'both',
        titleTh: 'เอกลักษณ์แปลงผลต่างของเซต',
        latex: 'A - B = A \\cap B\' = A - (A \\cap B)',
        variablesTh: [
          '$A, B$ เป็นสับเซตของเอกภพสัมพัทธ์ $\\mathcal{U}$',
          '$B\'$ คือคอมพลีเมนต์ของ $B$ เทียบกับ $\\mathcal{U}$',
        ],
        relatedLabId: 'lab-sets',
        relatedLabPresetId: 'tcas68-q29',
        keywords: ['ผลต่างเซต', 'difference', 'complement'],
      },
    ],
    embeddedLab: {
      labId: 'lab-sets',
      presetId: 'sym-diff',
      captionTh: 'ทดลองคลิกแรเงาบริเวณย่อยหรือพิมพ์นิพจน์เซตในแผนภาพเวนน์ เพื่อดูความเท่ากันของ $A - B$ และ $A \\cap B\'$',
    },
    keywords: ['เซต', 'สับเซต', 'พาวเวอร์เซต', 'ยูเนียน', 'อินเตอร์เซกชัน', 'sets', 'subset', 'power set'],
  },
  {
    id: 'sets-venn-demorgan',
    topicId: 'sets',
    order: 2,
    titleTh: 'แผนภาพเวนน์ กฎเดอมอร์แกน และผลต่างสมมาตร',
    titleEn: 'Venn Diagrams, De Morgan Laws & Symmetric Difference',
    readTimeMin: 7,
    examTrack: 'both',
    examWeightBadgeTh: 'เครื่องมือหลักแก้นิพจน์เซตใน A-Level',
    learningObjectivesTh: [
      'อ่านและแรเงาบริเวณย่อยของแผนภาพเวนน์แบบ $2$ เซต ($4$ บริเวณ) และ $3$ เซต ($8$ บริเวณ) ได้อย่างแม่นยำ',
      'ใช้กฎเดอมอร์แกน (De Morgan\'s Laws) กระจายคอมพลีเมนต์เข้าวงเล็บได้อย่างไม่พลาดเครื่องหมาย',
      'เข้าใจความหมายของผลต่างสมมาตร $A \\triangle B = (A - B) \\cup (B - A)$ และการตรวจสอบความเท่ากันของเซต',
    ],
    sections: [
      {
        id: 'demorgan-laws',
        headingTh: 'กฎเดอมอร์แกน (De Morgan\'s Laws)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'กฎเดอมอร์แกนเป็นหัวใจของการจัดรูปนิพจน์เซตที่มีคอมพลีเมนต์ครอบวงเล็บ เมื่อกระจายเครื่องหมายคอมพลีเมนต์ ($\\prime$) เข้าไป จะต้องกลับเครื่องหมายระหว่าง $\\cup$ กับ $\\cap$ เสมอ',
          },
          {
            type: 'display_math',
            latex: '(A \\cup B)\' = A\' \\cap B\',\\qquad (A \\cap B)\' = A\' \\cup B\'',
            label: 'กฎเดอมอร์แกนสำหรับ 2 เซต (ขยายสู่ 3 เซตได้ในลักษณะเดียวกัน)',
          },
          {
            type: 'callout',
            variant: 'definition',
            titleTh: 'การตีความเชิงภาพบนแผนภาพเวนน์',
            content:
              'บริเวณ $(A \\cup B)\'$ คือพื้นที่ด้านนอกวงกลมทั้ง $A$ และ $B$ (บิตมาสก์ `00`) ซึ่งตรงกับ $A\' \\cap B\'$ (อยู่นอก $A$ **และ** อยู่นอก $B$ พร้อมกัน) ส่วน $(A \\cap B)\'$ คือทุกพื้นที่ยกเว้นส่วนที่ซ้อนทับกันตรงกลาง',
          },
        ],
      },
      {
        id: 'venn-3-regions',
        headingTh: 'การแบ่งพื้นที่ 8 บริเวณในแผนภาพเวนน์ 3 เซต',
        blocks: [
          {
            type: 'paragraph',
            content:
              'ในโจทย์ระดับ A-Level นิยมให้เซต $3$ เซตคือ $A, B, C$ ซึ่งแบ่งเอกภพสัมพัทธ์ออกเป็น $2^3 = 8$ บริเวณย่อยที่ไม่ซ้อนทับกัน การเขียนนิพจน์ที่ซับซ้อน เช่น $A - (B \\cup C)$ ให้มองเป็นบริเวณ "อยู่เฉพาะใน $A$ เท่านั้น" จะช่วยลดเวลาคำนวณได้มาก',
          },
          {
            type: 'bullet_list',
            items: [
              '**เฉพาะ $A$ เท่านั้น:** $A - (B \\cup C) = A \\cap B\' \\cap C\'$',
              '**อยู่ทั้ง $A$ และ $B$ แต่ไม่อยู่ใน $C$:** $(A \\cap B) - C = A \\cap B \\cap C\'$',
              '**อยู่พร้อมกันทั้ง $3$ เซต:** $A \\cap B \\cap C$',
              '**ไม่อยู่ในเซตใดเลย:** $(A \\cup B \\cup C)\' = A\' \\cap B\' \\cap C\'$',
            ],
          },
        ],
      },
      {
        id: 'symmetric-difference',
        headingTh: 'ผลต่างสมมาตร (Symmetric Difference)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'ผลต่างสมมาตร $A \\triangle B$ หมายถึงเซตของสมาชิกที่อยู่ใน $A$ หรืออยู่ใน $B$ **เพียงเซตเดียวเท่านั้น** (ไม่รวมส่วนที่ซ้ำกันตรงกลาง)',
          },
          {
            type: 'display_math',
            latex: 'A \\triangle B = (A - B) \\cup (B - A) = (A \\cup B) - (A \\cap B)',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'ทริคเช็กความเท่ากันของนิพจน์เซตใน 15 วินาที',
            content:
              'หากโจทย์ถามว่านิพจน์เซตสองชุดเท่ากันหรือไม่ ให้กำหนดหมายเลขบริเวณ $1, 2, 3, 4$ บนแผนภาพเวนน์ $2$ เซต แล้วแทนค่าแต่ละนิพจน์เป็นชุดหมายเลขบริเวณ วิธีนี้เร็วและแม่นยำกว่าการแปลงสูตรพีชคณิตยาวๆ ในห้องสอบจริง',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-sets-demorgan-1',
        titleTh: 'จัดรูปนิพจน์เซตซับซ้อนด้วยกฎเดอมอร์แกน',
        difficulty: 'medium',
        problemTh: 'จงจัดรูปนิพจน์เซต $\\bigl((A - B)\' \\cap A\\bigr) \\cup (A \\cap B\')$ ให้อยู่ในรูปอย่างง่ายที่สุด',
        strategyTh: 'เปลี่ยนเครื่องหมายผลต่างเป็นอินเตอร์เซกชันกับคอมพลีเมนต์ก่อน แล้วใช้กฎเดอมอร์แกนและกฎการแจกแจง',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'เปลี่ยน $A - B$ เป็น $A \\cap B\'$ แล้วกระจายคอมพลีเมนต์',
            explanationTh: 'ใช้กฎเดอมอร์แกนกับ $(A \\cap B\')\'$ จะได้ $A\' \\cup (B\')\' = A\' \\cup B$',
            mathLatex: '(A - B)\' = (A \\cap B\')\' = A\' \\cup B',
          },
          {
            stepNumber: 2,
            titleTh: 'แจกแจง $\\cap A$ เข้าไปในวงเล็บ',
            explanationTh: 'เนื่องจาก $A\' \\cap A = \\varnothing$ พจน์แรกจะหายไป เหลือเพียง $A \\cap B$',
            mathLatex: '(A\' \\cup B) \\cap A = (A\' \\cap A) \\cup (B \\cap A) = \\varnothing \\cup (A \\cap B) = A \\cap B',
          },
          {
            stepNumber: 3,
            titleTh: 'ยูเนียนกับพจน์หลัง $(A \\cap B\')$',
            explanationTh: 'ดึงตัวร่วม $A \\cap$ ออกมาตามกฎการแจกแจง และใช้ $B \\cup B\' = \\mathcal{U}$',
            mathLatex: '(A \\cap B) \\cup (A \\cap B\') = A \\cap (B \\cup B\') = A \\cap \\mathcal{U} = A',
          },
        ],
        finalAnswerLatex: 'A',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-sets-demorgan-1',
        promptTh: 'ตามกฎเดอมอร์แกน นิพจน์เซตใดต่อไปนี้ **เท่ากับ** $(A \\cup B)\' \\cup (A \\cap B\' )\'$ เมื่อลดรูปหรือเปรียบเทียบกับ $(A - B)\'$',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$(A \\cup B)\' = A\' \\cup B\'$' },
          { id: '2', labelTh: '$(A \\cap B)\' = A\' \\cap B\'$' },
          { id: '3', labelTh: '$(A - B)\' = A\' \\cup B$' },
          { id: '4', labelTh: '$(A\' \\cup B)\' = A \\cup B\'$' },
        ],
        correctOptionId: '3',
        explanationTh:
          'เพราะ $A - B = A \\cap B\'$ เมื่อใส่คอมพลีเมนต์ทั้งสองข้างและใช้กฎเดอมอร์แกนจะได้ $(A - B)\' = (A \\cap B\')\' = A\' \\cup (B\')\' = A\' \\cup B$',
      },
    ],
    formulaCards: [
      {
        id: 'sets-demorgan',
        topicId: 'sets',
        subtopicId: 'sets-venn-demorgan',
        examTrack: 'both',
        titleTh: 'กฎเดอมอร์แกน (De Morgan\'s Laws)',
        latex: '(A \\cup B)\' = A\' \\cap B\',\\qquad (A \\cap B)\' = A\' \\cup B\'',
        variablesTh: [
          '$A, B$ เป็นสับเซตของเอกภพสัมพัทธ์ $\\mathcal{U}$',
          'เมื่อกระจายคอมพลีเมนต์ เครื่องหมาย $\\cup$ สลับเป็น $\\cap$ และ $\\cap$ สลับเป็น $\\cup$',
        ],
        relatedLabId: 'lab-sets',
        relatedLabPresetId: 'demorgan-union',
        keywords: ['เดอมอร์แกน', 'de morgan', 'เวนน์', 'venn', 'คอมพลีเมนต์'],
      },
    ],
    embeddedLab: {
      labId: 'lab-sets',
      presetId: 'demorgan-union',
      captionTh: 'เปรียบเทียบแถบบิตมาสก์ของ $(A \\cup B)\'$ และ $A\' \\cap B\'$ ในแผนภาพเวนน์แบบโต้ตอบ',
    },
    keywords: ['แผนภาพเวนน์', 'venn', 'เดอมอร์แกน', 'de morgan', 'ผลต่างสมมาตร'],
  },
  {
    id: 'sets-cardinality-problems',
    topicId: 'sets',
    order: 3,
    titleTh: 'หลักการรวมเข้า-ตัดออก และโจทย์ปัญหาจำนวนสมาชิก',
    titleEn: 'Inclusion-Exclusion Principle & Cardinality Word Problems',
    readTimeMin: 9,
    examTrack: 'both',
    examWeightBadgeTh: 'แนวข้อสอบจริง TCAS68 ข้อ 29 (5 คะแนน)',
    learningObjectivesTh: [
      'ใช้สูตรจำนวนสมาชิกของ $2$ เซต และ $3$ เซต (Inclusion-Exclusion Principle) ได้อย่างถูกต้อง',
      'คำนวณจำนวนสมาชิกเฉพาะส่วน เช่น $n(A - (B \\cup C))$ โดยไม่ติดกับดักนับซ้ำ',
      'หาค่าสูงสุดและค่าต่ำสุดที่เป็นไปได้ของ $n(A \\cap B)$ จากเงื่อนไขขอบเขตของเอกภพสัมพัทธ์ $\\mathcal{U}$',
    ],
    sections: [
      {
        id: 'inclusion-exclusion',
        headingTh: 'หลักการรวมเข้า-ตัดออก (Inclusion-Exclusion Principle)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'เมื่อต้องการหาจำนวนสมาชิกของยูเนียนของเซตจำกัด ต้องบวกจำนวนสมาชิกแต่ละเซตแล้วหักส่วนที่นับซ้ำออก (และสำหรับ $3$ เซต ต้องบวกส่วนที่ซ้อนกันทั้งสามเซตกลับคืนเข้ามา $1$ ครั้ง)',
          },
          {
            type: 'display_math',
            latex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B)',
            label: 'สูตรจำนวนสมาชิก 2 เซต',
          },
          {
            type: 'display_math',
            latex: 'n(A \\cup B \\cup C) = n(A) + n(B) + n(C) - n(A \\cap B) - n(A \\cap C) - n(B \\cap C) + n(A \\cap B \\cap C)',
            label: 'สูตรจำนวนสมาชิก 3 เซต',
          },
        ],
      },
      {
        id: 'only-one-set',
        headingTh: 'สูตรลัดหาบริเวณ "เฉพาะใน $A$ เท่านั้น" แบบ TCAS68',
        blocks: [
          {
            type: 'paragraph',
            content:
              'โจทย์ข้อสอบ A-Level ตอนที่ $2$ (ระบายตัวเลข $5$ คะแนน) มักถามจำนวนสมาชิกในบริเวณเฉพาะ เช่น $n(A - (B \\cup C))$ ซึ่งไม่ต้องหา $n(B)$ หรือ $n(C)$ ทั้งหมดก็สามารถคำนวณได้ทันทีจากสมบัติการแจกแจง',
          },
          {
            type: 'display_math',
            latex: 'n\\bigl(A - (B \\cup C)\\bigr) = n(A) - n(A \\cap B) - n(A \\cap C) + n(A \\cap B \\cap C)',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'เทคนิคกรอกแผนภาพเวนน์จาก "ใจกลางออกนอก"',
            content:
              'เมื่อต้องแก้โจทย์ปัญหาสำรวจความคิดเห็น $3$ กลุ่ม ให้กรอกตัวเลขเริ่มจากส่วนกลางสุด $n(A \\cap B \\cap C)$ ก่อนเสมอ แล้วค่อยไล่ลบออกมาที่บริเวณซ้อน $2$ เซต และบริเวณเดี่ยว วิธีนี้ป้องกันการลืมลบส่วนซ้ำได้เกือบ $100\\%$',
          },
        ],
      },
      {
        id: 'min-max-intersection',
        headingTh: 'ค่าต่ำสุด-สูงสุดของจำนวนสมาชิกใน $A \\cap B$',
        blocks: [
          {
            type: 'paragraph',
            content:
              'กำหนดให้ $n(\\mathcal{U})$ คงที่ และทราบ $n(A), n(B)$ เราสามารถหาช่วงของ $n(A \\cap B)$ จากเงื่อนไข $n(A \\cup B) \\le n(\\mathcal{U})$ และ $n(A \\cap B) \\le \\min\\{n(A), n(B)\\}$',
          },
          {
            type: 'display_math',
            latex: '\\max\\{0,\\; n(A) + n(B) - n(\\mathcal{U})\\} \\le n(A \\cap B) \\le \\min\\{n(A), n(B)\\}',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-sets-card-1',
        titleTh: 'แนวข้อสอบ TCAS68 ข้อ 29: คำนวณ $n(A - (B \\cup C))$',
        difficulty: 'medium',
        problemTh:
          'กำหนดให้ $A, B, C$ เป็นเซตจำกัด โดยที่ $n(A) = 40$, $n(A \\cap B) = 27$, $n(A \\cap C) = 21$ และ $n(A \\cap B \\cap C) = 10$ จงหาค่าของ $n\\bigl(A - (B \\cup C)\\bigr)$',
        strategyTh: 'มอง $A - (B \\cup C)$ เป็นการหักสมาชิกใน $A \\cap (B \\cup C)$ ออกจาก $A$ แล้วใช้สูตร Inclusion-Exclusion',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'เขียนความสัมพันธ์ของส่วนที่ต้องหักออก',
            explanationTh: 'สมาชิกใน $A$ ที่อยู่ใน $B$ หรือ $C$ คือเซต $(A \\cap B) \\cup (A \\cap C)$',
            mathLatex: 'n\\bigl(A \\cap (B \\cup C)\\bigr) = n(A \\cap B) + n(A \\cap C) - n(A \\cap B \\cap C)',
          },
          {
            stepNumber: 2,
            titleTh: 'แทนค่าเพื่อหาจำนวนสมาชิกที่ซ้อนกับ $B$ หรือ $C$',
            explanationTh: 'แทน $27$, $21$ และ $10$ ลงในสูตร (อย่าลืมบวก $10$ กลับเพื่อไม่ให้หักส่วนกลางซ้ำสองรอบ)',
            mathLatex: 'n\\bigl(A \\cap (B \\cup C)\\bigr) = 27 + 21 - 10 = 38',
          },
          {
            stepNumber: 3,
            titleTh: 'ลบออกจาก $n(A)$',
            explanationTh: 'นำ $n(A) = 40$ ลบด้วย $38$ จะได้คำตอบสำหรับระบาย OMR คือ `0002.00`',
            mathLatex: 'n\\bigl(A - (B \\cup C)\\bigr) = 40 - 38 = 2',
          },
        ],
        finalAnswerLatex: '2',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-sets-card-1',
        promptTh:
          'ในการสำรวจนักเรียน $100$ คน พบว่าชอบคณิตศาสตร์ $65$ คน ชอบฟิสิกส์ $55$ คน และไม่ชอบทั้งสองวิชา $10$ คน มีนักเรียนที่ชอบ **ทั้งสองวิชา** กี่คน',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$20$ คน' },
          { id: '2', labelTh: '$25$ คน' },
          { id: '3', labelTh: '$30$ คน' },
          { id: '4', labelTh: '$35$ คน' },
        ],
        correctOptionId: '3',
        explanationTh:
          'นักเรียนที่ชอบอย่างน้อยหนึ่งวิชามี $n(M \\cup P) = 100 - 10 = 90$ คน จากสูตร $90 = 65 + 55 - n(M \\cap P)$ จะได้ $n(M \\cap P) = 120 - 90 = 30$ คน',
      },
    ],
    formulaCards: [
      {
        id: 'sets-inclusion-exclusion-3',
        topicId: 'sets',
        subtopicId: 'sets-cardinality-problems',
        examTrack: 'both',
        titleTh: 'หลักการรวมเข้า-ตัดออก 3 เซต',
        latex: '\\begin{gathered} n(A \\cup B \\cup C) = n(A) + n(B) + n(C) \\\\[4pt] -\\, n(A\\cap B) - n(A\\cap C) - n(B\\cap C) \\\\[4pt] +\\, n(A\\cap B\\cap C) \\end{gathered}',
        variablesTh: [
          '$n(X)$ แทนจำนวนสมาชิกของเซตจำกัด $X$',
          'บวกเดี่ยว ลบคู่ บวกสาม เสมอ (Alternating signs)',
        ],
        relatedLabId: 'lab-sets',
        relatedLabPresetId: 'tcas68-q29',
        keywords: ['จำนวนสมาชิก', 'inclusion-exclusion', 'tcas68', 'เซต 3 วง'],
      },
    ],
    embeddedLab: {
      labId: 'lab-sets',
      presetId: 'tcas68-q29',
      captionTh: 'เปิดชุดค่าตั้งต้น TCAS68 ข้อ 29 เพื่อตรวจสอบการแยก $n(A - (B \\cup C)) = 2$ บนแผนภาพเวนน์ $3$ เซต',
    },
    keywords: ['จำนวนสมาชิก', 'inclusion-exclusion', 'โจทย์ปัญหาเซต', 'tcas68'],
  },
];
