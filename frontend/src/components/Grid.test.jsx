import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Grid from './Grid.jsx';
import { createWalls } from '../utils/grid.js';

const start = { row: 0, col: 0 };
const end = { row: 2, col: 3 };

function renderGrid(props = {}) {
  const dispatch = vi.fn();
  const walls = props.walls ?? createWalls(3, 4);
  render(<Grid walls={walls} start={start} end={end} tool="wall" dispatch={dispatch} {...props} />);
  return dispatch;
}

const cellAt = (row, col) => screen.getByRole('grid').querySelector(`[data-row="${row}"][data-col="${col}"]`);

describe('Grid', () => {
  it('hiển thị đúng số hàng, số ô và điểm đầu/đích', () => {
    renderGrid();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getAllByRole('gridcell')).toHaveLength(12);
    expect(cellAt(0, 0)).toHaveClass('cell--start');
    expect(cellAt(2, 3)).toHaveClass('cell--end');
  });

  it('bấm vào ô trống để vẽ tường và kéo để vẽ tiếp', () => {
    const dispatch = renderGrid();
    fireEvent.pointerDown(cellAt(1, 1), { button: 0 });
    fireEvent.pointerOver(cellAt(1, 2));
    fireEvent.pointerUp(window);
    fireEvent.pointerOver(cellAt(0, 3));

    expect(dispatch.mock.calls).toEqual([
      [{ type: 'PAINT', row: 1, col: 1, value: true }],
      [{ type: 'PAINT', row: 1, col: 2, value: true }],
    ]);
  });

  it('bấm vào tường sẽ xóa tường', () => {
    const walls = createWalls(3, 4);
    walls[1][1] = true;
    const dispatch = renderGrid({ walls });
    fireEvent.pointerDown(cellAt(1, 1), { button: 0 });
    expect(dispatch).toHaveBeenCalledWith({ type: 'PAINT', row: 1, col: 1, value: false });
  });

  it('kéo điểm đầu để di chuyển và bỏ qua ô tường', () => {
    const walls = createWalls(3, 4);
    walls[0][1] = true;
    const dispatch = renderGrid({ walls });
    fireEvent.pointerDown(cellAt(0, 0), { button: 0 });
    fireEvent.pointerOver(cellAt(0, 1));
    fireEvent.pointerOver(cellAt(1, 1));

    expect(dispatch.mock.calls).toEqual([[{ type: 'SET_START', row: 1, col: 1 }]]);
  });

  it('công cụ điểm đích đặt điểm đích khi bấm', () => {
    const dispatch = renderGrid({ tool: 'end' });
    fireEvent.pointerDown(cellAt(1, 2), { button: 0 });
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_END', row: 1, col: 2 });
  });

  it('chuột phải không làm gì', () => {
    const dispatch = renderGrid();
    fireEvent.pointerDown(cellAt(1, 1), { button: 2 });
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('điều hướng bằng bàn phím và dùng phím tắt', () => {
    const dispatch = renderGrid();
    const first = cellAt(0, 0);
    expect(first).toHaveAttribute('tabindex', '0');
    first.focus();

    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(cellAt(0, 1)).toHaveFocus();
    expect(cellAt(0, 1)).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(cellAt(0, 1), { key: 'ArrowDown' });
    expect(cellAt(1, 1)).toHaveFocus();

    fireEvent.keyDown(cellAt(1, 1), { key: 'Enter' });
    fireEvent.keyDown(cellAt(1, 1), { key: 'S' });
    fireEvent.keyDown(cellAt(1, 1), { key: 'e' });
    fireEvent.keyDown(cellAt(1, 1), { key: 'End' });
    expect(cellAt(1, 3)).toHaveFocus();

    expect(dispatch.mock.calls).toEqual([
      [{ type: 'TOGGLE_WALL', row: 1, col: 1 }],
      [{ type: 'SET_START', row: 1, col: 1 }],
      [{ type: 'SET_END', row: 1, col: 1 }],
    ]);
  });

  it('không cho focus đi ra ngoài lưới', () => {
    renderGrid();
    cellAt(0, 0).focus();
    fireEvent.keyDown(cellAt(0, 0), { key: 'ArrowUp' });
    fireEvent.keyDown(cellAt(0, 0), { key: 'ArrowLeft' });
    expect(cellAt(0, 0)).toHaveFocus();
  });

  it('tô các ô đã duyệt và đường đi theo bước animation', () => {
    const result = {
      visited: [start, { row: 0, col: 1 }, { row: 1, col: 1 }],
      path: [start, { row: 0, col: 1 }],
    };
    const { rerender } = render(
      <Grid walls={createWalls(3, 4)} start={start} end={end} tool="wall" dispatch={vi.fn()} result={result} step={2} />,
    );
    expect(cellAt(0, 1)).toHaveClass('cell--current');
    expect(cellAt(1, 1)).not.toHaveClass('cell--visited');

    rerender(
      <Grid walls={createWalls(3, 4)} start={start} end={end} tool="wall" dispatch={vi.fn()} result={result} step={5} />,
    );
    expect(cellAt(1, 1)).toHaveClass('cell--visited');
    expect(cellAt(0, 1)).toHaveClass('cell--path');
  });
});
