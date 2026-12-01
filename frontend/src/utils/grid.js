/**
 * Các hàm thuần xử lý ma trận: tạo, đổi kích thước, chuyển đổi text, validate.
 * Tách khỏi component để dễ test và dùng lại.
 */

export const MIN_SIZE = 2;
export const MAX_SIZE = 100;

export const ALGORITHMS = [
  {
    id: 'BFS',
    name: 'Breadth-First Search',
    short: 'BFS',
    description: 'Lan đều theo từng lớp. Đảm bảo ít bước nhất, không tính chi phí đi chéo.',
  },
  {
    id: 'DFS',
    name: 'Depth-First Search',
    short: 'DFS',
    description: 'Đi sâu hết một nhánh rồi mới quay lui. Không đảm bảo đường ngắn nhất.',
  },
  {
    id: 'DIJKSTRA',
    name: 'Dijkstra',
    short: 'Dijkstra',
    description: 'Mở rộng theo chi phí đã đi. Luôn tìm được đường ngắn nhất.',
  },
  {
    id: 'A_STAR',
    name: 'A*',
    short: 'A*',
    description: 'Kết hợp chi phí đã đi và heuristic (Manhattan/Octile). Ngắn nhất và thường duyệt ít ô.',
  },
  {
    id: 'GREEDY',
    name: 'Greedy Best-First',
    short: 'Greedy',
    description: 'Chỉ nhìn khoảng cách ước lượng tới đích. Rất nhanh nhưng không đảm bảo ngắn nhất.',
  },
];

export function createWalls(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}

export function samePoint(a, b) {
  return Boolean(a && b && a.row === b.row && a.col === b.col);
}

export function inBounds(point, rows, cols) {
  return Boolean(point) && point.row >= 0 && point.row < rows && point.col >= 0 && point.col < cols;
}

/** Vị trí mặc định của điểm đầu/đích: giữa hàng, cách hai mép một khoảng. */
export function defaultEndpoints(rows, cols) {
  const row = Math.floor(rows / 2);
  const offset = Math.max(0, Math.floor(cols / 6));
  const start = { row, col: offset };
  const end = { row, col: cols - 1 - offset };
  if (samePoint(start, end)) {
    return { start: { row: 0, col: 0 }, end: { row: rows - 1, col: cols - 1 } };
  }
  return { start, end };
}

/** Kiểm tra số hàng/cột người dùng nhập, trả về thông báo lỗi hoặc null. */
export function validateSize(value, label) {
  if (value === '' || value === null || value === undefined) {
    return `Vui lòng nhập số ${label}`;
  }
  const n = Number(value);
  if (!Number.isInteger(n)) {
    return `Số ${label} phải là số nguyên`;
  }
  if (n < MIN_SIZE || n > MAX_SIZE) {
    return `Số ${label} phải từ ${MIN_SIZE} đến ${MAX_SIZE}`;
  }
  return null;
}

/** Validate trạng thái lưới trước khi gửi lên server. */
export function validateGrid({ walls, start, end }) {
  const errors = [];
  const rows = walls.length;
  const cols = rows ? walls[0].length : 0;
  if (rows < 1 || cols < 1 || rows * cols < 2) {
    errors.push('Ma trận cần ít nhất 2 ô');
  }
  if (rows > MAX_SIZE || cols > MAX_SIZE) {
    errors.push(`Kích thước tối đa là ${MAX_SIZE}x${MAX_SIZE}`);
  }
  if (!start) {
    errors.push('Chưa chọn điểm bắt đầu');
  } else if (!inBounds(start, rows, cols)) {
    errors.push('Điểm bắt đầu nằm ngoài ma trận');
  } else if (walls[start.row][start.col]) {
    errors.push('Điểm bắt đầu không được đặt trên tường');
  }
  if (!end) {
    errors.push('Chưa chọn điểm đích');
  } else if (!inBounds(end, rows, cols)) {
    errors.push('Điểm đích nằm ngoài ma trận');
  } else if (walls[end.row][end.col]) {
    errors.push('Điểm đích không được đặt trên tường');
  }
  if (samePoint(start, end)) {
    errors.push('Điểm bắt đầu và điểm đích phải khác nhau');
  }
  return errors;
}

/** Dựng body cho API từ trạng thái lưới. */
export function toRequest({ walls, start, end }, directions, algorithm) {
  const body = {
    grid: walls.map((row) => row.map((wall) => (wall ? 1 : 0))),
    start,
    end,
    directions,
  };
  if (algorithm) {
    body.algorithm = algorithm;
  }
  return body;
}

/**
 * Đọc ma trận dạng text: mỗi dòng một hàng, ký hiệu 0 (trống), 1 (tường), S (đầu), E (đích).
 * Các ký hiệu có thể viết liền ("01S0") hoặc cách nhau bằng khoảng trắng/dấu phẩy.
 *
 * @returns {{ ok: true, walls, start, end } | { ok: false, errors: string[] }}
 */
export function parseMatrixText(text) {
  const lines = (text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return { ok: false, errors: ['Chưa nhập ma trận'] };
  }

  const errors = [];
  const rowsTokens = lines.map((line) =>
    /[\s,;]/.test(line) ? line.split(/[\s,;]+/).filter(Boolean) : line.split(''),
  );

  const cols = rowsTokens[0].length;
  if (lines.length > MAX_SIZE) {
    errors.push(`Số hàng tối đa là ${MAX_SIZE} (đang có ${lines.length})`);
  }
  if (cols > MAX_SIZE) {
    errors.push(`Số cột tối đa là ${MAX_SIZE} (đang có ${cols})`);
  }

  const walls = [];
  const starts = [];
  const ends = [];
  rowsTokens.forEach((tokens, r) => {
    if (tokens.length !== cols) {
      errors.push(`Dòng ${r + 1} có ${tokens.length} ô, khác với dòng 1 (${cols} ô)`);
    }
    walls.push(
      tokens.map((raw, c) => {
        const token = raw.toUpperCase();
        if (token === 'S') starts.push({ row: r, col: c });
        else if (token === 'E') ends.push({ row: r, col: c });
        else if (token !== '0' && token !== '1') {
          errors.push(`Ký hiệu "${raw}" ở dòng ${r + 1}, cột ${c + 1} không hợp lệ (chỉ dùng 0, 1, S, E)`);
        }
        return token === '1';
      }),
    );
  });

  if (starts.length === 0) errors.push('Thiếu điểm bắt đầu (S)');
  if (starts.length > 1) errors.push(`Chỉ được có một điểm bắt đầu (S), đang có ${starts.length}`);
  if (ends.length === 0) errors.push('Thiếu điểm đích (E)');
  if (ends.length > 1) errors.push(`Chỉ được có một điểm đích (E), đang có ${ends.length}`);

  if (errors.length > 0) {
    // Gộp các lỗi ký hiệu lặp lại để danh sách không quá dài
    const unique = [...new Set(errors)];
    return { ok: false, errors: unique.length > 8 ? [...unique.slice(0, 8), `... và ${unique.length - 8} lỗi khác`] : unique };
  }
  return { ok: true, walls, start: starts[0], end: ends[0] };
}

/** Chuyển lưới về dạng text, các ô cách nhau bằng khoảng trắng. */
export function gridToText({ walls, start, end }) {
  return walls
    .map((row, r) =>
      row
        .map((wall, c) => {
          if (samePoint(start, { row: r, col: c })) return 'S';
          if (samePoint(end, { row: r, col: c })) return 'E';
          return wall ? '1' : '0';
        })
        .join(' '),
    )
    .join('\n');
}

/** Kiểm tra nhanh có đường 4 hướng từ đầu đến đích hay không (dùng khi sinh lưới ngẫu nhiên). */
export function isReachable(walls, start, end) {
  const rows = walls.length;
  const cols = walls[0].length;
  const seen = createWalls(rows, cols);
  const queue = [start];
  seen[start.row][start.col] = true;
  for (let i = 0; i < queue.length; i++) {
    const { row, col } = queue[i];
    if (row === end.row && col === end.col) return true;
    for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols && !walls[r][c] && !seen[r][c]) {
        seen[r][c] = true;
        queue.push({ row: r, col: c });
      }
    }
  }
  return false;
}

/**
 * Sinh tường ngẫu nhiên, ưu tiên lưới có lời giải để demo không bị "không tìm thấy" liên tục.
 */
export function randomWalls(rows, cols, start, end, density = 0.3, random = Math.random) {
  let walls = createWalls(rows, cols);
  for (let attempt = 0; attempt < 30; attempt++) {
    walls = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => {
        if (samePoint(start, { row: r, col: c }) || samePoint(end, { row: r, col: c })) return false;
        return random() < density;
      }),
    );
    if (isReachable(walls, start, end)) break;
  }
  return walls;
}
