import { useMemo } from "react";

export function Snow({ count = 44 }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const duration = 10 + Math.random() * 11;
        return {
          id: index,
          left: Math.random() * 100,
          size: 2 + Math.random() * 3.6,
          opacity: 0.18 + Math.random() * 0.5,
          delay: -Math.random() * duration,
          duration,
          drift: (Math.random() * 2 - 1) * 34,
          blur: Math.random() < 0.28 ? 0.8 : 0,
        };
      }),
    [count],
  );

  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
            filter: flake.blur ? `blur(${flake.blur}px)` : undefined,
            "--drift": `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
