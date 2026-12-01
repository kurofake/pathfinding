import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Cell from './Cell.jsx';

describe('Cell', () => {
  it('có nhãn truy cập mô tả vị trí và loại ô', () => {
    render(<Cell row={2} col={4} kind="wall" />);
    const cell = screen.getByRole('gridcell');
    expect(cell).toHaveAccessibleName('Hàng 3, cột 5: tường');
    expect(cell).toHaveClass('cell', 'cell--wall');
    expect(cell).toHaveAttribute('data-row', '2');
    expect(cell).toHaveAttribute('tabindex', '-1');
  });

  it('thêm trạng thái animation vào class và nhãn', () => {
    render(<Cell row={0} col={0} kind="empty" status="path" focusable />);
    const cell = screen.getByRole('gridcell');
    expect(cell).toHaveClass('cell--path');
    expect(cell).toHaveAccessibleName('Hàng 1, cột 1: ô trống, thuộc đường đi');
    expect(cell).toHaveAttribute('tabindex', '0');
  });
});
