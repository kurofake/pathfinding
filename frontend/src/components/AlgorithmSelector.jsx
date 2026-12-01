import { ALGORITHMS } from '../utils/grid.js';

/**
 * Chọn thuật toán và số hướng di chuyển.
 */
export default function AlgorithmSelector({
  algorithm,
  directions,
  onAlgorithmChange,
  onDirectionsChange,
  disabled,
  children,
}) {
  const selected = ALGORITHMS.find((a) => a.id === algorithm);
  const heuristic = directions === 8 ? 'Octile' : 'Manhattan';

  return (
    <section className="panel" aria-labelledby="algo-panel-title">
      <h2 id="algo-panel-title" className="panel__title">Thuật toán</h2>

      <div className="field">
        <label htmlFor="algorithm-select">Chọn thuật toán</label>
        <select
          id="algorithm-select"
          value={algorithm}
          onChange={(e) => onAlgorithmChange(e.target.value)}
          disabled={disabled}
          aria-describedby="algorithm-description"
        >
          {ALGORITHMS.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      <p id="algorithm-description" className="hint">
        {selected?.description}
        {(algorithm === 'A_STAR' || algorithm === 'GREEDY') && ` Heuristic: ${heuristic}.`}
      </p>

      <fieldset className="tool-group">
        <legend>Hướng di chuyển</legend>
        <div className="segmented">
          {[4, 8].map((d) => (
            <label key={d} className="segmented__item">
              <input
                type="radio"
                name="directions"
                value={d}
                checked={directions === d}
                onChange={() => onDirectionsChange(d)}
                disabled={disabled}
              />
              <span>{d === 4 ? '4 hướng' : '8 hướng (có chéo)'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {children}
    </section>
  );
}
