import { useMemo, useState } from "react";
import { BalanceChip } from "../components/BalanceChip";
import { Icon, TonIcon } from "../components/Icons";
import { NftCard } from "../components/NftCard";
import { TopBar } from "../components/TopBar";
import { CATALOG } from "../data/nfts";
import { fmtTon } from "../lib/format";
import { useGame } from "../state/GameContext";
import { useToast } from "../state/ToastContext";
import { sound } from "../lib/sound";

export function CollectionScreen({ onOpenNft }) {
  const game = useGame();
  const toast = useToast();
  const [sort, setSort] = useState("desc");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const ownedCounts = useMemo(() => {
    const map = new Map();
    for (const item of game.inventory) {
      map.set(item.id, (map.get(item.id) || 0) + 1);
    }
    return map;
  }, [game.inventory]);

  const ownedTotal = game.items.length;

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...CATALOG]
      .filter((nft) => {
        if (filter === "owned" && !ownedCounts.has(nft.id)) return false;
        if (!needle) return true;
        return (
          nft.name.toLowerCase().includes(needle) ||
          nft.collection.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) =>
        sort === "desc" ? b.price - a.price : a.price - b.price,
      );
  }, [filter, query, sort, ownedCounts]);

  return (
    <>
      <TopBar
        title="Коллекция"
        subtitle={`${CATALOG.length} коллекций · Fragment`}
        right={
          <BalanceChip
            balance={game.balance}
            onClick={() => {
              const added = game.topUp(5);
              sound.click();
              toast(`+${added} TON зачислено`, "success");
            }}
          />
        }
      />

      <div className="screen-body">
        <section className="collection-summary">
          <div className="summary-main">
            <span className="summary-label">Стоимость коллекции</span>
            <span className="summary-value">
              <TonIcon size={24} />
              {fmtTon(game.totalValue)}
              <small>TON</small>
            </span>
          </div>
          <div className="summary-side">
            <span className="summary-side-value">{ownedTotal}</span>
            <span className="summary-side-label">из {CATALOG.length}</span>
          </div>
          <span className="summary-glow" aria-hidden="true" />
        </section>

        <div className="ios-search">
          <Icon name="search" size={17} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск NFT"
            aria-label="Поиск NFT по названию"
          />
          {query ? (
            <button
              type="button"
              className="ios-search-clear"
              onClick={() => {
                setQuery("");
                sound.click();
              }}
              aria-label="Очистить поиск"
            >
              <Icon name="close" size={14} />
            </button>
          ) : null}
        </div>

        <div className="ios-segment" role="tablist" aria-label="Фильтр коллекции">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            className={filter === "all" ? "is-on" : ""}
            onClick={() => {
              setFilter("all");
              sound.click();
            }}
          >
            Все
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "owned"}
            className={filter === "owned" ? "is-on" : ""}
            onClick={() => {
              setFilter("owned");
              sound.click();
            }}
          >
            Мои {ownedTotal ? <span>{ownedTotal}</span> : null}
          </button>
        </div>

        <div className="collection-bar">
          <span className="collection-count">
            {list.length} {list.length === 1 ? "лот" : "лотов"}
          </span>
          <button
            type="button"
            className="chip chip-sort"
            onClick={() => {
              sound.click();
              setSort((prev) => (prev === "desc" ? "asc" : "desc"));
            }}
          >
            <Icon name="stats" size={15} />
            {sort === "desc" ? "Дороже" : "Дешевле"}
          </button>
        </div>

        {list.length ? (
          <div className="nft-grid">
            {list.map((nft) => {
              const owned = ownedCounts.get(nft.id) || 0;
              return (
                <NftCard
                  key={nft.id}
                  nft={nft}
                  badge={owned ? (owned > 1 ? `×${owned}` : "✓") : undefined}
                  onClick={() => onOpenNft(nft)}
                />
              );
            })}
          </div>
        ) : (
          <div className="collection-empty">
            <span className="collection-empty-icon">
              <Icon name="search" size={24} />
            </span>
            <b>Ничего не найдено</b>
            <p>Попробуй другое название или сбрось фильтр.</p>
          </div>
        )}
      </div>
    </>
  );
}
