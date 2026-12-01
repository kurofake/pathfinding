import { useState } from 'react';
import { parseMatrixText } from '../utils/grid.js';

const PLACEHOLDER = `S 0 0 1 0
1 1 0 1 0
0 0 0 0 E`;

/**
 * Nhập ma trận bằng cách dán text: 0 trống, 1 tường, S điểm đầu, E điểm đích.
 */
export default function MatrixInput({ onLoad, getCurrentText, disabled }) {
  const [text, setText] = useState('');
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState('');

  const handleApply = () => {
    const parsed = parseMatrixText(text);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      setMessage('');
      return;
    }
    setErrors([]);
    setMessage(`Đã nạp ma trận ${parsed.walls.length}x${parsed.walls[0].length}`);
    onLoad(parsed);
  };

  const handleExport = () => {
    setText(getCurrentText());
    setErrors([]);
    setMessage('Đã chép lưới hiện tại vào ô nhập');
  };

  return (
    <details className="panel matrix-input">
      <summary className="panel__title">Nhập ma trận dạng text</summary>
      <div className="field">
        <label htmlFor="matrix-text">
          Mỗi dòng là một hàng; dùng <code>0</code> trống, <code>1</code> tường, <code>S</code> đầu,{' '}
          <code>E</code> đích
        </label>
        <textarea
          id="matrix-text"
          rows={6}
          spellCheck={false}
          placeholder={PLACEHOLDER}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-invalid={errors.length > 0}
          aria-describedby={errors.length ? 'matrix-errors' : undefined}
        />
      </div>
      <div className="button-row">
        <button type="button" className="btn" onClick={handleApply} disabled={disabled}>
          Nạp ma trận
        </button>
        <button type="button" className="btn" onClick={handleExport}>
          Lấy từ lưới
        </button>
      </div>
      {errors.length > 0 && (
        <ul id="matrix-errors" className="field-errors" role="alert">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {message && (
        <p className="hint" role="status">
          {message}
        </p>
      )}
    </details>
  );
}
