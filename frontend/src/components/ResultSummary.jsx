import { formatNumber } from './ComparisonTable.jsx';

/**
 * Tóm tắt kết quả của thuật toán đang hiển thị trên lưới.
 */
export default function ResultSummary({ result }) {
  if (!result) {
    return (
      <p className="summary summary--empty" role="status">
        Vẽ tường, chọn điểm đầu/đích rồi bấm <strong>Tìm đường</strong>.
      </p>
    );
  }

  return (
    <div className="summary" role="status" aria-live="polite">
      <span className="summary__title">{result.algorithmName}</span>
      <span className={`badge ${result.found ? 'badge--ok' : 'badge--fail'}`}>
        {result.found ? 'Tìm thấy đường đi' : 'Không có đường đi'}
      </span>
      <dl className="summary__stats">
        <div>
          <dt>Độ dài</dt>
          <dd>{result.found ? formatNumber(result.pathLength, 3) : '—'}</dd>
        </div>
        <div>
          <dt>Số bước</dt>
          <dd>{result.found ? result.pathSteps : '—'}</dd>
        </div>
        <div>
          <dt>Ô đã duyệt</dt>
          <dd>{result.visitedCount}</dd>
        </div>
        <div>
          <dt>Thời gian</dt>
          <dd>{formatNumber(result.executionTimeMs, 3)} ms</dd>
        </div>
      </dl>
    </div>
  );
}
