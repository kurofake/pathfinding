import { MAX_SPEED, MIN_SPEED } from '../hooks/useAnimation.js';

/**
 * Nút điều khiển animation: chạy/tạm dừng, bước kế, tua về đầu, hiện ngay kết quả, tốc độ.
 */
export default function AnimationControls({ animation }) {
  const { status, step, total, speed } = animation;
  const empty = total === 0;
  const playing = status === 'playing';

  return (
    <section className="panel" aria-labelledby="anim-panel-title">
      <h2 id="anim-panel-title" className="panel__title">Hoạt ảnh</h2>

      <div className="button-row">
        <button
          type="button"
          className="btn btn--primary"
          onClick={playing ? animation.pause : animation.play}
          disabled={empty}
        >
          {playing ? 'Tạm dừng' : status === 'done' ? 'Phát lại' : 'Chạy'}
        </button>
        <button type="button" className="btn" onClick={animation.stepForward} disabled={empty || step >= total}>
          Bước kế
        </button>
        <button type="button" className="btn" onClick={animation.rewind} disabled={empty || step === 0}>
          Về đầu
        </button>
        <button type="button" className="btn" onClick={animation.finish} disabled={empty || step >= total}>
          Hiện kết quả
        </button>
      </div>

      <div className="field">
        <label htmlFor="speed-input">
          Tốc độ: <strong>{speed}</strong> bước/giây
        </label>
        <input
          id="speed-input"
          type="range"
          min={MIN_SPEED}
          max={MAX_SPEED}
          value={speed}
          onChange={(e) => animation.setSpeed(Number(e.target.value))}
        />
      </div>

      <div
        className="progress"
        role="progressbar"
        aria-label="Tiến độ hoạt ảnh"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step}
      >
        <div className="progress__bar" style={{ width: total ? `${(step / total) * 100}%` : 0 }} />
      </div>
      <p className="hint">
        Bước {step} / {total}
      </p>
    </section>
  );
}
