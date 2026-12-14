import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import type { ImportMode } from '../../types';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { createExportFilename, useProgress } from '../../storage';
import './progress.css';

/**
 * JSON Export / Import (Merge & Replace) and Reset Progress confirmation modal (F24).
 */
export function DataPortabilityPanel() {
  const { exportJson, importJson, resetAllProgress } = useProgress();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [importMode, setImportMode] = useState<ImportMode>('merge');
  const [statusMessage, setStatusMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleExport = () => {
    const jsonText = exportJson();
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = createExportFilename();
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage({
      ok: true,
      text: 'ส่งออกไฟล์สำรองความก้าวหน้าเรียบร้อยแล้ว',
    });
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importJson(text, importMode);
      setStatusMessage({
        ok: result.ok,
        text: result.messageTh,
      });
    } catch {
      setStatusMessage({
        ok: false,
        text: 'ไม่สามารถอ่านไฟล์ได้ กรุณาลองเลือกไฟล์ใหม่อีกครั้ง',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmReset = () => {
    resetAllProgress();
    setResetModalOpen(false);
    setStatusMessage({
      ok: true,
      text: 'ล้างข้อมูลการเรียนทั้งหมดกลับสู่ค่าเริ่มต้นเรียบร้อยแล้ว',
    });
  };

  return (
    <section className="editorial-section" aria-labelledby="portability-heading">
      <h2 id="portability-heading" className="editorial-section__title">
        สำรองข้อมูล โอนย้ายข้ามอุปกรณ์ และรีเซ็ตความก้าวหน้า
      </h2>

      {statusMessage ? (
        <div
          className={`portability-feedback ${
            statusMessage.ok ? 'portability-feedback--ok' : 'portability-feedback--err'
          }`}
          role={statusMessage.ok ? 'status' : 'alert'}
          aria-live={statusMessage.ok ? 'polite' : 'assertive'}
          style={{ marginBottom: 'var(--space-4)' }}
        >
          {statusMessage.text}
        </div>
      ) : null}

      <div className="portability-grid">
        <div className="portability-card">
          <h3 style={{ margin: 0, fontSize: 'var(--text-base)' }}>ส่งออกไฟล์สำรอง</h3>
          <p className="mcq-option__distractor" style={{ margin: 0 }}>
            ดาวน์โหลดประวัติการเรียน บุ๊กมาร์ก สูตรที่ปักหมุด แฟลชการ์ด และผลสอบเก็บไว้ในเครื่อง
          </p>
          <div>
            <Button
              variant="primary"
              size="md"
              data-testid="progress-export-btn"
              leftIcon={<Download size={15} aria-hidden="true" />}
              onClick={handleExport}
            >
              ส่งออกข้อมูลสำรอง (.json)
            </Button>
          </div>
        </div>

        <div className="portability-card">
          <h3 style={{ margin: 0, fontSize: 'var(--text-base)' }}>นำเข้าไฟล์สำรอง</h3>

          <div className="portability-mode-group" role="radiogroup" aria-label="รูปแบบการนำเข้าข้อมูล">
            <label className="portability-radio-label">
              <input
                type="radio"
                name="import-mode"
                value="merge"
                checked={importMode === 'merge'}
                onChange={() => setImportMode('merge')}
              />
              <span>ผสานข้อมูลกับของเดิม (Merge)</span>
            </label>
            <label className="portability-radio-label">
              <input
                type="radio"
                name="import-mode"
                value="replace"
                checked={importMode === 'replace'}
                onChange={() => setImportMode('replace')}
              />
              <span>แทนที่ข้อมูลทั้งหมด (Replace)</span>
            </label>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Upload size={15} aria-hidden="true" />
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              data-testid="progress-import-input"
              aria-label="เลือกไฟล์สำรองข้อมูล"
              onChange={(e) => void handleFileChange(e)}
            />
          </label>
        </div>

        <div className="portability-card">
          <h3 style={{ margin: 0, fontSize: 'var(--text-base)' }}>เริ่มต้นความก้าวหน้าใหม่</h3>
          <p className="mcq-option__distractor" style={{ margin: 0 }}>
            ล้างสถิติการทำโจทย์ บุ๊กมาร์ก และประวัติจำลองสอบทั้งหมดบนเบราว์เซอร์นี้
          </p>
          <div>
            <Button
              variant="secondary"
              size="md"
              data-testid="progress-reset-btn"
              leftIcon={<Trash2 size={15} aria-hidden="true" />}
              onClick={() => setResetModalOpen(true)}
            >
              รีเซ็ตความก้าวหน้าทั้งหมด
            </Button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="ยืนยันการรีเซ็ตความก้าวหน้าทั้งหมด"
        description="ข้อมูลบทเรียนที่อ่านแล้ว ประวัติทำโจทย์ แฟลชการ์ด และผลจำลองสอบจะถูกลบออกจากเครื่องนี้"
        testId="progress-reset-modal"
        footer={
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="ghost" size="sm" onClick={handleExport}>
              ส่งออกสำรองก่อนล้าง
            </Button>
            <Button variant="secondary" size="md" onClick={() => setResetModalOpen(false)}>
              ยกเลิก
            </Button>
            <Button
              variant="danger"
              size="md"
              data-testid="progress-reset-confirm-btn"
              onClick={handleConfirmReset}
            >
              ยืนยันล้างข้อมูลทั้งหมด
            </Button>
          </div>
        }
      >
        <p className="note-prose-p" style={{ fontSize: 'var(--text-sm)' }}>
          หากคุณต้องการเก็บประวัติเดิมไว้ แนะนำให้กดส่งออกไฟล์สำรองก่อนกดยืนยัน
        </p>
      </Modal>
    </section>
  );
}
