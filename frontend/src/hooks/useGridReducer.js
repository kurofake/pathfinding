import { useReducer } from 'react';
import { createWalls, defaultEndpoints, inBounds, samePoint } from '../utils/grid.js';

export const DEFAULT_ROWS = 15;
export const DEFAULT_COLS = 25;

export function createInitialState(rows = DEFAULT_ROWS, cols = DEFAULT_COLS) {
  return {
    walls: createWalls(rows, cols),
    ...defaultEndpoints(rows, cols),
    tool: 'wall',
  };
}

function setCell(walls, row, col, value) {
  if (walls[row][col] === value) return walls;
  const next = walls.slice();
  next[row] = walls[row].slice();
  next[row][col] = value;
  return next;
}

function isEndpoint(state, row, col) {
  return samePoint(state.start, { row, col }) || samePoint(state.end, { row, col });
}

/**
 * Reducer cho lưới. Mọi thay đổi đều tạo mảng mới để React.memo ở Cell
 * so sánh được bằng tham chiếu.
 */
export function gridReducer(state, action) {
  switch (action.type) {
    case 'SET_TOOL':
      return { ...state, tool: action.tool };

    case 'PAINT': {
      const { row, col, value } = action;
      if (isEndpoint(state, row, col)) return state;
      const walls = setCell(state.walls, row, col, value);
      return walls === state.walls ? state : { ...state, walls };
    }

    case 'TOGGLE_WALL': {
      const { row, col } = action;
      if (isEndpoint(state, row, col)) return state;
      return { ...state, walls: setCell(state.walls, row, col, !state.walls[row][col]) };
    }

    case 'SET_START':
    case 'SET_END': {
      const key = action.type === 'SET_START' ? 'start' : 'end';
      const other = key === 'start' ? state.end : state.start;
      const point = { row: action.row, col: action.col };
      if (samePoint(point, other) || samePoint(point, state[key])) return state;
      // Đặt điểm lên tường thì gỡ tường đi, thuận tay hơn là từ chối
      return { ...state, [key]: point, walls: setCell(state.walls, point.row, point.col, false) };
    }

    case 'RESIZE': {
      const { rows, cols } = action;
      const walls = Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => Boolean(state.walls[r]?.[c])),
      );
      const defaults = defaultEndpoints(rows, cols);
      let start = inBounds(state.start, rows, cols) ? state.start : defaults.start;
      let end = inBounds(state.end, rows, cols) ? state.end : defaults.end;
      if (samePoint(start, end)) {
        start = defaults.start;
        end = defaults.end;
      }
      walls[start.row][start.col] = false;
      walls[end.row][end.col] = false;
      return { ...state, walls, start, end };
    }

    case 'LOAD':
      return { ...state, walls: action.walls, start: action.start, end: action.end };

    case 'CLEAR_WALLS':
      return { ...state, walls: createWalls(state.walls.length, state.walls[0].length) };

    case 'RESET': {
      const rows = state.walls.length;
      const cols = state.walls[0].length;
      return { ...createInitialState(rows, cols), tool: state.tool };
    }

    default:
      return state;
  }
}

export function useGridReducer(rows, cols) {
  return useReducer(gridReducer, undefined, () => createInitialState(rows, cols));
}
