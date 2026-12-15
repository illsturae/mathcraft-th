import type { SubtopicNote } from '../../../types';

export const CONICS_NOTES: readonly SubtopicNote[] = [
  {
    id: 'analytic-line-circle',
    topicId: 'conics',
    order: 1,
    titleTh: 'เรขาคณิตวิเคราะห์ ระยะห่างจุดถึงเส้นตรง และสมการวงกลม',
    titleEn: 'Analytic Geometry, Point-to-Line Distance & Circles',
    readTimeMin: 8,
    examTrack: 'math1',
    examWeightBadgeTh: 'เครื่องมือพื้นฐานออกสอบร่วมกับทุกภาคตัดกรวย',
    learningObjectivesTh: [
      'คำนวณระยะห่างระหว่างจุดกับเส้นตรงและระยะห่างระหว่างเส้นตรงขนานคู่หนึ่งได้อย่างแม่นยำ',
      'จัดรูปสมการวงกลมจากรูปทั่วไป $x^2 + y^2 + Dx + Ey + F = 0$ เป็นรูปมาตรฐานเพื่อหาจุดศูนย์กลางและรัศมี',
      'ประยุกต์เงื่อนไขเส้นสัมผัสวงกลม (ระยะจากจุดศูนย์กลางถึงเส้นตรงเท่ากับรัศมี $d = r$) ในโจทย์ A-Level',
    ],
    sections: [
      {
        id: 'point-to-line-distance',
        headingTh: 'ระยะห่างจากจุดถึงเส้นตรงและเส้นขนาน',
        blocks: [
          {
            type: 'paragraph',
            content:
              'ระยะตั้งฉาก $d$ จากจุด $P(x_0, y_0)$ ไปยังเส้นตรงรูปทั่วไป $Ax + By + C = 0$ (ต้องย้ายทุกพจน์มาไว้ข้างเดียวกันก่อนแทนค่าเสมอ)',
          },
          {
            type: 'display_math',
            latex: 'd = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}},\\qquad d_{\\parallel} = \\frac{|C_1 - C_2|}{\\sqrt{A^2 + B^2}}',
            label: 'สูตรระยะจุดถึงเส้นตรง และระยะระหว่างเส้นขนาน $Ax+By+C_1=0$ กับ $Ax+By+C_2=0$',
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'ระวังสัมประสิทธิ์ $A, B$ ก่อนใช้สูตรเส้นขนาน',
            content:
              'ก่อนนำ $C_1 - C_2$ มาลบกัน ต้องปรับสัมประสิทธิ์หน้า $x$ และ $y$ ของทั้งสองสมการให้ **เท่ากันเป๊ะ** เสียก่อน เช่น $3x + 4y - 5 = 0$ กับ $6x + 8y + 10 = 0$ ต้องหารสมการหลังด้วย $2$ เป็น $3x + 4y + 5 = 0$ แล้วจึงใช้ $|{-5} - 5| / 5 = 2$',
          },
        ],
      },
      {
        id: 'circle-equation',
        headingTh: 'สมการวงกลมรูปมาตรฐานและเงื่อนไขเส้นสัมผัส',
        blocks: [
          {
            type: 'display_math',
            latex: '(x - h)^2 + (y - k)^2 = r^2,\\qquad x^2 + y^2 + Dx + Ey + F = 0',
          },
          {
            type: 'bullet_list',
            items: [
              '**จุดศูนย์กลาง:** $(h, k) = \\left(-\\frac{D}{2}, -\\frac{E}{2}\\right)$',
              '**รัศมี:** $r = \\frac{1}{2}\\sqrt{D^2 + E^2 - 4F}$ (เป็นวงกลมจริงเมื่อ $D^2 + E^2 - 4F > 0$)',
              '**เงื่อนไขเส้นตรงสัมผัสวงกลม:** ระยะจากจุดศูนย์กลาง $(h, k)$ ถึงเส้นตรง $L$ ต้องเท่ากับรัศมี $r$ พอดี ($d = r$)',
            ],
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-conics-circle-1',
        titleTh: 'หาสมการวงกลมที่สัมผัสเส้นตรงที่กำหนด',
        difficulty: 'easy',
        problemTh: 'จงหารัศมีและสมการมาตรฐานของวงกลมที่มีจุดศูนย์กลางที่ $C(2, 6)$ และสัมผัสเส้นตรง $3x + 4y - 10 = 0$',
        strategyTh: 'วงกลมสัมผัสเส้นตรงหมายความว่ารัศมี $r$ เท่ากับระยะตั้งฉากจากจุดศูนย์กลางไปยังเส้นตรงนั้น',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'คำนวณระยะห่างจากจุด $C(2, 6)$ ถึงเส้นตรง $3x + 4y - 10 = 0$',
            explanationTh: 'แทน $x_0 = 2, y_0 = 6$ และ $A = 3, B = 4, C = -10$',
            mathLatex: 'r = d = \\frac{|3(2) + 4(6) - 10|}{\\sqrt{3^2 + 4^2}} = \\frac{|6 + 24 - 10|}{5} = \\frac{20}{5} = 4',
          },
          {
            stepNumber: 2,
            titleTh: 'แทน $(h, k) = (2, 6)$ และ $r = 4$ ลงในรูปมาตรฐาน',
            explanationTh: 'ได้สมการวงกลมทันที',
            mathLatex: '(x - 2)^2 + (y - 6)^2 = 16',
          },
        ],
        finalAnswerLatex: '(x - 2)^2 + (y - 6)^2 = 16',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-conics-circle-1',
        promptTh: 'วงกลม $x^2 + y^2 - 6x + 8y + 9 = 0$ มีจุดศูนย์กลางและรัศมีตรงกับข้อใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: 'ศูนย์กลาง $(3, -4)$, รัศมี $4$' },
          { id: '2', labelTh: 'ศูนย์กลาง $(-3, 4)$, รัศมี $4$' },
          { id: '3', labelTh: 'ศูนย์กลาง $(3, -4)$, รัศมี $16$' },
          { id: '4', labelTh: 'ศูนย์กลาง $(6, -8)$, รัศมี $3$' },
        ],
        correctOptionId: '1',
        explanationTh:
          'จัดกำลังสองสมบูรณ์ได้ $(x - 3)^2 + (y + 4)^2 = 9 + 16 - 9 = 16 = 4^2$ ดังนั้นจุดศูนย์กลางคือ $(3, -4)$ และรัศมี $r = 4$',
      },
    ],
    formulaCards: [
      {
        id: 'conics-point-line',
        topicId: 'conics',
        subtopicId: 'analytic-line-circle',
        examTrack: 'math1',
        titleTh: 'ระยะห่างจากจุดถึงเส้นตรงและสมการวงกลม',
        latex: 'd = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}},\\qquad (x - h)^2 + (y - k)^2 = r^2',
        variablesTh: [
          '$(x_0, y_0)$ คือจุดที่ต้องการวัดระยะถึงเส้นตรง $Ax + By + C = 0$',
          '$(h, k)$ คือจุดศูนย์กลางและ $r > 0$ คือรัศมีของวงกลม',
        ],
        relatedLabId: 'lab-conics',
        relatedLabPresetId: 'line-dist-345',
        keywords: ['ระยะจุดถึงเส้นตรง', 'วงกลม', 'circle', 'point to line'],
      },
    ],
    embeddedLab: {
      labId: 'lab-conics',
      presetId: 'line-dist-345',
      captionTh: 'ทดลองโหมดระยะทางจากจุดถึงเส้นตรงและวงกลมในห้องทดลองเรขาคณิตวิเคราะห์',
    },
    keywords: ['เรขาคณิตวิเคราะห์', 'ระยะห่าง', 'วงกลม', 'analytic geometry', 'circle'],
  },
  {
    id: 'ellipse-hyperbola',
    topicId: 'conics',
    order: 2,
    titleTh: 'วงรี (Ellipse) และไฮเพอร์โบลา (Hyperbola) พร้อมเส้นกำกับ',
    titleEn: 'Ellipse, Hyperbola & Asymptotes (IPST 2560)',
    readTimeMin: 10,
    examTrack: 'math1',
    examWeightBadgeTh: 'ออกสอบบ่อยที่สุดในกลุ่มภาคตัดกรวย (1–2 ข้อ/ปี)',
    learningObjectivesTh: [
      'ยึดข้อตกลง สสวท. 2560 สำหรับวงรี ($a \\ge b > 0$ เสมอ) และจำแนกแกนเอกแนวนอนเทียบแนวตั้งได้ทันที',
      'หาจุดศูนย์กลาง จุดยอด โฟกัส ความเยื้องศูนย์กลาง $e$ เลตัสเรกตัม และสมการเส้นกำกับ (Asymptotes) ของไฮเพอร์โบลาได้แม่นยำ',
      'ใช้สมบัติผลบวกและผลต่างระยะโฟกัส ($PF_1 + PF_2 = 2a$ และ $|PF_1 - PF_2| = 2a$) แก้โจทย์เรขาคณิตได้รวดเร็ว',
    ],
    sections: [
      {
        id: 'ellipse-ipst',
        headingTh: 'วงรี (Ellipse) ตามมาตรฐาน สสวท. 2560 ($a \\ge b$)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'วงรีคือเซตของจุด $P(x, y)$ ทั้งหมดที่ผลบวกของระยะทางจาก $P$ ไปยังจุดโฟกัสคงที่สองจุด $F_1, F_2$ มีค่าคงตัวเท่ากับ $2a$ เสมอ ($PF_1 + PF_2 = 2a$)',
          },
          {
            type: 'display_math',
            latex: '\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1\\;(\\text{แกนเอกแนวนอน}),\\qquad c^2 = a^2 - b^2,\\quad e = \\frac{c}{a} \\in [0, 1)',
            label: 'ข้อตกลง สสวท. 2560: ตัวส่วนที่มากกว่าคือ $a^2$ เสมอ ($a \\ge b$)',
          },
          {
            type: 'callout',
            variant: 'curriculum-note',
            titleTh: 'ระวังการดูแกนเอกของวงรี',
            content:
              'ในวงรี เราดูว่าตัวส่วนที่ **ใหญ่กว่า ($a^2$)** อยู่ใต้พจน์ใด: ถ้าอยู่ใต้ $(x-h)^2$ แกนเอกขนานแกน $x$ (แนวนอน) แต่ถ้าอยู่ใต้ $(y-k)^2$ แกนเอกขนานแกน $y$ (แนวตั้ง) และเมื่อ $a = b$ วงรีจะลดรูปเป็นวงกลม ($c = 0, e = 0$)',
          },
        ],
      },
      {
        id: 'hyperbola-asymptotes',
        headingTh: 'ไฮเพอร์โบลา (Hyperbola) และสมการเส้นกำกับ (Asymptotes)',
        blocks: [
          {
            type: 'paragraph',
            content:
              'ไฮเพอร์โบลาคือเซตของจุด $P(x, y)$ ที่ผลต่างสัมบูรณ์ของระยะทางไปยังจุดโฟกัสทั้งสองคงตัวเท่ากับ $2a$ ($|PF_1 - PF_2| = 2a$) โดยพจน์ที่มีเครื่องหมาย **บวก** เป็นตัวกำหนดแนวแกนตามขวาง (Transverse Axis) และตัวส่วนใต้พจน์บวกคือ $a^2$ เสมอ แม้ $a < b$ ก็ตาม',
          },
          {
            type: 'comparison_table',
            headersTh: ['สมบัติสำคัญ', 'วงรี ($a \\ge b$)', 'ไฮเพอร์โบลา (แกนตามขวางแนวนอน)'],
            rows: [
              ['สมการมาตรฐาน', '$\\frac{(x-h)^2}{a^2} + \\frac{(y-k)^2}{b^2} = 1$', '$\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 1$'],
              ['ความสัมพันธ์ $a, b, c$', '$c^2 = a^2 - b^2$ (ดังนั้น $a > c$)', '$c^2 = a^2 + b^2$ (ดังนั้น $c > a$)'],
              ['ความเยื้องศูนย์กลาง $e = c/a$', '$0 \\le e < 1$', '$e > 1$'],
              ['เลตัสเรกตัม (Latus Rectum)', '$\\frac{2b^2}{a}$', '$\\frac{2b^2}{a}$'],
              ['สมการเส้นกำกับ (Asymptotes)', 'ไม่มี', '$y - k = \\pm\\frac{b}{a}(x - h)$'],
            ],
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'สูตรลัดหาสมการเส้นกำกับของไฮเพอร์โบลาโดยไม่จำสับสน',
            content:
              'เปลี่ยนเลข $1$ ทางขวาของสมการไฮเพอร์โบลาเป็น $0$ แล้วถอดรากทั้งสองข้าง! เช่น $\\frac{(x-h)^2}{a^2} - \\frac{(y-k)^2}{b^2} = 0 \\implies y - k = \\pm\\frac{b}{a}(x - h)$ วิธีนี้ใช้ได้ทั้งแนวนอนและแนวตั้งโดยไม่มีวันสลับ $a$ กับ $b$',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-conics-hyp-1',
        titleTh: 'วิเคราะห์ไฮเพอร์โบลาหาโฟกัส ความเยื้องศูนย์กลาง และเส้นกำกับ',
        difficulty: 'medium',
        problemTh: 'กำหนดไฮเพอร์โบลา $\\frac{(x - 1)^2}{9} - \\frac{(y + 2)^2}{16} = 1$ จงหาจุดศูนย์กลาง จุดโฟกัส ความเยื้องศูนย์กลาง และสมการเส้นกำกับทั้งสองเส้น',
        strategyTh: 'พจน์ $(x-1)^2$ เป็นบวก แสดงว่าแกนตามขวางขนานแกน $x$ มี $a^2 = 9, b^2 = 16$',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'อ่านจุดศูนย์กลางและค่า $a, b, c$',
            explanationTh: 'จุดศูนย์กลางคือ $(h, k) = (1, -2)$, ได้ $a = 3, b = 4$ และคำนวณ $c$ จาก $c^2 = a^2 + b^2$',
            mathLatex: 'c = \\sqrt{a^2 + b^2} = \\sqrt{9 + 16} = 5',
          },
          {
            stepNumber: 2,
            titleTh: 'หาพิกัดจุดโฟกัสและความเยื้องศูนย์กลาง $e$',
            explanationTh: 'แกนตามขวางขนานแกน $x$ จึงเลื่อนโฟกัสตามแกน $x$ ด้วยระยะ $\\pm c$',
            mathLatex: 'F = (1 \\pm 5, -2) = (6, -2),\\; (-4, -2),\\qquad e = \\frac{c}{a} = \\frac{5}{3}',
          },
          {
            stepNumber: 3,
            titleTh: 'หาสมการเส้นกำกับ (Asymptotes)',
            explanationTh: 'ตั้งทางขวาเท่ากับ $0$ จะได้ความชัน $\\pm\\frac{b}{a} = \\pm\\frac{4}{3}$',
            mathLatex: 'y + 2 = \\pm\\frac{4}{3}(x - 1)',
          },
        ],
        finalAnswerLatex: 'F(6, -2),\\; (-4, -2),\\quad e = \\frac{5}{3},\\quad y + 2 = \\pm\\frac{4}{3}(x - 1)',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-conics-ellipse-1',
        promptTh: 'วงรี $\\frac{(x - 1)^2}{25} + \\frac{(y + 2)^2}{9} = 1$ มีผลบวกระยะทางจากจุดใดๆ บนวงรีไปยังโฟกัสทั้งสอง ($PF_1 + PF_2$) เท่ากับเท่าใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$6$' },
          { id: '2', labelTh: '$8$' },
          { id: '3', labelTh: '$10$' },
          { id: '4', labelTh: '$16$' },
        ],
        correctOptionId: '3',
        explanationTh:
          'ตัวส่วนที่ใหญ่กว่าคือ $a^2 = 25 \\implies a = 5$ ตามนิยามวงรีจะได้ $PF_1 + PF_2 = 2a = 2(5) = 10$',
      },
    ],
    formulaCards: [
      {
        id: 'conics-ellipse-hyperbola',
        topicId: 'conics',
        subtopicId: 'ellipse-hyperbola',
        examTrack: 'math1',
        titleTh: 'วงรีและไฮเพอร์โบลา: ความสัมพันธ์ $a,b,c$ และเส้นกำกับ (Asymptotes)',
        latex: '\\begin{gathered} \\text{วงรี: } c^2 = a^2 - b^2,\\; PF_1+PF_2=2a \\\\[4pt] \\text{ไฮเพอร์โบลา: } c^2 = a^2 + b^2 \\\\[4pt] \\text{เส้นกำกับ: } y-k = \\pm\\frac{b}{a}(x-h) \\end{gathered}',
        variablesTh: [
          '$2a$ คือความยาวแกนเอก (วงรี) หรือแกนตามขวาง (ไฮเพอร์โบลา)',
          '$2c$ คือระยะห่างระหว่างจุดโฟกัส $F_1$ และ $F_2$',
          'เส้นกำกับ (Asymptote) ของไฮเพอร์โบลาแนวตั้งมีสูตร $y - k = \\pm\\frac{a}{b}(x - h)$',
        ],
        conditionTh: 'วงรีใช้ข้อตกลง สสวท. $a \\ge b > 0$; ไฮเพอร์โบลา $a^2$ อยู่ใต้พจน์บวกเสมอ',
        relatedLabId: 'lab-conics',
        relatedLabPresetId: 'hyperbola-345',
        keywords: ['วงรี', 'ไฮเพอร์โบลา', 'เส้นกำกับ', 'asymptote', 'ellipse', 'hyperbola', 'ภาคตัดกรวย'],
      },
    ],
    embeddedLab: {
      labId: 'lab-conics',
      presetId: 'ellipse-default',
      captionTh: 'ทดลองสลับระหว่างวงรีและไฮเพอร์โบลา ลากจุด $P$ บนเส้นโค้งเพื่อตรวจ $PF_1+PF_2=2a$ และเส้นกำกับแบบเรียลไทม์',
    },
    keywords: ['วงรี', 'ไฮเพอร์โบลา', 'เส้นกำกับ', 'asymptote', 'ellipse', 'hyperbola', 'ภาคตัดกรวย'],
  },
  {
    id: 'conic-parabola-focal',
    topicId: 'conics',
    order: 3,
    titleTh: 'พาราโบลาในภาคตัดกรวย ($4c$) โฟกัส และเส้นไดเรกตริกซ์',
    titleEn: 'Conic Parabola (4c Form), Focus & Directrix',
    readTimeMin: 7,
    examTrack: 'math1',
    examWeightBadgeTh: 'มักออกเชื่อมโยงกับวงรีหรือไฮเพอร์โบลาร่วมโฟกัส',
    learningObjectivesTh: [
      'จัดรูปสมการพาราโบลาทั้ง $4$ ทิศทางในรูปแบบ สสวท. 2560: $(x-h)^2 = 4c(y-k)$ และ $(y-k)^2 = 4c(x-h)$',
      'ระบุพิกัดจุดยอด โฟกัส สมการไดเรกตริกซ์ และความยาวเลตัสเรกตัม $|4c|$ จากเครื่องหมายของ $c$',
      'ใช้นิยามระยะทางเท่ากันจากจุดบนพาราโบลาถึงโฟกัสและไดเรกตริกซ์ ($PF = PD$) แก้โจทย์ประยุกต์',
    ],
    sections: [
      {
        id: 'parabola-4c-standard',
        headingTh: 'สมการพาราโบลารูปมาตรฐาน $4c$ ทั้ง 4 ทิศทาง',
        blocks: [
          {
            type: 'paragraph',
            content:
              'พาราโบลาคือเซตของจุดทุกจุดบนระนาบที่มีระยะห่างจากจุดโฟกัส $F$ เท่ากับระยะตั้งฉากไปยังเส้นตรงไดเรกตริกซ์ $L$ เสมอ โดย $c$ คือระยะมีเครื่องหมายจากจุดยอด $V(h, k)$ ไปยังจุดโฟกัส $F$',
          },
          {
            type: 'comparison_table',
            headersTh: ['รูปสมการ', 'ทิศทางเปิด', 'จุดโฟกัส $F$', 'เส้นไดเรกตริกซ์', 'เลตัสเรกตัม'],
            rows: [
              ['$(x - h)^2 = 4c(y - k)$', '$c > 0$ หงายขึ้น / $c < 0$ คว่ำลง', '$(h,\\; k + c)$', '$y = k - c$', '$|4c|$'],
              ['$(y - k)^2 = 4c(x - h)$', '$c > 0$ เปิดขวา / $c < 0$ เปิดซ้าย', '$(h + c,\\; k)$', '$x = h - c$', '$|4c|$'],
            ],
          },
          {
            type: 'callout',
            variant: 'examiner-tip',
            titleTh: 'จำง่ายๆ: ตัวแปรกำลังหนึ่งเป็นตัวบอกทิศทางเปิด!',
            content:
              'ถ้า $y$ เป็นกำลังหนึ่ง $(x-h)^2 = 4c(y-k)$ กราฟเปิดตามแกน $y$ (ขึ้น/ลง) และถ้า $x$ เป็นกำลังหนึ่ง $(y-k)^2 = 4c(x-h)$ กราฟเปิดตามแกน $x$ (ขวา/ซ้าย) โดยจุดโฟกัสจะอยู่ "ด้านในโค้ง" เสมอ',
          },
        ],
      },
      {
        id: 'parabola-shared-focus',
        headingTh: 'โจทย์เชื่อมโยงภาคตัดกรวยที่ใช้จุดโฟกัสหรือจุดยอดร่วมกัน',
        blocks: [
          {
            type: 'paragraph',
            content:
              'แนวข้อสอบ A-Level คณิต 1 นิยมสร้างโจทย์ผสม เช่น พาราโบลามีจุดยอดที่จุดศูนย์กลางวงรี และมีโฟกัสอยู่ที่จุดยอดของวงรี ให้วาดรูปสเกตช์แกนและระบุระยะ $|c|$ ทันทีเพื่อหาสมการได้ใน $3$ บรรทัด',
          },
        ],
      },
    ],
    workedExamples: [
      {
        id: 'we-conics-para-1',
        titleTh: 'จัดรูปสมการพาราโบลาหาจุดยอด โฟกัส และไดเรกตริกซ์',
        difficulty: 'easy',
        problemTh: 'จงหาจุดยอด จุดโฟกัส สมการไดเรกตริกซ์ และความยาวเลตัสเรกตัมของพาราโบลา $y^2 - 4y - 12x + 16 = 0$',
        strategyTh: 'จัดกำลังสองสมบูรณ์ฝั่งตัวแปร $y$ แล้วย้ายพจน์ $x$ และค่าคงที่ไปฝั่งขวา ดึงสัมประสิทธิ์ให้เข้าฟอร์ม $4c(x - h)$',
        steps: [
          {
            stepNumber: 1,
            titleTh: 'จัดกำลังสองสมบูรณ์ของ $y$',
            explanationTh: 'บวก $4$ เข้าทั้งสองข้างเพื่อให้ $y^2 - 4y + 4 = (y - 2)^2$',
            mathLatex: 'y^2 - 4y + 4 = 12x - 16 + 4 \\iff (y - 2)^2 = 12(x - 1)',
          },
          {
            stepNumber: 2,
            titleTh: 'เทียบกับรูป $(y - k)^2 = 4c(x - h)$',
            explanationTh: 'อ่านจุดยอด $(h, k) = (1, 2)$ และ $4c = 12 \\implies c = 3 > 0$ (เปิดไปทางขวา)',
            mathLatex: 'V(1, 2),\\qquad c = 3,\\qquad \\text{เลตัสเรกตัม } = |4c| = 12',
          },
          {
            stepNumber: 3,
            titleTh: 'หาจุดโฟกัสและสมการไดเรกตริกซ์',
            explanationTh: 'เลื่อนจากจุดยอดไปทางขวา $3$ หน่วยได้โฟกัส และไปทางซ้าย $3$ หน่วยได้ไดเรกตริกซ์',
            mathLatex: 'F(1 + 3, 2) = (4, 2),\\qquad \\text{ไดเรกตริกซ์: } x = 1 - 3 = -2',
          },
        ],
        finalAnswerLatex: 'V(1, 2),\\; F(4, 2),\\; x = -2,\\; \\text{Latus Rectum} = 12',
      },
    ],
    conceptChecks: [
      {
        id: 'cc-conics-para-1',
        promptTh: 'พาราโบลา $(x + 2)^2 = -8(y - 3)$ มีจุดโฟกัสอยู่ที่พิกัดใด',
        type: 'mcq',
        options: [
          { id: '1', labelTh: '$(-2, 5)$' },
          { id: '2', labelTh: '$(-2, 1)$' },
          { id: '3', labelTh: '$(-4, 3)$' },
          { id: '4', labelTh: '$(0, 3)$' },
        ],
        correctOptionId: '2',
        explanationTh:
          'จุดยอดคือ $(-2, 3)$ และ $4c = -8 \\implies c = -2$ (เปิดคว่ำตามแกน $y$) ดังนั้นโฟกัสคือ $(-2, 3 + (-2)) = (-2, 1)$',
      },
    ],
    formulaCards: [
      {
        id: 'conics-parabola-4c',
        topicId: 'conics',
        subtopicId: 'conic-parabola-focal',
        examTrack: 'math1',
        titleTh: 'สมการพาราโบลารูป 4c (สสวท. 2560)',
        latex: '(x - h)^2 = 4c(y - k),\\qquad (y - k)^2 = 4c(x - h),\\qquad \\text{Latus Rectum} = |4c|',
        variablesTh: [
          '$(h, k)$ คือจุดยอดของพาราโบลา',
          '$|c|$ คือระยะจากจุดยอดถึงโฟกัสและจากจุดยอดถึงเส้นไดเรกตริกซ์',
        ],
        conditionTh: '$c \\neq 0$; เครื่องหมายของ $c$ บอกทิศทางเปิดของกราฟ',
        relatedLabId: 'lab-conics',
        relatedLabPresetId: 'parabola-up',
        keywords: ['พาราโบลา', 'โฟกัส', 'ไดเรกตริกซ์', 'parabola', 'focus', 'directrix'],
      },
    ],
    embeddedLab: {
      labId: 'lab-conics',
      presetId: 'parabola-up',
      captionTh: 'ปรับค่า $c$ บนพาราโบลารูป $4c$ เพื่อดูโฟกัส ไดเรกตริกซ์ และตรวจสอบระยะ $PF = PD$',
    },
    keywords: ['พาราโบลา', 'โฟกัส', 'ไดเรกตริกซ์', 'เลตัสเรกตัม', 'parabola', 'focus'],
  },
];
