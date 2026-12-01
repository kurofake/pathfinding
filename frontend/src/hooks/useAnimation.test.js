import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { animationReducer, tickPlan, useAnimation } from './useAnimation.js';

describe('tickPlan', () => {
  it('tốc độ thấp: mỗi tick một bước', () => {
    expect(tickPlan(10)).toEqual({ delay: 100, stepsPerTick: 1 });
  });

  it('tốc độ cao: gộp nhiều bước vào một tick', () => {
    expect(tickPlan(400)).toEqual({ delay: 16, stepsPerTick: 6 });
  });
});

describe('animationReducer', () => {
  const base = { total: 10, step: 0, status: 'idle', speed: 60 };

  it('bước kế thủ công chuyển sang tạm dừng và dừng ở cuối', () => {
    let state = animationReducer(base, { type: 'ADVANCE', by: 1, manual: true });
    expect(state).toMatchObject({ step: 1, status: 'paused' });
    state = animationReducer({ ...state, step: 9 }, { type: 'ADVANCE', by: 5, manual: true });
    expect(state).toMatchObject({ step: 10, status: 'done' });
  });

  it('chạy lại từ đầu khi đã xong', () => {
    expect(animationReducer({ ...base, step: 10, status: 'done' }, { type: 'PLAY' })).toMatchObject({
      step: 0,
      status: 'playing',
    });
  });

  it('bỏ qua thao tác khi chưa có dữ liệu', () => {
    const empty = { ...base, total: 0 };
    expect(animationReducer(empty, { type: 'PLAY' })).toBe(empty);
    expect(animationReducer(empty, { type: 'FINISH' })).toBe(empty);
    expect(animationReducer(empty, { type: 'ADVANCE', by: 1 })).toBe(empty);
  });

  it('giới hạn tốc độ', () => {
    expect(animationReducer(base, { type: 'SET_SPEED', speed: 9999 }).speed).toBe(400);
    expect(animationReducer(base, { type: 'SET_SPEED', speed: 0 }).speed).toBe(1);
  });
});

describe('useAnimation', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('tự chạy tới cuối sau khi start', () => {
    const { result } = renderHook(() => useAnimation());
    act(() => result.current.setSpeed(10));
    act(() => result.current.start(3));
    expect(result.current.status).toBe('playing');

    act(() => vi.advanceTimersByTime(100));
    expect(result.current.step).toBe(1);

    // Tick kế tiếp chỉ được hẹn sau khi React render lại, nên tiến từng tick một
    act(() => vi.advanceTimersByTime(100));
    act(() => vi.advanceTimersByTime(100));
    expect(result.current.step).toBe(3);
    expect(result.current.status).toBe('done');
  });

  it('tạm dừng thì không chạy tiếp', () => {
    const { result } = renderHook(() => useAnimation());
    act(() => result.current.setSpeed(10));
    act(() => result.current.start(5));
    act(() => vi.advanceTimersByTime(100));
    act(() => result.current.pause());
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.step).toBe(1);
    expect(result.current.status).toBe('paused');

    act(() => result.current.stepForward());
    expect(result.current.step).toBe(2);
    act(() => result.current.rewind());
    expect(result.current.step).toBe(0);
    act(() => result.current.finish());
    expect(result.current).toMatchObject({ step: 5, status: 'done' });
    act(() => result.current.clear());
    expect(result.current).toMatchObject({ step: 0, total: 0, status: 'idle' });
  });

  it('load hiện ngay kết quả cuối', () => {
    const { result } = renderHook(() => useAnimation());
    act(() => result.current.load(4));
    expect(result.current).toMatchObject({ step: 4, status: 'done' });
  });
});
