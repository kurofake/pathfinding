import { describe, expect, it } from 'vitest';
import { createInitialState, gridReducer } from './useGridReducer.js';

const base = () => createInitialState(5, 6);

describe('gridReducer', () => {
  it('trạng thái ban đầu có điểm đầu/đích mặc định', () => {
    const state = base();
    expect(state.walls).toHaveLength(5);
    expect(state.walls[0]).toHaveLength(6);
    expect(state.start).toEqual({ row: 2, col: 1 });
    expect(state.end).toEqual({ row: 2, col: 4 });
    expect(state.tool).toBe('wall');
  });

  it('TOGGLE_WALL bật/tắt tường nhưng bỏ qua điểm đầu/đích', () => {
    let state = gridReducer(base(), { type: 'TOGGLE_WALL', row: 0, col: 0 });
    expect(state.walls[0][0]).toBe(true);
    state = gridReducer(state, { type: 'TOGGLE_WALL', row: 0, col: 0 });
    expect(state.walls[0][0]).toBe(false);

    const before = base();
    expect(gridReducer(before, { type: 'TOGGLE_WALL', row: 2, col: 1 })).toBe(before);
  });

  it('PAINT không tạo state mới nếu giá trị không đổi', () => {
    const state = base();
    expect(gridReducer(state, { type: 'PAINT', row: 0, col: 0, value: false })).toBe(state);
    const painted = gridReducer(state, { type: 'PAINT', row: 0, col: 0, value: true });
    expect(painted.walls[0][0]).toBe(true);
    // Các hàng không bị sửa vẫn giữ nguyên tham chiếu
    expect(painted.walls[1]).toBe(state.walls[1]);
  });

  it('SET_START gỡ tường tại ô mới và không cho trùng điểm đích', () => {
    let state = gridReducer(base(), { type: 'TOGGLE_WALL', row: 0, col: 0 });
    state = gridReducer(state, { type: 'SET_START', row: 0, col: 0 });
    expect(state.start).toEqual({ row: 0, col: 0 });
    expect(state.walls[0][0]).toBe(false);

    const unchanged = gridReducer(state, { type: 'SET_START', row: 2, col: 4 });
    expect(unchanged).toBe(state);
  });

  it('SET_END đặt điểm đích', () => {
    const state = gridReducer(base(), { type: 'SET_END', row: 4, col: 5 });
    expect(state.end).toEqual({ row: 4, col: 5 });
  });

  it('RESIZE giữ tường cũ và đưa điểm ra ngoài biên về mặc định', () => {
    let state = gridReducer(base(), { type: 'TOGGLE_WALL', row: 0, col: 0 });
    state = gridReducer(state, { type: 'SET_END', row: 4, col: 5 });
    state = gridReducer(state, { type: 'RESIZE', rows: 3, cols: 3 });
    expect(state.walls).toHaveLength(3);
    expect(state.walls[0]).toEqual([true, false, false]);
    expect(state.start).toEqual({ row: 2, col: 1 });
    expect(state.end).toEqual({ row: 1, col: 2 });
  });

  it('RESIZE xử lý khi điểm cũ trùng điểm mặc định', () => {
    let state = gridReducer(base(), { type: 'SET_START', row: 1, col: 2 });
    state = gridReducer(state, { type: 'SET_END', row: 4, col: 5 });
    state = gridReducer(state, { type: 'RESIZE', rows: 3, cols: 3 });
    expect(state.start).not.toEqual(state.end);
  });

  it('LOAD, CLEAR_WALLS và RESET', () => {
    const walls = [[false, true], [false, false]];
    let state = gridReducer(base(), { type: 'LOAD', walls, start: { row: 0, col: 0 }, end: { row: 1, col: 1 } });
    expect(state.walls).toBe(walls);

    state = gridReducer(state, { type: 'CLEAR_WALLS' });
    expect(state.walls.flat().some(Boolean)).toBe(false);

    state = gridReducer({ ...state, tool: 'erase' }, { type: 'RESET' });
    expect(state.tool).toBe('erase');
    expect(state.start).toEqual({ row: 1, col: 0 });
  });

  it('SET_TOOL và action lạ', () => {
    const state = base();
    expect(gridReducer(state, { type: 'SET_TOOL', tool: 'end' }).tool).toBe('end');
    expect(gridReducer(state, { type: 'UNKNOWN' })).toBe(state);
  });
});
