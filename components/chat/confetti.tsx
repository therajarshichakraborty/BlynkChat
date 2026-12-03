"use client";

import type { CSSProperties } from "react";

const colours = ["#a8322d", "#d9822b", "#e9b44c", "#2f6b63", "#34467a"];

const pieces = Array.from({ length: 42 }, (_, index) => ({
  left: (index * 37) % 100,
  colour: colours[index % colours.length] ?? "#a8322d",
  delay: index === 0 ? 0.6 : (index % 7) * 0.08,
  fall: index === 0 ? 3.1 : 1.9 + (index % 5) * 0.25,
  drift: ((index * 53) % 160) - 80,
  spin: 360 + ((index * 97) % 540),
}));

export function Confetti({ onDone }: { onDone: () => void }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
    >
      {pieces.map((piece, index) => (
        <span
          key={index}
          className="confetti-piece"
          onAnimationEnd={index === 0 ? onDone : undefined}
          style={
            {
              left: `${piece.left}%`,
              backgroundColor: piece.colour,
              "--delay": `${piece.delay}s`,
              "--fall": `${piece.fall}s`,
              "--drift": `${piece.drift}px`,
              "--spin": `${piece.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
