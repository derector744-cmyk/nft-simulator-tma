import { TonIcon } from "./Icons";
import { fmtTon } from "../lib/format";

export function ChanceTrack({ chance }) {
  const width = `${Math.max(4, Math.min(100, chance * 100))}%`;
  return (
    <div className="chance-track" aria-hidden="true">
      <span className="chance-track-base" />
      <span className="chance-track-fill" style={{ width }}>
        <span className="chance-arrow">
          <svg width="16" height="16" viewBox="0 0 16 16" focusable="false">
            <path d="M4 2.5l9 5.5-9 5.5V2.5z" fill="#ffffff" />
          </svg>
        </span>
      </span>
    </div>
  );
}

export function PairPreview({ source, target, chance }) {
  return (
    <div className="pair">
      <div className="pair-side">
        <span className="pair-thumb">
          {source ? <img src={source.img} alt={source.name} draggable="false" /> : <span>?</span>}
        </span>
        <span className="pair-name">{source ? source.name : "Твой NFT"}</span>
        {source ? (
          <span className="pair-price">
            <TonIcon size={12} /> {fmtTon(source.price)}
          </span>
        ) : null}
      </div>

      <div className="pair-mid">
        <ChanceTrack chance={chance} />
      </div>

      <div className="pair-side is-target">
        <span className="pair-thumb">
          {target ? <img src={target.img} alt={target.name} draggable="false" /> : <span>?</span>}
        </span>
        <span className="pair-name">{target ? target.name : "Цель"}</span>
        {target ? (
          <span className="pair-price">
            <TonIcon size={12} /> {fmtTon(target.price)}
          </span>
        ) : null}
      </div>
    </div>
  );
}
