import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AlgorithmSelector from './AlgorithmSelector.jsx';

describe('AlgorithmSelector', () => {
  it('liệt kê đủ 5 thuật toán và báo khi chọn', async () => {
    const onAlgorithmChange = vi.fn();
    render(
      <AlgorithmSelector algorithm="BFS" directions={4} onAlgorithmChange={onAlgorithmChange} onDirectionsChange={vi.fn()} />,
    );
    const select = screen.getByLabelText('Chọn thuật toán');
    expect(screen.getAllByRole('option')).toHaveLength(5);

    await userEvent.selectOptions(select, 'DIJKSTRA');
    expect(onAlgorithmChange).toHaveBeenCalledWith('DIJKSTRA');
  });

  it('hiển thị mô tả và heuristic tương ứng số hướng', () => {
    const { rerender } = render(
      <AlgorithmSelector algorithm="A_STAR" directions={4} onAlgorithmChange={vi.fn()} onDirectionsChange={vi.fn()} />,
    );
    expect(screen.getByText(/Heuristic: Manhattan/)).toBeInTheDocument();

    rerender(<AlgorithmSelector algorithm="A_STAR" directions={8} onAlgorithmChange={vi.fn()} onDirectionsChange={vi.fn()} />);
    expect(screen.getByText(/Heuristic: Octile/)).toBeInTheDocument();

    rerender(<AlgorithmSelector algorithm="BFS" directions={8} onAlgorithmChange={vi.fn()} onDirectionsChange={vi.fn()} />);
    expect(screen.queryByText(/Heuristic/)).not.toBeInTheDocument();
  });

  it('chọn số hướng di chuyển', async () => {
    const onDirectionsChange = vi.fn();
    render(
      <AlgorithmSelector algorithm="BFS" directions={4} onAlgorithmChange={vi.fn()} onDirectionsChange={onDirectionsChange} />,
    );
    expect(screen.getByRole('radio', { name: '4 hướng' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: /8 hướng/ }));
    expect(onDirectionsChange).toHaveBeenCalledWith(8);
  });
});
