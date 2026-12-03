import { TonIcon } from "./Icons";
import { fmtTon } from "../lib/format";

export function NftCard({ nft, onClick, badge, selected = false, compact = false }) {
  if (!nft) return null;
  return (
    <button
      type="button"
      className={`nft-card ${compact ? "is-compact" : ""} ${selected ? "is-selected" : ""}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span className="nft-media">
        <img src={nft.img} alt={nft.name} loading="lazy" draggable="false" />
        <span className="nft-shade" aria-hidden="true" />
        {badge ? <span className="nft-badge">{badge}</span> : null}
      </span>
      <span className="nft-info">
        <span className="nft-name">{nft.name}</span>
        <span className="nft-price">
          <TonIcon size={13} />
          {fmtTon(nft.price)}
          <span className="nft-unit">TON</span>
        </span>
      </span>
    </button>
  );
}
