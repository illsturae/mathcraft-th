import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import type { Difficulty, ProceduralQuestion, TopicId } from '../../types';
import { Button } from '../../components/ui/Button';
import { TOPICS } from '../../data/curriculum';
import { generateProceduralQuestion } from '../../engine';
import { QuestionCard } from './QuestionCard';
import './practice.css';

export interface ProceduralDrillPanelProps {
  topicId: TopicId;
  difficulty: Difficulty;
}

/**
 * Seeded Procedural Practice Drill Generator Panel (`สร้างโจทย์ฝึกเพิ่ม`, F05/F19).
 * Generates fresh verified non-calculator math questions with full Thai step-by-step mark schemes.
 */
export function ProceduralDrillPanel({ topicId, difficulty }: ProceduralDrillPanelProps) {
  const [seedCounter, setSeedCounter] = useState(101);
  const [drillTopic, setDrillTopic] = useState<TopicId>(topicId);
  const [currentQuestion, setCurrentQuestion] = useState<ProceduralQuestion | null>(null);

  // Keep synced if parent changes topic/difficulty before user generates
  const effectiveTopic = topicId;
  const effectiveDiff = difficulty;

  const handleGenerate = () => {
    const nextSeed = seedCounter + 17;
    setSeedCounter(nextSeed);
    setDrillTopic(effectiveTopic);
    const generated = generateProceduralQuestion(effectiveTopic, effectiveDiff, nextSeed);
    setCurrentQuestion(generated);
  };

  const activeTopicTitle =
    TOPICS.find((t) => t.id === (currentQuestion ? drillTopic : effectiveTopic))?.titleTh ?? '';

  return (
    <section className="procedural-panel" aria-labelledby="procedural-drill-heading">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
        <div>
          <h2 id="procedural-drill-heading" className="editorial-section__title" style={{ margin: 0 }}>
            สร้างโจทย์ฝึกเพิ่มแบบไม่จำกัด (Procedural Drill)
          </h2>
          <p className="editorial-section__subtitle" style={{ margin: '4px 0 0' }}>
            สุ่มโจทย์ใหม่พร้อมเฉลยทีละขั้นและตัวตรวจคำตอบในบท <strong>{activeTopicTitle}</strong>{' '}
            โดยไม่กระทบสถิติคลังข้อสอบหลัก
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          data-testid="practice-procedural-generate-btn"
          leftIcon={<Shuffle size={16} aria-hidden="true" />}
          onClick={handleGenerate}
        >
          {currentQuestion ? 'สร้างโจทย์ใหม่' : 'สร้างโจทย์ฝึกเพิ่ม'}
        </Button>
      </div>

      {currentQuestion ? (
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion}
          mode="procedural"
        />
      ) : null}
    </section>
  );
}
