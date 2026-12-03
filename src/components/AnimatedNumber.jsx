import { useEffect, useRef, useState } from "react";
import { fmtTon } from "../lib/format";

export function AnimatedNumber({ value, digits = 2, duration = 650, className = "" }) {
  const [display, setDisplay] = useState(() => Number(value) || 0);
  const fromRef = useRef(Number(value) || 0);
  const rafRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const to = Number(value) || 0;
    if (Math.abs(to - from) < 0.001) {
      fromRef.current = to;
      setDisplay(to);
      return undefined;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (to - from) * eased;
      fromRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
        setDisplay(to);
      }
    };
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);

  return <span className={className}>{fmtTon(display, digits)}</span>;
}
