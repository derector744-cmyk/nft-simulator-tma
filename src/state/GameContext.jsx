import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CATALOG,
  STARTING_BALANCE,
  STARTING_INVENTORY,
  nftById,
} from "../data/nfts";
import { clamp, round2 } from "../lib/format";
import { sound } from "../lib/sound";

const STORAGE_KEY = "nft-sim:v1";

const uid = () =>
  `i_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

function makeStartingState() {
  return {
    balance: STARTING_BALANCE,
    inventory: STARTING_INVENTORY.map((id) => ({ uid: uid(), id })),
    stats: { attempts: 0, wins: 0, spent: 0 },
    sound: true,
  };
}

function loadState() {
  if (typeof window === "undefined") return makeStartingState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return makeStartingState();
    const parsed = JSON.parse(raw);
    const inventory = Array.isArray(parsed.inventory)
      ? parsed.inventory.filter((item) => item && nftById(item.id))
      : [];
    return {
      balance: Number.isFinite(parsed.balance)
        ? parsed.balance
        : STARTING_BALANCE,
      inventory,
      stats: {
        attempts: Number(parsed?.stats?.attempts) || 0,
        wins: Number(parsed?.stats?.wins) || 0,
        spent: Number(parsed?.stats?.spent) || 0,
      },
      sound: parsed?.sound !== false,
    };
  } catch {
    return makeStartingState();
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, setState] = useState(loadState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    sound.enabled = state.sound;
  }, [state.sound]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          balance: state.balance,
          inventory: state.inventory,
          stats: state.stats,
          sound: state.sound,
        }),
      );
    } catch {
      /* storage can be full or blocked */
    }
  }, [state]);

  const items = useMemo(
    () =>
      state.inventory
        .map((item) => {
          const nft = nftById(item.id);
          return nft ? { ...item, nft } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.nft.price - a.nft.price),
    [state.inventory],
  );

  const totalValue = useMemo(
    () => round2(items.reduce((sum, item) => sum + item.nft.price, 0)),
    [items],
  );

  const setSound = useCallback((value) => {
    setState((prev) => ({ ...prev, sound: Boolean(value) }));
  }, []);

  const topUp = useCallback((amount = 5) => {
    setState((prev) => ({
      ...prev,
      balance: round2(prev.balance + amount),
    }));
    return amount;
  }, []);

  const collect = useCallback((id) => {
    const nft = nftById(id);
    if (!nft) return { ok: false, error: "Подарок не найден" };
    setState((prev) => ({
      ...prev,
      inventory: [...prev.inventory, { uid: uid(), id }],
    }));
    return { ok: true, nft };
  }, []);

  const claimFree = useCallback(() => {
    // CATALOG is sorted by price, so the cheaper end is the free starter pool.
    const pool = CATALOG.slice(0, 16);
    const nft = pool[Math.floor(Math.random() * pool.length)];
    setState((prev) => ({
      ...prev,
      inventory: [...prev.inventory, { uid: uid(), id: nft.id }],
    }));
    return nft;
  }, []);

  /**
   * One upgrade attempt.
   * - chance = source value / target value (capped 3%..90%)
   * - win  -> the source item is transformed into the target item
   * - lose -> the source item stays
   */
  const attemptUpgrade = useCallback(({ sourceUid, targetId }) => {
    const current = stateRef.current;
    const instance = current.inventory.find((item) => item.uid === sourceUid);
    if (!instance) return { ok: false, error: "Выбери свой предмет" };
    const sourceNft = nftById(instance.id);
    const targetNft = nftById(targetId);
    if (!sourceNft || !targetNft) return { ok: false, error: "Предмет не найден" };
    if (targetNft.price <= sourceNft.price * 1.02) {
      return { ok: false, error: "Цель должна быть дороже исходного предмета" };
    }

    const chance = clamp(sourceNft.price / targetNft.price, 0.03, 0.9);
    const win = Math.random() < chance;

    setState((prev) => ({
      ...prev,
      inventory: win
        ? prev.inventory.map((item) =>
            item.uid === sourceUid ? { ...item, id: targetId } : item,
          )
        : prev.inventory,
      stats: {
        ...prev.stats,
        attempts: prev.stats.attempts + 1,
        wins: prev.stats.wins + (win ? 1 : 0),
      },
    }));

    return {
      ok: true,
      win,
      chance,
      sourceNft,
      targetNft,
    };
  }, []);

  const reset = useCallback(() => {
    setState(makeStartingState());
  }, []);

  const value = useMemo(
    () => ({
      balance: state.balance,
      inventory: state.inventory,
      items,
      totalValue,
      stats: state.stats,
      sound: state.sound,
      bestItem: items[0]?.nft ?? null,
      setSound,
      topUp,
      collect,
      claimFree,
      attemptUpgrade,
      reset,
    }),
    [
      state.balance,
      state.inventory,
      state.stats,
      state.sound,
      items,
      totalValue,
      setSound,
      topUp,
      collect,
      claimFree,
      attemptUpgrade,
      reset,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
