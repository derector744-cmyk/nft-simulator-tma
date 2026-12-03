import { TonIcon } from "./Icons";
import { fmtTon } from "../lib/format";

export function BalanceChip({ balance, onClick, label = "Баланс" }) {
  return (
    <button
      type="button"
      className="balance-chip"
      onClick={onClick}
      aria-label={`${label}: ${fmtTon(balance)} TON`}
    >
      <TonIcon size={16} />
      <span className="balance-chip-value">{fmtTon(balance)}</span>
      <span className="balance-chip-unit">TON</span>
    </button>
  );
}
