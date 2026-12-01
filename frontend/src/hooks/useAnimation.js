import { useCallback, useEffect, useReducer } from 'react';

export const MIN_SPEED = 1;
export const MAX_SPEED = 400;
export const DEFAULT_SPEED = 60;

/** Không tick nhanh hơn ~60 lần/giây; tốc độ cao hơn thì gộp nhiều bước vào một tick. */
const MIN_TICK_MS = 16;

const initialState = { total: 0, step: 0, status: 'idle', speed: DEFAULT_SPEED };

export function animationReducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...state, total: action.total, step: 0, status: action.total > 0 ? 'playing' : 'idle' };
    case 'LOAD':
      return { ...state, total: action.total, step: action.total, status: action.total > 0 ? 'done' : 'idle' };
    case 'PLAY':
      if (state.total === 0) return state;
      // Bấm chạy khi đã xong thì phát lại từ đầu
      return { ...state, status: 'playing', step: state.step >= state.total ? 0 : state.step };
    case 'PAUSE':
      return state.status === 'playing' ? { ...state, status: 'paused' } : state;
    case 'ADVANCE': {
      if (state.total === 0) return state;
      const step = Math.min(state.total, state.step + action.by);
      const finished = step >= state.total;
      let status = state.status;
      if (finished) status = 'done';
      else if (action.manual) status = 'paused';
      return { ...state, step, status };
    }
    case 'FINISH':
      return state.total === 0 ? state : { ...state, step: state.total, status: 'done' };
    case 'REWIND':
      return state.total === 0 ? state : { ...state, step: 0, status: 'paused' };
    case 'CLEAR':
      return { ...state, total: 0, step: 0, status: 'idle' };
    case 'SET_SPEED':
      return { ...state, speed: Math.min(MAX_SPEED, Math.max(MIN_SPEED, action.speed)) };
    default:
      return state;
  }
}

/** Tính khoảng chờ và số bước mỗi tick để đạt `speed` bước/giây. */
export function tickPlan(speed) {
  const delay = Math.max(MIN_TICK_MS, Math.round(1000 / speed));
  const stepsPerTick = Math.max(1, Math.round((speed * delay) / 1000));
  return { delay, stepsPerTick };
}

/**
 * Điều khiển animation theo bước: chạy, tạm dừng, bước kế, tua về đầu, chỉnh tốc độ.
 * Hook chỉ quản lý chỉ số bước; việc bước nào ứng với ô nào do component quyết định.
 */
export function useAnimation() {
  const [state, dispatch] = useReducer(animationReducer, initialState);

  useEffect(() => {
    if (state.status !== 'playing') return undefined;
    const { delay, stepsPerTick } = tickPlan(state.speed);
    const timer = setTimeout(() => dispatch({ type: 'ADVANCE', by: stepsPerTick }), delay);
    return () => clearTimeout(timer);
  }, [state.status, state.step, state.speed]);

  return {
    ...state,
    start: useCallback((total) => dispatch({ type: 'START', total }), []),
    load: useCallback((total) => dispatch({ type: 'LOAD', total }), []),
    play: useCallback(() => dispatch({ type: 'PLAY' }), []),
    pause: useCallback(() => dispatch({ type: 'PAUSE' }), []),
    stepForward: useCallback(() => dispatch({ type: 'ADVANCE', by: 1, manual: true }), []),
    finish: useCallback(() => dispatch({ type: 'FINISH' }), []),
    rewind: useCallback(() => dispatch({ type: 'REWIND' }), []),
    clear: useCallback(() => dispatch({ type: 'CLEAR' }), []),
    setSpeed: useCallback((speed) => dispatch({ type: 'SET_SPEED', speed }), []),
  };
}
