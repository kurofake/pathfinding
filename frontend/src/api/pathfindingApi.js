/**
 * Lớp gọi REST API của backend. Mọi lỗi đều được chuẩn hóa thành ApiError
 * có thông báo tiếng Việt để UI hiển thị trực tiếp.
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, details = [], status = 0) {
    super(message);
    this.name = 'ApiError';
    this.details = details;
    this.status = status;
  }
}

async function post(path, body, signal) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Không kết nối được tới máy chủ. Hãy kiểm tra backend đã chạy chưa.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Body rỗng hoặc không phải JSON (ví dụ lỗi từ proxy)
  }

  if (!response.ok) {
    // 502/503/504 không có body JSON nghĩa là proxy (Vite/nginx) không gọi được tới backend
    if (!data && [502, 503, 504].includes(response.status)) {
      throw new ApiError(
        'Không kết nối được tới backend. Hãy kiểm tra backend đã chạy chưa rồi thử lại.',
        [],
        response.status,
      );
    }
    throw new ApiError(
      data?.message ?? `Máy chủ trả về lỗi ${response.status}`,
      Array.isArray(data?.errors) ? data.errors : [],
      response.status,
    );
  }
  return data;
}

export function solve(request, signal) {
  return post('/api/pathfinding/solve', request, signal);
}

export function compare(request, signal) {
  return post('/api/pathfinding/compare', request, signal);
}
