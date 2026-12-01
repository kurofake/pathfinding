import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Cell from './Cell.jsx';
import { samePoint } from '../utils/grid.js';

/** Đánh chỉ số thứ tự cho các ô để tra trạng thái animation trong O(1). */
function buildIndex(points, cols) {
  const index = new Map();
  points?.forEach((p, i) => index.set(p.row * cols + p.col, i));
  return index;
}

function readCell(target) {
  const el = target?.closest?.('[data-row]');
  if (!el) return null;
  return { row: Number(el.dataset.row), col: Number(el.dataset.col) };
}

/**
 * Lưới tương tác: bấm/kéo để vẽ tường, kéo điểm đầu/đích để di chuyển,
 * điều hướng bằng phím mũi tên và thao tác bằng Enter/Space hoặc phím tắt S, E, W.
 */
export default function Grid({ walls, start, end, tool, dispatch, result, step = 0 }) {
  const rows = walls.length;
  const cols = walls[0].length;
  const containerRef = useRef(null);
  const dragRef = useRef(null);
  const [focus, setFocus] = useState({ row: 0, col: 0 });

  // Giữ ô focus trong biên khi đổi kích thước lưới
  const focusRow = Math.min(focus.row, rows - 1);
  const focusCol = Math.min(focus.col, cols - 1);

  const visitedIndex = useMemo(() => buildIndex(result?.visited, cols), [result, cols]);
  const pathIndex = useMemo(() => buildIndex(result?.path, cols), [result, cols]);
  const visitedTotal = result?.visited?.length ?? 0;
  const visitedShown = Math.min(step, visitedTotal);
  const pathShown = Math.max(0, step - visitedTotal);

  const applyTool = useCallback(
    (row, col) => {
      if (tool === 'start') dispatch({ type: 'SET_START', row, col });
      else if (tool === 'end') dispatch({ type: 'SET_END', row, col });
      else if (tool === 'erase') dispatch({ type: 'PAINT', row, col, value: false });
      else dispatch({ type: 'TOGGLE_WALL', row, col });
    },
    [tool, dispatch],
  );

  useEffect(() => {
    const stop = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, []);

  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const cell = readCell(event.target);
    if (!cell) return;
    event.preventDefault();
    // Trên cảm ứng trình duyệt tự "capture" con trỏ vào ô đầu tiên; nhả ra để pointerover chạy trên các ô khác
    if (event.pointerId !== undefined && event.target.hasPointerCapture?.(event.pointerId)) {
      event.target.releasePointerCapture(event.pointerId);
    }
    setFocus(cell);

    if (samePoint(cell, start)) {
      dragRef.current = { mode: 'move', type: 'SET_START' };
    } else if (samePoint(cell, end)) {
      dragRef.current = { mode: 'move', type: 'SET_END' };
    } else if (tool === 'wall' || tool === 'erase') {
      const value = tool === 'wall' ? !walls[cell.row][cell.col] : false;
      dragRef.current = { mode: 'paint', value };
      dispatch({ type: 'PAINT', ...cell, value });
    } else {
      applyTool(cell.row, cell.col);
    }
  };

  const handlePointerOver = (event) => {
    const drag = dragRef.current;
    if (!drag) return;
    const cell = readCell(event.target);
    if (!cell) return;
    if (drag.mode === 'paint') {
      dispatch({ type: 'PAINT', ...cell, value: drag.value });
    } else if (!walls[cell.row][cell.col]) {
      // Khi kéo điểm đầu/đích thì đi vòng qua tường, không xóa tường trên đường kéo
      dispatch({ type: drag.type, ...cell });
    }
  };

  const moveFocus = (row, col) => {
    const next = { row: Math.max(0, Math.min(rows - 1, row)), col: Math.max(0, Math.min(cols - 1, col)) };
    setFocus(next);
    containerRef.current?.querySelector(`[data-row="${next.row}"][data-col="${next.col}"]`)?.focus();
  };

  const handleKeyDown = (event) => {
    const cell = readCell(event.target);
    if (!cell) return;
    const { row, col } = cell;
    const keyActions = {
      ArrowUp: () => moveFocus(row - 1, col),
      ArrowDown: () => moveFocus(row + 1, col),
      ArrowLeft: () => moveFocus(row, col - 1),
      ArrowRight: () => moveFocus(row, col + 1),
      Home: () => moveFocus(row, 0),
      End: () => moveFocus(row, cols - 1),
      Enter: () => applyTool(row, col),
      ' ': () => applyTool(row, col),
      s: () => dispatch({ type: 'SET_START', row, col }),
      e: () => dispatch({ type: 'SET_END', row, col }),
      w: () => dispatch({ type: 'TOGGLE_WALL', row, col }),
    };
    const action = keyActions[event.key.length === 1 ? event.key.toLowerCase() : event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const rowElements = [];
  for (let r = 0; r < rows; r++) {
    const cells = [];
    for (let c = 0; c < cols; c++) {
      const point = { row: r, col: c };
      let kind = 'empty';
      if (samePoint(point, start)) kind = 'start';
      else if (samePoint(point, end)) kind = 'end';
      else if (walls[r][c]) kind = 'wall';

      let status = 'none';
      const key = r * cols + c;
      const p = pathIndex.get(key);
      const v = visitedIndex.get(key);
      if (p !== undefined && p < pathShown) status = 'path';
      else if (v !== undefined && v < visitedShown) status = v === visitedShown - 1 && pathShown === 0 ? 'current' : 'visited';

      cells.push(
        <Cell key={c} row={r} col={c} kind={kind} status={status} focusable={r === focusRow && c === focusCol} />,
      );
    }
    rowElements.push(
      <div role="row" className="grid__row" key={r}>
        {cells}
      </div>,
    );
  }

  return (
    <div
      ref={containerRef}
      role="grid"
      aria-label={`Lưới ${rows} hàng, ${cols} cột. Dùng phím mũi tên để di chuyển, Enter để dùng công cụ, S đặt điểm đầu, E đặt điểm đích, W bật/tắt tường.`}
      aria-rowcount={rows}
      aria-colcount={cols}
      className="grid"
      style={{ '--cols': cols }}
      onPointerDown={handlePointerDown}
      onPointerOver={handlePointerOver}
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => e.preventDefault()}
    >
      {rowElements}
    </div>
  );
}
