import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';
import * as api from './api/pathfindingApi.js';

vi.mock('./api/pathfindingApi.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, solve: vi.fn(), compare: vi.fn() };
});

const solveResult = (algorithm = 'A_STAR', name = 'A*') => ({
  algorithm,
  algorithmName: name,
  found: true,
  path: [
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  visited: [
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  pathLength: 16,
  pathSteps: 16,
  visitedCount: 17,
  executionTimeMs: 0.123,
});

describe('App', () => {
  beforeEach(() => {
    vi.mocked(api.solve).mockReset();
    vi.mocked(api.compare).mockReset();
  });

  it('gửi lưới hiện tại lên API và hiển thị kết quả', async () => {
    vi.mocked(api.solve).mockResolvedValue(solveResult());
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Tìm đường' }));

    const body = vi.mocked(api.solve).mock.calls[0][0];
    expect(body.algorithm).toBe('A_STAR');
    expect(body.directions).toBe(4);
    expect(body.grid).toHaveLength(15);
    expect(body.grid[0]).toHaveLength(25);
    expect(body.start).toEqual({ row: 7, col: 4 });

    const summary = await screen.findByText('Tìm thấy đường đi');
    expect(summary.closest('.summary')).toHaveTextContent('17');
  });

  it('hiển thị lỗi từ máy chủ', async () => {
    vi.mocked(api.solve).mockRejectedValue(new api.ApiError('Ma trận không hợp lệ', ['Điểm đích nằm ngoài ma trận']));
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Tìm đường' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Ma trận không hợp lệ');
    expect(alert).toHaveTextContent('Điểm đích nằm ngoài ma trận');

    await user.click(screen.getByRole('button', { name: 'Đóng thông báo lỗi' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('so sánh hiển thị bảng và cho chọn thuật toán khác', async () => {
    vi.mocked(api.compare).mockResolvedValue({
      results: [solveResult('BFS', 'Breadth-First Search'), solveResult('A_STAR', 'A*')],
    });
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'So sánh tất cả' }));

    const table = await screen.findByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    expect(vi.mocked(api.compare).mock.calls[0][0]).not.toHaveProperty('algorithm');

    await user.click(screen.getByRole('button', { name: 'Xem hoạt ảnh Breadth-First Search' }));
    expect(screen.getByLabelText('Chọn thuật toán')).toHaveValue('BFS');
  });

  it('chỉnh lưới sau khi có kết quả thì xóa kết quả cũ', async () => {
    vi.mocked(api.solve).mockResolvedValue(solveResult());
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Tìm đường' }));
    await screen.findByText('Tìm thấy đường đi');

    await user.click(screen.getByRole('button', { name: 'Xóa tường' }));
    await user.click(screen.getByRole('button', { name: 'Ngẫu nhiên' }));
    await waitFor(() => expect(screen.queryByText('Tìm thấy đường đi')).not.toBeInTheDocument());
  });

  it('nạp ma trận text thì cập nhật lưới và ô kích thước', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Nhập ma trận dạng text'));
    const textarea = screen.getByLabelText(/Mỗi dòng là một hàng/);
    await user.type(textarea, 'S0{Enter}0E');
    await user.click(screen.getByRole('button', { name: 'Nạp ma trận' }));

    expect(screen.getAllByRole('gridcell')).toHaveLength(4);
    expect(screen.getByLabelText('Số hàng')).toHaveValue(2);
  });

  it('chuyển đổi chế độ sáng/tối', async () => {
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole('button', { name: 'Chuyển sang chế độ tối' });
    await user.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByRole('button', { name: 'Chuyển sang chế độ sáng' })).toBeInTheDocument();
  });
});
