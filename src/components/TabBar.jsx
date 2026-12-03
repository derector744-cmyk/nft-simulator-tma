import { Icon } from "./Icons";
import { sound } from "../lib/sound";

const TABS = [
  { id: "profile", label: "Профиль", icon: "user" },
  { id: "upgrade", label: "Апгрейд", icon: "wheel", center: true },
  { id: "collection", label: "Коллекция", icon: "grid" },
];

export function TabBar({ tab, onChange }) {
  return (
    <nav className="tabbar" aria-label="Основная навигация">
      <div className="tabbar-glow" aria-hidden="true" />
      {TABS.map((item) => {
        const active = tab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`tab ${item.center ? "tab-center" : ""} ${active ? "is-active" : ""}`}
            onClick={() => {
              if (active) return;
              sound.click();
              onChange(item.id);
            }}
            aria-current={active ? "page" : undefined}
          >
            <span className="tab-icon">
              <Icon name={item.icon} size={item.center ? 26 : 23} strokeWidth={item.center ? 2 : 1.8} />
            </span>
            <span className="tab-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
