/** Định dạng số cho bảng, bỏ số 0 thừa ở phần thập phân. */
export function formatNumber(value, digits = 2) {
  return Number(value).toLocaleString('vi-VN', { maximumFractionDigits: digits });
}

function bestOf(results, key) {
  const values = results.filter((r) => r.found).map((r) => r[key]);
  return values.length ? Math.min(...values) : null;
}

/**
 * Bảng so sánh kết quả các thuật toán. Giá trị tốt nhất của mỗi cột được tô nổi bật;
 * bấm "Xem" để phát lại hoạt ảnh của thuật toán đó trên lưới.
 */
export default function ComparisonTable({ results, selected, onSelect }) {
  if (!results?.length) return null;

  const best = {
    pathLength: bestOf(results, 'pathLength'),
    visitedCount: bestOf(results, 'visitedCount'),
    executionTimeMs: bestOf(results, 'executionTimeMs'),
  };

  const cell = (result, key, digits) => {
    if (!result.found) return <td>—</td>;
    const isBest = result[key] === best[key];
    return (
      <td className={isBest ? 'is-best' : undefined}>
        {formatNumber(result[key], digits)}
        {isBest && <span className="visually-hidden"> (tốt nhất)</span>}
      </td>
    );
  };

  return (
    <section className="panel comparison" aria-labelledby="compare-title">
      <h2 id="compare-title" className="panel__title">So sánh thuật toán</h2>
      <div className="table-wrap">
        <table>
          <caption className="visually-hidden">
            Kết quả chạy các thuật toán trên cùng ma trận. Ô tô đậm là giá trị tốt nhất.
          </caption>
          <thead>
            <tr>
              <th scope="col">Thuật toán</th>
              <th scope="col">Kết quả</th>
              <th scope="col">Độ dài</th>
              <th scope="col">Số bước</th>
              <th scope="col">Ô đã duyệt</th>
              <th scope="col">Thời gian (ms)</th>
              <th scope="col">
                <span className="visually-hidden">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.algorithm} className={selected === r.algorithm ? 'is-selected' : undefined}>
                <th scope="row">{r.algorithmName}</th>
                <td>
                  <span className={`badge ${r.found ? 'badge--ok' : 'badge--fail'}`}>
                    {r.found ? 'Tìm thấy' : 'Không có đường'}
                  </span>
                </td>
                {cell(r, 'pathLength', 3)}
                <td>{r.found ? r.pathSteps : '—'}</td>
                {cell(r, 'visitedCount', 0)}
                {cell(r, 'executionTimeMs', 3)}
                <td>
                  <button
                    type="button"
                    className="btn btn--small"
                    onClick={() => onSelect(r)}
                    aria-label={`Xem hoạt ảnh ${r.algorithmName}`}
                  >
                    Xem
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
