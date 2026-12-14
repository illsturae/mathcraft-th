import { useState } from 'react';
import type { ActiveMockExamState, MockExamResult } from '../../types';
import { useProgress } from '../../storage';
import { MockCoverScreen } from './MockCoverScreen';
import { MockResultsView } from './MockResultsView';
import { MockSessionView } from './MockSessionView';
import { assembleMockQuestions, type MockPresetDefinition } from './mockPresets';
import './mock.css';

/**
 * Timed Mock Exam Simulator (`/mock`, F21).
 * Orchestrates Cover Screen -> Drift-Free Active Session (with reload resume) -> Diagnostic Report.
 */
export function MockExamPage() {
  const { store, saveActiveMockExam, completeMockExam } = useProgress();
  const [latestResult, setLatestResult] = useState<MockExamResult | null>(null);

  const handleStartExam = (config: {
    preset: MockPresetDefinition;
    examSetChoice: '1' | '2';
    customCount: number;
    customMinutes: number;
  }) => {
    const questions = assembleMockQuestions(config.preset.id, config.customCount);
    const durationSec =
      config.preset.id === 'custom'
        ? Math.max(60, config.customMinutes * 60)
        : config.preset.durationSec;

    const nowMs = Date.now();
    const newSession: ActiveMockExamState = {
      sessionId: `mock-${config.preset.id}-${nowMs}`,
      presetId: config.preset.id,
      titleTh: config.preset.titleTh,
      examSetChoice: config.examSetChoice,
      questionIds: questions.map((q) => q.id),
      answers: {},
      flaggedIds: [],
      currentIndex: 0,
      durationSec,
      startedAt: new Date(nowMs).toISOString(),
      targetEndMs: nowMs + durationSec * 1000,
      paused: false,
    };

    setLatestResult(null);
    saveActiveMockExam(newSession);
  };

  const handleCompleteExam = (result: MockExamResult) => {
    completeMockExam(result);
    setLatestResult(result);
  };

  if (store.activeMockExam) {
    return (
      <MockSessionView
        activeExam={store.activeMockExam}
        onUpdateActive={saveActiveMockExam}
        onComplete={handleCompleteExam}
      />
    );
  }

  if (latestResult) {
    return (
      <MockResultsView
        result={latestResult}
        onStartNew={() => setLatestResult(null)}
      />
    );
  }

  return <MockCoverScreen onStart={handleStartExam} />;
}
