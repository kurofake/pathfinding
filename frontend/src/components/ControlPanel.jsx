import { useEffect, useState } from 'react';
import { MAX_SIZE, MIN_SIZE, validateSize } from '../utils/grid.js';

const TOOLS = [
  { id: 'wall', label: 'Tường', hint: 'Bấm hoặc kéo để vẽ/xóa tường' },
  { id: 'erase', label: 'Tẩy', hint: 'Kéo để xóa tường' },
  { id: 'start', label: 'Điểm đầu', hint: 'Bấm vào ô để đặt điểm bắt đầu' },
  { id: 'end', label: 'Điểm đích', hint: 'Bấm vào ô để đặt điểm đích' },
];

/**
 * Bảng điều khiển lưới: kích thước, công cụ vẽ và các thao tác nhanh.
 */
export default function ControlPanel({ rows, cols, tool, onResize, onToolChange, onRandom, onClearWalls, onReset, disabled }) {
  const [rowsInput, setRowsInput] = useState(String(rows));
  const [colsInput, setColsInput] = useState(String(cols));
  const [errors, setErrors] = useState([]);

  // Đồng bộ lại ô nhập khi kích thước đổi từ nơi khác (ví dụ dán ma trận)
  useEffect(() => {
    setRowsInput(String(rows));
    setColsInput(String(cols));
  }, [rows, cols]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = [validateSize(rowsInput.trim(), 'hàng'), validateSize(colsInput.trim(), 'cột')].filter(Boolean);
    setErrors(found);
    if (found.length === 0) {
      onResize(Number(rowsInput), Number(colsInput));
    }
  };

  const activeHint = TOOLS.find((t) => t.id === tool)?.hint;

  return (
    <section className="panel" aria-labelledby="grid-panel-title">
      <h2 id="grid-panel-title" className="panel__title">Ma trận</h2>

      <form className="size-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="rows-input">Số hàng</label>
          <input
            id="rows-input"
            type="number"
            inputMode="numeric"
            min={MIN_SIZE}
            max={MAX_SIZE}
            value={rowsInput}
            onChange={(e) => setRowsInput(e.target.value)}
            aria-invalid={errors.some((e) => e.includes('hàng'))}
            aria-describedby={errors.length ? 'size-errors' : undefined}
          />
        </div>
        <div className="field">
          <label htmlFor="cols-input">Số cột</label>
          <input
            id="cols-input"
            type="number"
            inputMode="numeric"
            min={MIN_SIZE}
            max={MAX_SIZE}
            value={colsInput}
            onChange={(e) => setColsInput(e.target.value)}
            aria-invalid={errors.some((e) => e.includes('cột'))}
            aria-describedby={errors.length ? 'size-errors' : undefined}
          />
        </div>
        <button type="submit" className="btn" disabled={disabled}>
          Áp dụng
        </button>
      </form>
      {errors.length > 0 && (
        <ul id="size-errors" className="field-errors" role="alert">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <fieldset className="tool-group">
        <legend>Công cụ vẽ</legend>
        <div className="segmented">
          {TOOLS.map((t) => (
            <label key={t.id} className={`segmented__item segmented__item--${t.id}`}>
              <input
                type="radio"
                name="tool"
                value={t.id}
                checked={tool === t.id}
                onChange={() => onToolChange(t.id)}
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
        <p className="hint">{activeHint}</p>
      </fieldset>

      <div className="button-row">
        <button type="button" className="btn" onClick={onRandom} disabled={disabled}>
          Ngẫu nhiên
        </button>
        <button type="button" className="btn" onClick={onClearWalls} disabled={disabled}>
          Xóa tường
        </button>
        <button type="button" className="btn" onClick={onReset} disabled={disabled}>
          Đặt lại
        </button>
      </div>
    </section>
  );
}
