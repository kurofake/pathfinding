import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AnimationControls from './AnimationControls.jsx';

function makeAnimation(overrides = {}) {
  return {
    status: 'idle',
    step: 0,
    total: 0,
    speed: 60,
    play: vi.fn(),
    pause: vi.fn(),
    stepForward: vi.fn(),
    rewind: vi.fn(),
    finish: vi.fn(),
    setSpeed: vi.fn(),
    ...overrides,
  };
}

describe('AnimationControls', () => {
  it('vô hiệu hóa khi chưa có kết quả', () => {
    render(<AnimationControls animation={makeAnimation()} />);
    expect(screen.getByRole('button', { name: 'Chạy' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Bước kế' })).toBeDisabled();
  });

  it('nút chạy chuyển thành tạm dừng khi đang chạy', async () => {
    const animation = makeAnimation({ status: 'playing', step: 3, total: 10 });
    render(<AnimationControls animation={animation} />);
    await userEvent.click(screen.getByRole('button', { name: 'Tạm dừng' }));
    expect(animation.pause).toHaveBeenCalled();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
    expect(screen.getByText('Bước 3 / 10')).toBeInTheDocument();
  });

  it('các nút điều khiển gọi đúng hàm', async () => {
    const animation = makeAnimation({ status: 'paused', step: 4, total: 10 });
    render(<AnimationControls animation={animation} />);
    await userEvent.click(screen.getByRole('button', { name: 'Chạy' }));
    await userEvent.click(screen.getByRole('button', { name: 'Bước kế' }));
    await userEvent.click(screen.getByRole('button', { name: 'Về đầu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Hiện kết quả' }));
    expect(animation.play).toHaveBeenCalled();
    expect(animation.stepForward).toHaveBeenCalled();
    expect(animation.rewind).toHaveBeenCalled();
    expect(animation.finish).toHaveBeenCalled();
  });

  it('hiện "Phát lại" khi đã xong', () => {
    render(<AnimationControls animation={makeAnimation({ status: 'done', step: 10, total: 10 })} />);
    expect(screen.getByRole('button', { name: 'Phát lại' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Bước kế' })).toBeDisabled();
  });
});
