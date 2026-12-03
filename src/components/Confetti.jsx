import { useEffect, useRef } from "react";

const PALETTES = {
  win: ["#35d97b", "#4ea4f6", "#f6c453", "#ffffff", "#b47cff", "#45c2ff", "#ff7ab8"],
  lose: ["#ff5d68", "#ff8a92", "#c94b56", "#8a3b44", "#5b2a31"],
};

function buildParticles(width, height, tone) {
  const isWin = tone === "win";
  const colors = PALETTES[tone] || PALETTES.win;
  const parts = [];

  const burst = (x, y, count, power, aim, spread) => {
    for (let i = 0; i < count; i += 1) {
      const angle =
        aim === null
          ? Math.random() * Math.PI * 2
          : aim + (Math.random() - 0.5) * spread;
      const speed = power * (0.75 + Math.random() * 1.45);
      const streamer = Math.random() < (isWin ? 0.26 : 0.14);

      parts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - power * 0.55,
        gravity: streamer ? 0.12 : 0.18 + Math.random() * 0.1,
        drag: 0.986 + Math.random() * 0.008,
        size: streamer ? 5 + Math.random() * 7 : 4 + Math.random() * (isWin ? 10 : 7),
        stretch: streamer ? 2.6 + Math.random() * 3.2 : 1,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * (streamer ? 0.5 : 0.38),
        sway: streamer ? 0.8 + Math.random() * 2.2 : 0,
        swaySpeed: 2 + Math.random() * 3.6,
        phase: Math.random() * Math.PI * 2,
        color: colors[(Math.random() * colors.length) | 0],
        kind: streamer ? "streamer" : Math.random() > 0.68 ? "circle" : "rect",
      });
    }
  };

  if (isWin) {
    // Big centre pop plus two corner cannons firing up and inwards.
    burst(width / 2, height * 0.44, 160, 15, null, 0);
    burst(width * 0.02, height * 1.02, 62, 18, -Math.PI / 2 + 0.42, 1.05);
    burst(width * 0.98, height * 1.02, 62, 18, -Math.PI / 2 - 0.42, 1.05);
  } else {
    burst(width / 2, height * 0.42, 80, 8, null, 0);
    burst(width * 0.12, height * 0.98, 26, 7, -Math.PI / 2 + 0.4, 0.9);
    burst(width * 0.88, height * 0.98, 26, 7, -Math.PI / 2 - 0.4, 0.9);
  }

  return parts;
}

export function Confetti({ fire, tone = "win" }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!fire) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const rect = canvas.parentElement?.getBoundingClientRect() ?? {
      width: window.innerWidth,
      height: window.innerHeight,
    };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const parts = buildParticles(rect.width, rect.height, tone);
    const started = performance.now();
    const life = tone === "win" ? 4.4 : 2.6;
    const fadeFrom = life * 0.66;

    const draw = (now) => {
      const t = (now - started) / 1000;
      ctx.clearRect(0, 0, rect.width, rect.height);
      const alpha =
        t < fadeFrom ? 1 : Math.max(0, 1 - (t - fadeFrom) / (life - fadeFrom));

      for (const p of parts) {
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.vy *= 0.996;
        p.x += p.vx + (p.sway ? Math.sin(t * p.swaySpeed + p.phase) * p.sway : 0);
        p.y += p.vy;
        p.rot += p.vr;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.kind === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "streamer") {
          const w = Math.max(2.5, p.size * 0.42);
          const h = p.size * p.stretch;
          ctx.beginPath();
          ctx.moveTo(-w / 2, -h / 2);
          ctx.quadraticCurveTo(w * 1.3, 0, -w / 2, h / 2);
          ctx.quadraticCurveTo(-w * 1.3, 0, -w / 2, -h / 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
        }

        ctx.restore();
      }

      if (t < life) {
        rafRef.current = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
      }
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [fire, tone]);

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />;
}
