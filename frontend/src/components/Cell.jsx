import { memo } from 'react';

const KIND_LABEL = {
  empty: 'ô trống',
  wall: 'tường',
  start: 'điểm bắt đầu',
  end: 'điểm đích',
};

const STATUS_LABEL = {
  visited: ', đã duyệt',
  current: ', đang duyệt',
  path: ', thuộc đường đi',
};

/**
 * Một ô của lưới. Không gắn handler riêng (Grid dùng event delegation),
 * nhờ vậy props chỉ là giá trị nguyên thủy và memo hoạt động hiệu quả với lưới lớn.
 */
function Cell({ row, col, kind, status = 'none', focusable = false }) {
  const classes = ['cell', `cell--${kind}`];
  if (status !== 'none') classes.push(`cell--${status}`);

  return (
    <div
      role="gridcell"
      className={classes.join(' ')}
      data-row={row}
      data-col={col}
      tabIndex={focusable ? 0 : -1}
      aria-label={`Hàng ${row + 1}, cột ${col + 1}: ${KIND_LABEL[kind]}${STATUS_LABEL[status] ?? ''}`}
    />
  );
}

export default memo(Cell);
