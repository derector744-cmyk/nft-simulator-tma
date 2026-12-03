import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BalanceChip } from "../components/BalanceChip";
import { ChanceTrack, PairPreview } from "../components/ChanceTrack";
import { Confetti } from "../components/Confetti";
import { Icon, TonIcon } from "../components/Icons";
import { TopBar } from "../components/TopBar";
import { Wheel } from "../components/Wheel";
import { CATALOG, nftById } from "../data/nfts";
import { clamp, fmtTon, round2 } from "../lib/format";
import { sound } from "../lib/sound";
import { useGame } from "../state/GameContext";
import { useToast } from "../state/ToastContext";

const STREAK_CHANCE = 10 / 360;
const NORMAL_DURATION = 4.8;
const AUTO_DURATION = 1.7;

function PickCard({ nft, active, onClick, disabled }) {
  return (
    <button
      type="button"
      className={`pick-card ${active ? "is-active" : ""}`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="pick-media">
        <img src={nft.img} alt={nft.name} loading="lazy" draggable="false" />
        {active ? (
          <span className="pick-check">
            <Icon name="check" size={12} strokeWidth={3} />
          </span>
        ) : null}
      </span>
      <span className="pick-name">{nft.name}</span>
      <span className="pick-price">
        <TonIcon size={11} /> {fmtTon(nft.price)}
      </span>
    </button>
  );
}

function SectionTitle({ children, hint }) {
  return (
    <div className="pick-head">
      <h3>{children}</h3>
      {hint ? <span>{hint}</span> : null}
    </div>
  );
}

export function UpgradeScreen({ seed, onNav }) {
  const game = useGame();
  const toast = useToast();

  const [sourceUid, setSourceUid] = useState(seed ?? game.items[0]?.uid ?? null);
  const [targetId, setTargetId] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(NORMAL_DURATION);
  const [spinning, setSpinning] = useState(false);
  const [pending, setPending] = useState(null);
  const [frozen, setFrozen] = useState(null);
  const [result, setResult] = useState(null);
  const [streak, setStreak] = useState(null);

  const rotRef = useRef(0);
  const spinTimerRef = useRef(0);
  const autoTimerRef = useRef(0);
  const streakRef = useRef(null);
  const spinningRef = useRef(false);

  const updateStreak = (value) => {
    streakRef.current = value;
    setStreak(value);
  };

  useEffect(() => {
    if (seed) setSourceUid(seed);
  }, [seed]);

  useEffect(() => {
    if (frozen) return;
    if (!game.items.length) {
      setSourceUid(null);
      return;
    }
    if (!game.items.some((item) => item.uid === sourceUid)) {
      setSourceUid(game.items[0].uid);
    }
  }, [game.items, sourceUid, frozen]);

  const pickerItems = frozen ?? game.items;
  const source =
    pickerItems.find((item) => item.uid === sourceUid) ?? pickerItems[0] ?? null;
  const sourceNft = source?.nft ?? null;

  const targets = useMemo(() => {
    if (!sourceNft) return [];
    return CATALOG.filter((nft) => nft.price > sourceNft.price * 1.02).sort(
      (a, b) => a.price - b.price,
    );
  }, [sourceNft]);

  useEffect(() => {
    if (frozen) return;
    if (!targets.length) {
      setTargetId(null);
      return;
    }
    if (!targets.some((nft) => nft.id === targetId)) {
      setTargetId(targets[0].id);
    }
  }, [targets, targetId, frozen]);

  const target = targetId ? nftById(targetId) : null;
  const chance =
    sourceNft && target ? clamp(sourceNft.price / target.price, 0.03, 0.9) : 0;

  const shownSource = pending?.source ?? sourceNft;
  const shownTarget = pending?.target ?? target;
  const shownChance = pending?.chance ?? chance;

  useEffect(
    () => () => {
      window.clearTimeout(spinTimerRef.current);
      window.clearTimeout(autoTimerRef.current);
      sound.stopSpin();
    },
    [],
  );

  const spin = ({ auto = false } = {}) => {
    if (spinningRef.current) return;
    if (!source || !sourceNft) {
      toast("Сначала получи NFT", "error");
      return;
    }
    if (!target) {
      toast("Выбери цель апгрейда", "error");
      return;
    }

    const currentStreak = streakRef.current;
    const isStreakStart = !auto && Math.random() < STREAK_CHANCE;
    let attempt = null;
    let win;

    if (isStreakStart) {
      win = null;
    } else if (auto) {
      win = Math.random() < chance;
    } else {
      attempt = game.attemptUpgrade({
        sourceUid: source.uid,
        targetId: target.id,
      });
      if (!attempt.ok) {
        toast(attempt.error, "error");
        return;
      }
      win = attempt.win;
    }

    const spinDuration = auto ? AUTO_DURATION : NORMAL_DURATION;
    const chanceDeg = Math.max(6, Math.min(354, chance * 360));
    let local;
    if (isStreakStart) {
      local = 180 + (Math.random() * 6 - 3);
    } else if (win) {
      local = chanceDeg < 24 ? chanceDeg / 2 : 8 + Math.random() * (chanceDeg - 16);
    } else {
      const start = chanceDeg + 10;
      const end = 350;
      local =
        end > start
          ? start + Math.random() * Math.max(1, end - start)
          : ((chanceDeg + 360) / 2) % 360;
    }

    const desired = local % 360;
    const current = rotRef.current % 360;
    const delta = (desired - current + 360) % 360;
    const turns = auto ? 2 + Math.floor(Math.random() * 2) : 5 + Math.floor(Math.random() * 2);
    const next = rotRef.current + turns * 360 + delta;
    rotRef.current = next;

    if (!auto) {
      setFrozen(game.items);
      setPending({
        source: attempt?.sourceNft ?? sourceNft,
        target: attempt?.targetNft ?? target,
        chance: attempt?.chance ?? chance,
      });
      setResult(null);
    }

    spinningRef.current = true;
    setDuration(spinDuration);
    setRotation(next);
    setSpinning(true);
    sound.spin();

    window.clearTimeout(spinTimerRef.current);
    spinTimerRef.current = window.setTimeout(() => {
      spinningRef.current = false;
      setSpinning(false);

      if (isStreakStart) {
        sound.win();
        updateStreak({ multiplier: 2, spins: 0 });
        toast("Стрик ×2 — крутится само", "success");
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = window.setTimeout(() => spin({ auto: true }), 550);
        return;
      }

      if (auto) {
        const nextStreak = currentStreak ?? { multiplier: 2, spins: 0 };
        if (win) {
          sound.win();
          updateStreak({
            multiplier: nextStreak.multiplier * 2,
            spins: nextStreak.spins + 1,
          });
          window.clearTimeout(autoTimerRef.current);
          autoTimerRef.current = window.setTimeout(() => spin({ auto: true }), 450);
        } else {
          sound.lose();
          const reward = round2(sourceNft.price * nextStreak.multiplier);
          game.topUp(reward);
          updateStreak(null);
          setResult({
            streak: true,
            multiplier: nextStreak.multiplier,
            reward,
            source: sourceNft,
          });
        }
        return;
      }

      if (win) {
        sound.win();
        toast(`Выпал ${attempt.targetNft.name}`, "success");
      } else sound.lose();
      setResult({
        win,
        target: attempt.targetNft,
        source: attempt.sourceNft,
      });
    }, spinDuration * 1000 + 60);
  };

  const closeResult = () => {
    setResult(null);
    setPending(null);
    setFrozen(null);
  };

  const topUp = () => {
    const added = game.topUp(5);
    sound.click();
    toast(`+${added} TON зачислено`, "success");
  };

  if (!game.items.length) {
    return (
      <>
        <TopBar
          title="Апгрейд"
          subtitle="Колесо удачи"
          right={<BalanceChip balance={game.balance} onClick={topUp} />}
        />
        <div className="screen-body">
          <div className="empty-state upgrade-empty">
            <span className="empty-icon">
              <Icon name="wheel" size={32} />
            </span>
            <h2>Нужен предмет для апгрейда</h2>
            <p>Добавь бесплатный подарок в коллекции — и запускай колесо.</p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const nft = game.claimFree();
                  sound.click();
                  toast(`Получен ${nft.name}`, "success");
                }}
              >
                <Icon name="gift" size={19} /> Получить NFT
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => onNav("collection")}
              >
                <Icon name="grid" size={19} /> В коллекцию
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar
        title="Апгрейд"
        subtitle="Колесо удачи"
        right={<BalanceChip balance={game.balance} onClick={topUp} />}
      />

      <div className="screen-body upgrade">
        <section className={`stage ${spinning ? "is-spinning" : ""}`}>
          <span className="stage-glow" aria-hidden="true" />
          <PairPreview source={shownSource} target={shownTarget} chance={shownChance} />

          <div className="stage-divider">
            <span />
            <Icon name="down" size={16} />
            <span />
          </div>

          <Wheel
            chance={shownChance}
            target={shownTarget}
            rotation={rotation}
            spinning={spinning}
            duration={duration}
          />

          {streak ? (
            <div className="streak-pill" aria-live="polite">
              <span className="streak-dot" />
              СТРИК ×{streak.multiplier}
              <small>авто</small>
            </div>
          ) : null}
        </section>

        <div className="upgrade-cta">
          <button
            type="button"
            className="btn btn-primary btn-spin"
            onClick={() => spin()}
            disabled={spinning || !target || Boolean(streak)}
          >
            <Icon
              name={spinning ? "refresh" : "wheel"}
              size={21}
              className={spinning ? "is-rotating" : ""}
            />
            {streak
              ? "Стрик крутится…"
              : spinning
                ? "Крутим колесо…"
                : "Апгрейд"}
          </button>

          <p className="upgrade-hint">
            Синяя зона снизу запускает стрик ×2 — подарок крутится сам до провала.
          </p>
        </div>

        <section className="pick-section">
          <SectionTitle hint="нажми, чтобы выбрать">Твой NFT</SectionTitle>
          <div className={`pick-row ${spinning ? "is-locked" : ""}`}>
            {pickerItems.map((item) => (
              <PickCard
                key={item.uid}
                nft={item.nft}
                active={item.uid === source?.uid}
                disabled={spinning}
                onClick={() => {
                  sound.click();
                  setSourceUid(item.uid);
                }}
              />
            ))}
          </div>
        </section>

        <section className="pick-section">
          <SectionTitle hint="что хотим получить">Цель апгрейда</SectionTitle>
          {targets.length ? (
            <div className={`pick-row ${spinning ? "is-locked" : ""}`}>
              {targets.map((nft) => (
                <PickCard
                  key={nft.id}
                  nft={nft}
                  active={nft.id === target?.id}
                  disabled={spinning}
                  onClick={() => {
                    sound.click();
                    setTargetId(nft.id);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="target-empty">
              <Icon name="fire" size={18} />
              Это максимальный уровень. Выбери предмет подешевле.
            </div>
          )}
        </section>
      </div>

      {result
        ? createPortal(
            <div className={`result-overlay ${result.streak ? "is-streak" : result.win ? "is-win" : "is-lose"}`}>
              <Confetti fire tone={result.streak || result.win ? "win" : "lose"} />
              <div className="result-card">
                {result.streak ? (
                  <>
                    <span className="result-kicker">Стрик завершён</span>
                    <div className="result-media">
                      <span className="result-media-glow" aria-hidden="true" />
                      <img src={result.source.img} alt={result.source.name} />
                    </div>
                    <h2>×{result.multiplier}</h2>
                    <p>Награда зачислена на баланс</p>
                    <div className="result-rows">
                      <div>
                        <span>Множитель</span>
                        <b>×{result.multiplier}</b>
                      </div>
                      <div>
                        <span>Награда</span>
                        <b>
                          {fmtTon(result.reward)} <TonIcon size={12} /> TON
                        </b>
                      </div>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={closeResult}>
                      Забрать
                    </button>
                  </>
                ) : (
                  <>
                    <span className="result-kicker">
                      {result.win ? "Успех" : "Провал"}
                    </span>
                    <div className="result-media">
                      <span className="result-media-glow" aria-hidden="true" />
                      <img
                        src={result.win ? result.target.img : result.source.img}
                        alt={result.win ? result.target.name : result.source.name}
                      />
                    </div>
                    <h2>{result.win ? "Апгрейд успешен" : "Не повезло"}</h2>
                    <p>
                      {result.win
                        ? `${result.target.name} теперь в твоей коллекции`
                        : `${result.source.name} остался у тебя`}
                    </p>
                    <div className="result-rows">
                      <div>
                        <span>{result.win ? "Получено" : "Осталось"}</span>
                        <b>{result.win ? result.target.name : result.source.name}</b>
                      </div>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={closeResult}>
                      {result.win ? "Забрать" : "Продолжить"}
                    </button>
                  </>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
