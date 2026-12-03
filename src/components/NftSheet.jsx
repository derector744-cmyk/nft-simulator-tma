import { useRef, useState } from "react";
import { Sheet } from "./Sheet";
import { Icon, TonIcon } from "./Icons";
import { fmtTon } from "../lib/format";

export function NftSheet({ nft, ownedCount = 0, onClose, onUpgrade, onCollect }) {
  const heroRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  if (!nft) {
    return <Sheet open={false} onClose={onClose} />;
  }

  const owned = ownedCount > 0;

  const handleMove = (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    setTilt({
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5,
    });
  };

  return (
    <Sheet open={Boolean(nft)} onClose={onClose} label={nft.name}>
      <div className="detail">
        <div
          className="detail-hero"
          ref={heroRef}
          onPointerMove={handleMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        >
          <span className="detail-glow" aria-hidden="true" />
          <img
            className="detail-img"
            src={nft.img}
            alt={nft.name}
            draggable="false"
            style={{
              transform: `translate3d(${(tilt.x * 10).toFixed(2)}px, ${(
                tilt.y * 10
              ).toFixed(2)}px, 0) scale(1.12)`,
            }}
          />
        </div>

        <div className="detail-head">
          <h2>{nft.name}</h2>
          <div className="detail-collection">
            <Icon name="sparkle" size={14} /> {nft.collection}
          </div>
        </div>

        <div className="detail-price">
          <TonIcon size={22} />
          <span>{fmtTon(nft.price)}</span>
          <small>TON</small>
          {owned ? <em>×{ownedCount}</em> : null}
        </div>

        <p className="detail-desc">{nft.desc}</p>

        <div className="detail-actions">
          {owned ? (
            <button type="button" className="btn btn-primary" onClick={() => onUpgrade(nft)}>
              <Icon name="wheel" size={20} /> Апгрейдить
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => onCollect(nft)}>
              <Icon name="plus" size={20} /> Добавить в коллекцию
            </button>
          )}
        </div>

        <p className="detail-note">
          {owned
            ? "Этот подарок уже в твоей коллекции. Его можно обменять на более дорогой через колесо апгрейда."
            : "Добавь подарок в коллекцию бесплатно и попробуй апгрейдить его на колесе."}
        </p>

        <button type="button" className="sheet-close" onClick={onClose} aria-label="Закрыть">
          <Icon name="close" size={22} />
        </button>
      </div>
    </Sheet>
  );
}
