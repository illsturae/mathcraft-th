import { useProgress } from '../../storage';
import './curriculum.css';

/**
 * Thai TCAS A-Level Exam Track Switcher (`คณิต 1 รหัส 61` / `คณิต 2 รหัส 62`).
 * Persists selected track immediately to `UserProgressStoreV1.activeTrack`.
 */
export function TrackPicker() {
  const { store, setActiveTrack } = useProgress();
  const isMath1 = store.activeTrack === 'a-level-math1';
  const isMath2 = store.activeTrack === 'a-level-math2';

  return (
    <div className="track-picker" role="region" aria-label="เลือกสายวิชาสอบ A-Level">
      <span className="track-picker__label">สายวิชาสอบ A-Level</span>
      <div className="track-picker__group" role="group" aria-label="สลับระหว่างคณิต 1 และคณิต 2">
        <button
          type="button"
          className="track-picker__btn"
          data-testid="track-picker-math1"
          aria-pressed={isMath1}
          onClick={() => setActiveTrack('a-level-math1')}
        >
          <span>คณิต 1</span>
          <span className="track-picker__code">รหัส 61 · 6 บท</span>
        </button>
        <button
          type="button"
          className="track-picker__btn"
          data-testid="track-picker-math2"
          aria-pressed={isMath2}
          onClick={() => setActiveTrack('a-level-math2')}
        >
          <span>คณิต 2</span>
          <span className="track-picker__code">รหัส 62 · 3 บท</span>
        </button>
      </div>
    </div>
  );
}
