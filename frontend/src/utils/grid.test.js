import { describe, expect, it } from 'vitest';
import {
  createWalls,
  defaultEndpoints,
  gridToText,
  isReachable,
  parseMatrixText,
  randomWalls,
  toRequest,
  validateGrid,
  validateSize,
} from './grid.js';

describe('parseMatrixText', () => {
  it('đọc ma trận viết liền', () => {
    const result = parseMatrixText('S01\n00E');
    expect(result.ok).toBe(true);
    expect(result.walls).toEqual([
      [false, false, true],
      [false, false, false],
    ]);
    expect(result.start).toEqual({ row: 0, col: 0 });
    expect(result.end).toEqual({ row: 1, col: 2 });
  });

  it('chấp nhận khoảng trắng, dấu phẩy, chữ thường và dòng trống', () => {
    const result = parseMatrixText('\n s, 0, 1 \n\n 0 0 e\n');
    expect(result.ok).toBe(true);
    expect(result.walls[0]).toEqual([false, false, true]);
    expect(result.end).toEqual({ row: 1, col: 2 });
  });

  it('báo lỗi khi rỗng', () => {
    expect(parseMatrixText('   ')).toEqual({ ok: false, errors: ['Chưa nhập ma trận'] });
  });

  it('báo lỗi hàng không đều và ký hiệu lạ', () => {
    const result = parseMatrixText('S0X\n0E');
    expect(result.ok).toBe(false);
    expect(result.errors).toContain('Dòng 2 có 2 ô, khác với dòng 1 (3 ô)');
    expect(result.errors).toContain('Ký hiệu "X" ở dòng 1, cột 3 không hợp lệ (chỉ dùng 0, 1, S, E)');
  });

  it('yêu cầu đúng một S và một E', () => {
    expect(parseMatrixText('000\n000').errors).toEqual(['Thiếu điểm bắt đầu (S)', 'Thiếu điểm đích (E)']);
    expect(parseMatrixText('SS\nEE').errors).toEqual([
      'Chỉ được có một điểm bắt đầu (S), đang có 2',
      'Chỉ được có một điểm đích (E), đang có 2',
    ]);
  });

  it('giới hạn kích thước tối đa', () => {
    const text = `S${'0'.repeat(100)}E`;
    expect(parseMatrixText(text).errors).toContain('Số cột tối đa là 100 (đang có 102)');
  });

  it('rút gọn danh sách khi có quá nhiều lỗi', () => {
    const result = parseMatrixText('SE\nab\ncd\nfg\nhi\njk');
    expect(result.errors).toHaveLength(9);
    expect(result.errors.at(-1)).toBe('... và 2 lỗi khác');
  });
});

describe('gridToText', () => {
  it('chuyển ngược được với parseMatrixText', () => {
    const state = { walls: [[false, true], [false, false]], start: { row: 0, col: 0 }, end: { row: 1, col: 1 } };
    const text = gridToText(state);
    expect(text).toBe('S 1\n0 E');
    const parsed = parseMatrixText(text);
    expect(parsed.walls).toEqual(state.walls);
    expect(parsed.start).toEqual(state.start);
  });
});

describe('validateSize', () => {
  it.each([
    ['', 'Vui lòng nhập số hàng'],
    ['2.5', 'Số hàng phải là số nguyên'],
    ['1', 'Số hàng phải từ 2 đến 100'],
    ['101', 'Số hàng phải từ 2 đến 100'],
    ['abc', 'Số hàng phải là số nguyên'],
  ])('"%s" -> %s', (value, message) => {
    expect(validateSize(value, 'hàng')).toBe(message);
  });

  it('hợp lệ trả về null', () => {
    expect(validateSize('20', 'cột')).toBeNull();
  });
});

describe('validateGrid', () => {
  const walls = createWalls(3, 3);

  it('không lỗi với lưới hợp lệ', () => {
    expect(validateGrid({ walls, start: { row: 0, col: 0 }, end: { row: 2, col: 2 } })).toEqual([]);
  });

  it('phát hiện thiếu điểm và trùng điểm', () => {
    expect(validateGrid({ walls, start: null, end: null })).toEqual(['Chưa chọn điểm bắt đầu', 'Chưa chọn điểm đích']);
    expect(validateGrid({ walls, start: { row: 1, col: 1 }, end: { row: 1, col: 1 } })).toEqual([
      'Điểm bắt đầu và điểm đích phải khác nhau',
    ]);
  });

  it('phát hiện điểm nằm trên tường hoặc ngoài lưới', () => {
    const blocked = [[true, false, false], [false, false, false], [false, false, false]];
    expect(validateGrid({ walls: blocked, start: { row: 0, col: 0 }, end: { row: 5, col: 5 } })).toEqual([
      'Điểm bắt đầu không được đặt trên tường',
      'Điểm đích nằm ngoài ma trận',
    ]);
  });
});

describe('toRequest', () => {
  it('đổi tường thành 0/1 và kèm thuật toán khi có', () => {
    const state = { walls: [[false, true]], start: { row: 0, col: 0 }, end: { row: 0, col: 1 } };
    expect(toRequest(state, 8, 'BFS')).toEqual({
      grid: [[0, 1]],
      start: { row: 0, col: 0 },
      end: { row: 0, col: 1 },
      directions: 8,
      algorithm: 'BFS',
    });
    expect(toRequest(state, 4)).not.toHaveProperty('algorithm');
  });
});

describe('sinh lưới', () => {
  it('điểm mặc định nằm trong lưới và khác nhau', () => {
    expect(defaultEndpoints(15, 25)).toEqual({ start: { row: 7, col: 4 }, end: { row: 7, col: 20 } });
    expect(defaultEndpoints(2, 2)).toEqual({ start: { row: 1, col: 0 }, end: { row: 1, col: 1 } });
  });

  it('isReachable nhận biết lưới bị chặn', () => {
    const walls = [[false, true, false], [false, true, false]];
    expect(isReachable(walls, { row: 0, col: 0 }, { row: 0, col: 2 })).toBe(false);
    expect(isReachable(walls, { row: 0, col: 0 }, { row: 1, col: 0 })).toBe(true);
  });

  it('randomWalls không đặt tường lên điểm đầu/đích', () => {
    const start = { row: 0, col: 0 };
    const end = { row: 4, col: 4 };
    const walls = randomWalls(5, 5, start, end, 0.99, () => 0);
    expect(walls[0][0]).toBe(false);
    expect(walls[4][4]).toBe(false);
    expect(walls[2][2]).toBe(true);
  });

  it('randomWalls ưu tiên lưới có lời giải', () => {
    const start = { row: 0, col: 0 };
    const end = { row: 9, col: 9 };
    const walls = randomWalls(10, 10, start, end, 0.3);
    expect(isReachable(walls, start, end)).toBe(true);
  });
});
