import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ControlPanel from './ControlPanel.jsx';

function setup(props = {}) {
  const handlers = {
    onResize: vi.fn(),
    onToolChange: vi.fn(),
    onRandom: vi.fn(),
    onClearWalls: vi.fn(),
    onReset: vi.fn(),
  };
  const utils = render(<ControlPanel rows={15} cols={25} tool="wall" {...handlers} {...props} />);
  return { ...handlers, ...utils, user: userEvent.setup() };
}

describe('ControlPanel', () => {
  it('đổi kích thước khi nhập hợp lệ', async () => {
    const { user, onResize } = setup();
    await user.clear(screen.getByLabelText('Số hàng'));
    await user.type(screen.getByLabelText('Số hàng'), '20');
    await user.click(screen.getByRole('button', { name: 'Áp dụng' }));
    expect(onResize).toHaveBeenCalledWith(20, 25);
  });

  it('báo lỗi tiếng Việt khi nhập sai', async () => {
    const { user, onResize } = setup();
    await user.clear(screen.getByLabelText('Số hàng'));
    await user.clear(screen.getByLabelText('Số cột'));
    await user.type(screen.getByLabelText('Số cột'), '500');
    await user.click(screen.getByRole('button', { name: 'Áp dụng' }));

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Vui lòng nhập số hàng');
    expect(alert).toHaveTextContent('Số cột phải từ 2 đến 100');
    expect(screen.getByLabelText('Số cột')).toHaveAttribute('aria-invalid', 'true');
    expect(onResize).not.toHaveBeenCalled();
  });

  it('đồng bộ ô nhập khi kích thước thay đổi từ bên ngoài', () => {
    const { rerender, onResize } = setup();
    rerender(<ControlPanel rows={8} cols={9} tool="wall" onResize={onResize} onToolChange={vi.fn()} />);
    expect(screen.getByLabelText('Số hàng')).toHaveValue(8);
    expect(screen.getByLabelText('Số cột')).toHaveValue(9);
  });

  it('chọn công cụ và các nút thao tác', async () => {
    const { user, onToolChange, onRandom, onClearWalls, onReset } = setup();
    expect(screen.getByRole('radio', { name: 'Tường' })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: 'Điểm đích' }));
    expect(onToolChange).toHaveBeenCalledWith('end');

    await user.click(screen.getByRole('button', { name: 'Ngẫu nhiên' }));
    await user.click(screen.getByRole('button', { name: 'Xóa tường' }));
    await user.click(screen.getByRole('button', { name: 'Đặt lại' }));
    expect(onRandom).toHaveBeenCalled();
    expect(onClearWalls).toHaveBeenCalled();
    expect(onReset).toHaveBeenCalled();
  });

  it('vô hiệu hóa nút khi đang bận', () => {
    setup({ disabled: true });
    expect(screen.getByRole('button', { name: 'Ngẫu nhiên' })).toBeDisabled();
  });
});
