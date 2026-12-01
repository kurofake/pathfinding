import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MatrixInput from './MatrixInput.jsx';

describe('MatrixInput', () => {
  it('nạp ma trận hợp lệ', async () => {
    const onLoad = vi.fn();
    render(<MatrixInput onLoad={onLoad} getCurrentText={() => ''} />);
    fireEvent.change(screen.getByLabelText(/Mỗi dòng là một hàng/), { target: { value: 'S 1\n0 E' } });
    await userEvent.click(screen.getByRole('button', { name: 'Nạp ma trận' }));

    expect(onLoad).toHaveBeenCalledWith({
      ok: true,
      walls: [[false, true], [false, false]],
      start: { row: 0, col: 0 },
      end: { row: 1, col: 1 },
    });
    expect(screen.getByRole('status')).toHaveTextContent('Đã nạp ma trận 2x2');
  });

  it('báo lỗi và không nạp khi ma trận sai', async () => {
    const onLoad = vi.fn();
    render(<MatrixInput onLoad={onLoad} getCurrentText={() => ''} />);
    fireEvent.change(screen.getByLabelText(/Mỗi dòng là một hàng/), { target: { value: '0 0\n0' } });
    await userEvent.click(screen.getByRole('button', { name: 'Nạp ma trận' }));

    expect(onLoad).not.toHaveBeenCalled();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Dòng 2 có 1 ô');
    expect(alert).toHaveTextContent('Thiếu điểm bắt đầu (S)');
  });

  it('lấy text từ lưới hiện tại', async () => {
    render(<MatrixInput onLoad={vi.fn()} getCurrentText={() => 'S 0\n0 E'} />);
    await userEvent.click(screen.getByRole('button', { name: 'Lấy từ lưới' }));
    expect(screen.getByLabelText(/Mỗi dòng là một hàng/)).toHaveValue('S 0\n0 E');
  });
});
