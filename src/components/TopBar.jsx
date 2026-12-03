import { Icon } from "./Icons";

export function TopBar({ title, subtitle, onBack, right, brand = false }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        {onBack ? (
          <button
            type="button"
            className="icon-btn topbar-back"
            onClick={onBack}
            aria-label="Назад"
          >
            <Icon name="back" size={24} />
          </button>
        ) : brand ? (
          <div className="brand-badge" aria-hidden="true">
            <span>G</span>
          </div>
        ) : null}
        <div className="topbar-titles">
          <div className="topbar-title">{title}</div>
          {subtitle ? <div className="topbar-sub">{subtitle}</div> : null}
        </div>
      </div>
      <div className="topbar-right">{right}</div>
    </header>
  );
}
