import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ComparisonTable from './ComparisonTable.jsx';

const results = [
  { algorithm: 'BFS', algorithmName: 'Breadth-First Search', found: true, pathLength: 10, pathSteps: 10, visitedCount: 50, executionTimeMs: 0.2 },
  { algorithm: 'A_STAR', algorithmName: 'A*', found: true, pathLength: 10, pathSteps: 10, visitedCount: 20, executionTimeMs: 0.3 },
  { algorithm: 'GREEDY', algorithmName: 'Greedy Best-First', found: true, pathLength: 14, pathSteps: 14, visitedCount: 15, executionTimeMs: 0.1 },
  { algorithm: 'DFS', algorithmName: 'Depth-First Search', found: false, pathLength: 0, pathSteps: 0, visitedCount: 5, executionTimeMs: 0.01 },
];

describe('ComparisonTable', () => {
  it('không hiển thị khi chưa có kết quả', () => {
    const { container } = render(<ComparisonTable results={null} onSelect={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('hiển thị mỗi thuật toán một hàng', () => {
    render(<ComparisonTable results={results} onSelect={vi.fn()} />);
    // 1 hàng tiêu đề + 4 hàng dữ liệu
    expect(screen.getAllByRole('row')).toHaveLength(5);
    const dfsRow = screen.getByRole('row', { name: /Depth-First Search/ });
    expect(within(dfsRow).getByText('Không có đường')).toBeInTheDocument();
  });

  it('đánh dấu giá trị tốt nhất, bỏ qua thuật toán không tìm thấy đường', () => {
    render(<ComparisonTable results={results} onSelect={vi.fn()} />);
    const best = screen.getAllByText('(tốt nhất)').map((el) => el.closest('tr').querySelector('th').textContent);
    // Độ dài: BFS và A*; ô duyệt: Greedy; thời gian: Greedy (DFS không tính vì không tìm thấy)
    expect(best).toEqual(['Breadth-First Search', 'A*', 'Greedy Best-First', 'Greedy Best-First']);
  });

  it('bấm Xem để chọn thuật toán và tô hàng đang chọn', async () => {
    const onSelect = vi.fn();
    render(<ComparisonTable results={results} selected="A_STAR" onSelect={onSelect} />);
    expect(screen.getByRole('row', { name: /^A\*/ })).toHaveClass('is-selected');

    await userEvent.click(screen.getByRole('button', { name: 'Xem hoạt ảnh Greedy Best-First' }));
    expect(onSelect).toHaveBeenCalledWith(results[2]);
  });
});
