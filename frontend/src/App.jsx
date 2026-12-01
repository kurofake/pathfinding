import { useCallback, useEffect, useRef, useState } from 'react';
import Grid from './components/Grid.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import AlgorithmSelector from './components/AlgorithmSelector.jsx';
import AnimationControls from './components/AnimationControls.jsx';
import ComparisonTable from './components/ComparisonTable.jsx';
import MatrixInput from './components/MatrixInput.jsx';
import ResultSummary from './components/ResultSummary.jsx';
import Legend from './components/Legend.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import ErrorAlert from './components/ErrorAlert.jsx';
import { useGridReducer } from './hooks/useGridReducer.js';
import { useAnimation } from './hooks/useAnimation.js';
import { useTheme } from './hooks/useTheme.js';
import { compare, solve } from './api/pathfindingApi.js';
import { gridToText, randomWalls, toRequest, validateGrid } from './utils/grid.js';

const totalSteps = (result) => result.visited.length + result.path.length;

export default function App() {
  const { theme, toggle } = useTheme();
  const [grid, dispatch] = useGridReducer();
  const [algorithm, setAlgorithm] = useState('A_STAR');
  const [directions, setDirections] = useState(4);
  const [result, setResult] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const animation = useAnimation();
  const { start: startAnimation, clear: clearAnimation } = animation;
  const abortRef = useRef(null);

  const rows = grid.walls.length;
  const cols = grid.walls[0].length;

  // Kết quả cũ không còn đúng khi lưới hoặc số hướng thay đổi
  useEffect(() => {
    setResult(null);
    setComparison(null);
    clearAnimation();
  }, [grid.walls, grid.start, grid.end, directions, clearAnimation]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const showResult = useCallback(
    (data) => {
      setResult(data);
      startAnimation(totalSteps(data));
    },
    [startAnimation],
  );

  /** Validate phía client, gọi API và xử lý trạng thái tải/lỗi chung cho cả solve và compare. */
  const callApi = async (kind, request, onSuccess) => {
    const errors = validateGrid(grid);
    if (errors.length > 0) {
      setError({ message: 'Ma trận chưa hợp lệ', details: errors });
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(kind);
    setError(null);
    try {
      onSuccess(await request(controller.signal));
    } catch (e) {
      if (e.name !== 'AbortError') setError(e);
    } finally {
      if (abortRef.current === controller) setLoading(null);
    }
  };

  const handleSolve = () =>
    callApi('solve', (signal) => solve(toRequest(grid, directions, algorithm), signal), showResult);

  const handleCompare = () =>
    callApi(
      'compare',
      (signal) => compare(toRequest(grid, directions), signal),
      (data) => {
        setComparison(data.results);
        const current = data.results.find((r) => r.algorithm === algorithm) ?? data.results[0];
        if (current) showResult(current);
      },
    );

  const handleSelectComparison = (r) => {
    setAlgorithm(r.algorithm);
    showResult(r);
  };

  const handleRandom = () =>
    dispatch({ type: 'LOAD', walls: randomWalls(rows, cols, grid.start, grid.end), start: grid.start, end: grid.end });

  const busy = loading !== null;

  return (
    <div className="app">
      <a className="skip-link" href="#grid-area">
        Bỏ qua tới lưới
      </a>
      <header className="app__header">
        <div>
          <h1>Pathfinding Visualizer</h1>
          <p className="app__subtitle">Trực quan hóa BFS, DFS, Dijkstra, A* và Greedy Best-First trên ma trận</p>
        </div>
        <ThemeToggle theme={theme} onToggle={toggle} />
      </header>

      <main className="layout">
        <aside className="sidebar" aria-label="Bảng điều khiển">
          <ControlPanel
            rows={rows}
            cols={cols}
            tool={grid.tool}
            onResize={(r, c) => dispatch({ type: 'RESIZE', rows: r, cols: c })}
            onToolChange={(tool) => dispatch({ type: 'SET_TOOL', tool })}
            onRandom={handleRandom}
            onClearWalls={() => dispatch({ type: 'CLEAR_WALLS' })}
            onReset={() => dispatch({ type: 'RESET' })}
            disabled={busy}
          />

          <AlgorithmSelector
            algorithm={algorithm}
            directions={directions}
            onAlgorithmChange={setAlgorithm}
            onDirectionsChange={setDirections}
            disabled={busy}
          >
            <div className="button-row">
              <button type="button" className="btn btn--primary" onClick={handleSolve} disabled={busy}>
                {loading === 'solve' ? 'Đang tìm...' : 'Tìm đường'}
              </button>
              <button type="button" className="btn" onClick={handleCompare} disabled={busy}>
                {loading === 'compare' ? 'Đang so sánh...' : 'So sánh tất cả'}
              </button>
            </div>
          </AlgorithmSelector>

          <AnimationControls animation={animation} />

          <MatrixInput
            onLoad={({ walls, start, end }) => dispatch({ type: 'LOAD', walls, start, end })}
            getCurrentText={() => gridToText(grid)}
            disabled={busy}
          />
        </aside>

        <section className="workspace" aria-label="Khu vực lưới">
          <ErrorAlert error={error} onDismiss={() => setError(null)} />
          <ResultSummary result={result} />
          <div id="grid-area" className="grid-card" aria-busy={busy}>
            <Grid
              walls={grid.walls}
              start={grid.start}
              end={grid.end}
              tool={grid.tool}
              dispatch={dispatch}
              result={result}
              step={animation.step}
            />
          </div>
          <Legend />
          <ComparisonTable results={comparison} selected={result?.algorithm} onSelect={handleSelectComparison} />
        </section>
      </main>

      <footer className="app__footer">
        Phím tắt trên lưới: mũi tên để di chuyển, Enter/Space dùng công cụ, S đặt điểm đầu, E đặt điểm đích, W
        bật/tắt tường.
      </footer>
    </div>
  );
}
