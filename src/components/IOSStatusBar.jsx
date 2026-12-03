import { useEffect, useState } from "react";

function formatTime(date) {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function IOSStatusBar() {
  const [time, setTime] = useState(() => formatTime(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => setTime(formatTime(new Date())), 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="ios-statusbar" aria-hidden="true">
      <span className="ios-status-time">{time}</span>
      <span className="ios-status-right">
        <svg width="18" height="12" viewBox="0 0 18 12" focusable="false">
          <rect x="0" y="7.2" width="3" height="4.8" rx="1" fill="currentColor" />
          <rect x="4.6" y="5" width="3" height="7" rx="1" fill="currentColor" />
          <rect x="9.2" y="2.6" width="3" height="9.4" rx="1" fill="currentColor" />
          <rect x="13.8" y="0" width="3" height="12" rx="1" fill="currentColor" />
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12" focusable="false">
          <path
            d="M8.5 2.2C5.9 2.2 3.5 3.1 1.6 4.7L8.5 11l6.9-6.3C13.5 3.1 11.1 2.2 8.5 2.2Z"
            fill="currentColor"
          />
          <path
            d="M8.5 6.4 11 8.7 8.5 11 6 8.7l2.5-2.3Z"
            fill="var(--bg)"
            opacity="0.65"
          />
        </svg>
        <span className="ios-battery">
          <span className="ios-battery-level" />
        </span>
      </span>
    </div>
  );
}
