import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, compare, solve } from './pathfindingApi.js';

function mockFetch(impl) {
  const fn = vi.fn(impl);
  vi.stubGlobal('fetch', fn);
  return fn;
}

const jsonResponse = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: () => Promise.resolve(body),
});

describe('pathfindingApi', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('solve gửi POST JSON và trả về dữ liệu', async () => {
    const fetchMock = mockFetch(() => Promise.resolve(jsonResponse(200, { found: true })));
    const data = await solve({ algorithm: 'BFS' });

    expect(data).toEqual({ found: true });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/pathfinding/solve');
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({ algorithm: 'BFS' });
  });

  it('compare gọi đúng endpoint', async () => {
    const fetchMock = mockFetch(() => Promise.resolve(jsonResponse(200, { results: [] })));
    await compare({});
    expect(fetchMock.mock.calls[0][0]).toBe('/api/pathfinding/compare');
  });

  it('lỗi 400 được chuyển thành ApiError kèm chi tiết', async () => {
    mockFetch(() =>
      Promise.resolve(jsonResponse(400, { message: 'Ma trận không hợp lệ', errors: ['Điểm đích nằm ngoài'] })),
    );

    const error = await solve({}).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Ma trận không hợp lệ');
    expect(error.details).toEqual(['Điểm đích nằm ngoài']);
    expect(error.status).toBe(400);
  });

  it('body không phải JSON vẫn có thông báo hợp lý', async () => {
    mockFetch(() => Promise.resolve({ ok: false, status: 500, json: () => Promise.reject(new Error('x')) }));
    await expect(solve({})).rejects.toThrow('Máy chủ trả về lỗi 500');
  });

  it('proxy trả 502 khi backend tắt thì báo không kết nối được', async () => {
    mockFetch(() => Promise.resolve({ ok: false, status: 502, json: () => Promise.reject(new Error('x')) }));
    const error = await solve({}).catch((e) => e);
    expect(error.message).toBe('Không kết nối được tới backend. Hãy kiểm tra backend đã chạy chưa rồi thử lại.');
    expect(error.status).toBe(502);
  });

  it('mất kết nối báo lỗi tiếng Việt', async () => {
    mockFetch(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(solve({})).rejects.toThrow('Không kết nối được tới máy chủ');
  });

  it('giữ nguyên AbortError để caller bỏ qua', async () => {
    const abort = new DOMException('aborted', 'AbortError');
    mockFetch(() => Promise.reject(abort));
    await expect(solve({})).rejects.toBe(abort);
  });
});
