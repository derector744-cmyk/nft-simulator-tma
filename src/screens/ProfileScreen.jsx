import { Avatar } from "../components/Avatar";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { BalanceChip } from "../components/BalanceChip";
import { Icon, StarIcon, TonIcon } from "../components/Icons";
import { NftCard } from "../components/NftCard";
import { TopBar } from "../components/TopBar";
import { fmtTon } from "../lib/format";
import { useGame } from "../state/GameContext";
import { useToast } from "../state/ToastContext";
import { sound } from "../lib/sound";

function SectionHead({ children, action, onAction }) {
  return (
    <div className="section-head">
      <h3>{children}</h3>
      {action ? (
        <button type="button" className="section-action" onClick={onAction}>
          {action}
          <Icon name="right" size={15} />
        </button>
      ) : null}
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="info-row">
      <span className="info-icon">
        <Icon name={icon} size={19} />
      </span>
      <span className="info-text">
        <span className="info-value">{value}</span>
        <span className="info-label">{label}</span>
      </span>
    </div>
  );
}

function StatTile({ label, value, unit, accent }) {
  return (
    <div className={`stat-tile ${accent ? "is-accent" : ""}`}>
      <span className="stat-value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

export function ProfileScreen({ onNav, onOpenNft }) {
  const game = useGame();
  const toast = useToast();
  const { balance, items, totalValue, stats, sound: soundOn } = game;
  const best = game.bestItem;

  return (
    <>
      <TopBar
        title="Профиль"
        subtitle="@david"
        brand
        right={
          <>
            <button
              type="button"
              className="icon-btn"
              aria-label="Коллекция"
              onClick={() => onNav("collection")}
            >
              <Icon name="search" size={21} />
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Ещё"
              onClick={() => toast("Симулятор NFT GIFT · v1.0")}
            >
              <Icon name="dots" size={22} />
            </button>
          </>
        }
      />

      <div className="screen-body profile">
        <section className="profile-hero">
          <span className="profile-orb" aria-hidden="true" />
          <Avatar size={116} />
          <div className="profile-name">
            Давид
            <StarIcon className="premium-star" size={17} />
          </div>
          <div className="profile-handle">@david</div>
          <div className="profile-status">
            <span className="status-dot" />
            онлайн
          </div>
        </section>

        <div className="profile-actions">
          <button
            type="button"
            className="profile-action is-primary"
            onClick={() => toast("Это симулятор — сообщения отключены")}
          >
            <Icon name="message" size={22} />
            <span>Написать</span>
          </button>
          <button
            type="button"
            className="profile-action"
            onClick={() => onNav("collection")}
          >
            <Icon name="gift" size={22} />
            <span>Подарки</span>
          </button>
          <button
            type="button"
            className="profile-action"
            onClick={() => {
              game.setSound(!soundOn);
              sound.click();
              toast(soundOn ? "Звук выключен" : "Звук включён");
            }}
          >
            <Icon name={soundOn ? "sound" : "mute"} size={22} />
            <span>{soundOn ? "Звук" : "Тихо"}</span>
          </button>
        </div>

        <section className="balance-card">
          <span className="balance-card-glow" aria-hidden="true" />
          <div className="balance-card-top">
            <div className="balance-main">
              <span className="balance-label">
                <TonIcon size={16} /> Баланс
              </span>
              <span className="balance-value">
                <AnimatedNumber value={balance} />
                <small>TON</small>
              </span>
            </div>
            <button
              type="button"
              className="topup-btn"
              onClick={() => {
                const added = game.topUp(5);
                sound.click();
                toast(`+${added} TON зачислено`, "success");
              }}
            >
              <Icon name="plus" size={17} />
              Пополнить
            </button>
          </div>
          <div className="balance-meta">
            <span>
              В подарках <b>{fmtTon(totalValue)} TON</b>
            </span>
            <span className="balance-meta-sep" />
            <span>
              Лучший <b>{best ? best.name : "—"}</b>
            </span>
          </div>
        </section>

        <SectionHead>Статистика</SectionHead>
        <div className="stat-grid">
          <StatTile label="Подарки" value={items.length} />
          <StatTile label="Стоимость" value={fmtTon(totalValue)} unit="TON" accent />
          <StatTile label="Победы" value={`${stats.wins}/${stats.attempts}`} />
        </div>

        <SectionHead action="Все" onAction={() => onNav("collection")}>
          Подарки
        </SectionHead>
        {items.length ? (
          <div className="gift-strip">
            {items.map((item) => (
              <NftCard
                key={item.uid}
                nft={item.nft}
                compact
                onClick={() => onOpenNft(item.nft, "owned")}
              />
            ))}
          </div>
        ) : (
          <div className="mini-empty">
            <span className="mini-empty-icon">
              <Icon name="gift" size={26} />
            </span>
            <div>
              <b>Пока ни одного подарка</b>
              <p>Забери бесплатный NFT и начни апгрейд.</p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                const nft = game.claimFree();
                sound.click();
                toast(`Получен ${nft.name}`, "success");
              }}
            >
              Забрать
            </button>
          </div>
        )}

        <SectionHead>Информация</SectionHead>
        <div className="info-card">
          <InfoRow icon="phone" label="Телефон" value="+7 999 123-45-67" />
          <InfoRow icon="user" label="Имя пользователя" value="@david" />
          <InfoRow
            icon="info"
            label="О себе"
            value="Коллекционирую Telegram Gifts. Апгрейд — моя стихия."
          />
        </div>

        <div className="profile-footer">
          <button
            type="button"
            className="footer-link"
            onClick={() => onNav("upgrade")}
          >
            <Icon name="wheel" size={17} /> Открыть апгрейд
          </button>
          <button
            type="button"
            className="footer-link is-danger"
            onClick={() => {
              if (window.confirm("Сбросить баланс, коллекцию и статистику?")) {
                game.reset();
                toast("Прогресс сброшен");
              }
            }}
          >
            <Icon name="refresh" size={17} /> Сбросить прогресс
          </button>
        </div>

        <p className="build-note">NFT GIFT · симулятор. Не финансовый совет.</p>
      </div>
    </>
  );
}
