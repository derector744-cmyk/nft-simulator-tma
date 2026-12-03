const STREAK_START = 175;
const STREAK_END = 185;

export function Wheel({ chance, target, rotation, spinning, duration = 4.8 }) {
  const chanceDeg = Math.max(6, Math.min(354, chance * 360));
  const face = `conic-gradient(from 0deg, var(--green) 0deg ${chanceDeg}deg, #05070a ${chanceDeg}deg 360deg)`;

  return (
    <div className={`wheel-stage ${spinning ? "is-spinning" : ""}`}>
      <span className="wheel-rim" aria-hidden="true" />

      <div className="wheel-rotor" style={{ background: face }} aria-hidden="true" />

      <div className="wheel-streak" aria-hidden="true" />

      <span
        className="wheel-needle"
        aria-hidden="true"
        style={{
          transform: `rotate(${rotation}deg)`,
          transitionDuration: spinning ? `${duration}s` : "0s",
        }}
      >
        <svg className="wheel-arrow" viewBox="0 0 16 16" focusable="false">
          <path d="M8 15 3 8.5h3.3V3h3.4v5.5H13L8 15Z" />
        </svg>
      </span>

      <div className="wheel-hub">
        {target ? (
          <span className="wheel-hub-img">
            <img src={target.img} alt={target.name} draggable="false" />
          </span>
        ) : (
          <span className="wheel-hub-empty">
            Выбери
            <br />
            NFT
          </span>
        )}
      </div>
    </div>
  );
}
