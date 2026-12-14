import { useState } from 'react';
import { Play, ShieldAlert } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { MOCK_PRESETS, type MockPresetDefinition } from './mockPresets';
import './mock.css';

export interface MockCoverScreenProps {
  onStart: (config: {
    preset: MockPresetDefinition;
    examSetChoice: '1' | '2';
    customCount: number;
    customMinutes: number;
  }) => void;
}

/**
 * Authentic TCAS A-Level Mock Exam Cover Screen with 4 blueprint presets,
 * Question 0 exam-set selector (`ชุดที่ 1` / `ชุดที่ 2`), and no-calculator/no-formula rules.
 */
export function MockCoverScreen({ onStart }: MockCoverScreenProps) {
  const [selectedPresetId, setSelectedPresetId] =
    useState<MockPresetDefinition['id']>('math1-full');
  const [examSetChoice, setExamSetChoice] = useState<'1' | '2'>('1');
  const [customCount, setCustomCount] = useState<number>(10);
  const [customMinutes, setCustomMinutes] = useState<number>(25);

  const selectedPreset =
    MOCK_PRESETS.find((p) => p.id === selectedPresetId) ?? MOCK_PRESETS[0];

  return (
    <div data-testid="mock-cover-screen">
      <header className="page-header">
        <p className="page-eyebrow">Timed Mock Exam Simulator · เสมือนห้องสอบจริง TCAS A-Level</p>
        <h1 data-testid="page-heading">โหมดจำลองสอบเสมือนจริง A-Level</h1>
        <p className="page-lead">
          ฝึกบริหารเวลาทำข้อสอบจริงโดยไม่แสดงคำใบ้หรือเฉลยระหว่างสอบ พร้อมระบบจับเวลาแบบอ้างอิงนาฬิกาจริง
          บันทึกคำตอบอัตโนมัติ และรายงานวิเคราะห์คะแนนเทียบค่าเฉลี่ยประเทศ
        </p>
      </header>

      <section aria-labelledby="mock-preset-heading">
        <h2 id="mock-preset-heading" className="editorial-section__title" style={{ marginBottom: 'var(--space-3)' }}>
          1. เลือกชุดจำลองสอบ
        </h2>

        <div className="mock-presets-grid" role="group" aria-label="ตัวเลือกชุดจำลองสอบ">
          {MOCK_PRESETS.map((preset) => {
            const active = preset.id === selectedPresetId;
            return (
              <button
                key={preset.id}
                type="button"
                className="mock-preset-card"
                data-testid={`mock-preset-${preset.id}`}
                aria-pressed={active}
                onClick={() => setSelectedPresetId(preset.id)}
              >
                <span className="mock-preset-card__title">{preset.titleTh}</span>
                <span className="mock-preset-card__meta">{preset.subtitleTh}</span>
                <span className="mock-preset-card__desc">{preset.descriptionTh}</span>
              </button>
            );
          })}
        </div>

        {selectedPresetId === 'custom' ? (
          <div className="practice-filters" style={{ marginBottom: 'var(--space-5)' }}>
            <div className="practice-filter-field">
              <label htmlFor="custom-mock-count">จำนวนข้อ (5–30 ข้อ)</label>
              <input
                id="custom-mock-count"
                type="number"
                className="practice-select"
                min={5}
                max={30}
                value={customCount}
                onChange={(e) =>
                  setCustomCount(Math.max(5, Math.min(30, Number(e.target.value) || 10)))
                }
              />
            </div>
            <div className="practice-filter-field">
              <label htmlFor="custom-mock-minutes">เวลาสอบ (นาที)</label>
              <input
                id="custom-mock-minutes"
                type="number"
                className="practice-select"
                min={5}
                max={120}
                value={customMinutes}
                onChange={(e) =>
                  setCustomMinutes(Math.max(5, Math.min(120, Number(e.target.value) || 25)))
                }
              />
            </div>
          </div>
        ) : null}
      </section>

      <section className="mock-q0-box" aria-labelledby="mock-q0-heading">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-2)' }}>
          <ShieldAlert size={18} aria-hidden="true" />
          <h2 id="mock-q0-heading" style={{ margin: 0, fontSize: 'var(--text-base)' }}>
            2. คำชี้แจงข้อ 0: เลือกระบายชุดข้อสอบ (เสมือนกระดาษคำตอบ TCAS จริง)
          </h2>
          <Badge variant="amber" size="sm">
            สำคัญมากในห้องสอบจริง
          </Badge>
        </div>
        <p className="note-prose-p" style={{ fontSize: 'var(--text-sm)' }}>
          ในข้อสอบ TCAS A-Level จริง ผู้เข้าสอบต้องตรวจสอบและระบายรหัสชุดข้อสอบใน <strong>ข้อ 0</strong>{' '}
          ให้ตรงกับหน้าปกข้อสอบ มิฉะนั้นเครื่องตรวจกระดาษคำตอบจะไม่สามารถตรวจคะแนนได้
        </p>

        <div className="mock-q0-choices" role="group" aria-label="เลือกชุดข้อสอบข้อ 0">
          <Button
            variant={examSetChoice === '1' ? 'primary' : 'secondary'}
            size="md"
            data-testid="mock-q0-choice-1"
            aria-pressed={examSetChoice === '1'}
            onClick={() => setExamSetChoice('1')}
          >
            ข้อ 0: ชุดข้อสอบที่ 1
          </Button>
          <Button
            variant={examSetChoice === '2' ? 'primary' : 'secondary'}
            size="md"
            data-testid="mock-q0-choice-2"
            aria-pressed={examSetChoice === '2'}
            onClick={() => setExamSetChoice('2')}
          >
            ข้อ 0: ชุดข้อสอบที่ 2
          </Button>
        </div>
      </section>

      <div style={{ marginBottom: 'var(--space-5)' }}>
        <Callout variant="warning" title="กติกาการจำลองสอบ">
          ไม่อนุญาตให้ใช้เครื่องคิดเลขและไม่แจกใบสูตรระหว่างสอบ ปุ่มคำใบ้และเฉลยจะถูกปิดใช้งานตลอดการสอบ
          และจะเปิดแสดงผลวิเคราะห์พร้อมเฉลยละเอียดทันทีหลังส่งกระดาษคำตอบหรือหมดเวลา
        </Callout>
      </div>

      <Button
        variant="primary"
        size="lg"
        data-testid="mock-start-btn"
        leftIcon={<Play size={17} aria-hidden="true" />}
        onClick={() =>
          onStart({
            preset: selectedPreset,
            examSetChoice,
            customCount,
            customMinutes,
          })
        }
      >
        เริ่มจับเวลาและทำข้อสอบ ({selectedPreset.titleTh})
      </Button>
    </div>
  );
}
