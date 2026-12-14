import type { Question, QuestionOptionId } from '../../types';
import { RichMathText } from '../../components/math/RichMathText';
import './practice.css';

export interface McqRendererProps {
  question: Question;
  selectedOptionId: string;
  onSelect: (optionId: QuestionOptionId) => void;
  struckOptionIds: readonly string[];
  onToggleStrike: (optionId: QuestionOptionId) => void;
  showOutcome?: boolean;
  disabled?: boolean;
}

/**
 * Authentic TCAS A-Level 5-Choice MCQ Renderer with compound ก./ข./ค. statement box
 * and non-destructive choice strike-out elimination tool.
 */
export function McqRenderer({
  question,
  selectedOptionId,
  onSelect,
  struckOptionIds,
  onToggleStrike,
  showOutcome = false,
  disabled = false,
}: McqRendererProps) {
  return (
    <div className="editorial-stack">
      {question.statementsTh && question.statementsTh.length > 0 ? (
        <div className="question-statements" aria-label="ข้อความที่ต้องพิจารณา">
          {question.statementsTh.map((st) => (
            <div key={st.label} className="question-statements__row">
              <span className="question-statements__label">{st.label}</span>
              <span>
                <RichMathText text={st.content} />
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mcq-list" role="group" aria-label="ตัวเลือกคำตอบ 5 ตัวเลือก">
        {(question.options ?? []).map((opt) => {
          const isSelected = selectedOptionId === opt.id;
          const isStruck = struckOptionIds.includes(opt.id);
          const isCorrectChoice = showOutcome && opt.id === question.correctOptionId;
          const isWrongSelection = showOutcome && isSelected && opt.id !== question.correctOptionId;

          const optionClass = [
            'mcq-option',
            isSelected ? 'is-selected' : '',
            isStruck ? 'is-struck' : '',
            isCorrectChoice ? 'is-correct' : '',
            isWrongSelection ? 'is-wrong' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div key={opt.id} className="mcq-row">
              <button
                type="button"
                className={optionClass}
                data-testid={`practice-mcq-option-${opt.id}`}
                aria-pressed={isSelected}
                disabled={disabled}
                onClick={() => onSelect(opt.id)}
              >
                <span className="mcq-option__num" aria-hidden="true">
                  {opt.id}
                </span>
                <span className="mcq-option__body">
                  <span className="mcq-option__text">
                    <RichMathText text={opt.content} />
                  </span>
                  {showOutcome && opt.distractorNoteTh && (isSelected || isWrongSelection) ? (
                    <span className="mcq-option__distractor">
                      <RichMathText text={opt.distractorNoteTh} />
                    </span>
                  ) : null}
                </span>
              </button>

              <button
                type="button"
                className="mcq-strike-btn"
                data-testid={`practice-strike-option-${opt.id}`}
                aria-pressed={isStruck}
                data-struck={isStruck ? 'true' : 'false'}
                aria-label={
                  isStruck ? `ยกเลิกการตัดตัวเลือกที่ ${opt.id}` : `ตัดตัวเลือกที่ ${opt.id} ออก`
                }
                title="ขีดฆ่าตัดช้อยส์"
                onClick={() => onToggleStrike(opt.id)}
              >
                ตัด
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
