"use client";

import React, { useMemo } from "react";

interface CelebrationConfettiProps {
  active: boolean;
}

const COLORS = ["#321B12", "#D8B995", "#89927A", "#E9C6B4", "#C97A5B", "#F2C94C"];

export default function CelebrationConfetti({ active }: CelebrationConfettiProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 7) % 100}%`,
        delay: `${(i % 9) * 0.14}s`,
        duration: `${2.2 + (i % 5) * 0.35}s`,
        size: i % 3 === 0 ? 10 : 7,
        rotate: (i * 43) % 360,
        color: COLORS[i % COLORS.length],
        isCircle: i % 4 === 0,
      })),
    []
  );

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      <style>{`
        @keyframes kopiConfettiFall {
          0% {
            transform: translate3d(0, -12vh, 0) rotate(0deg);
            opacity: 1;
          }
          85% {
            opacity: 1;
          }
          100% {
            transform: translate3d(24px, 105vh, 0) rotate(540deg);
            opacity: 0;
          }
        }
      `}</style>
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.left,
            top: "-16px",
            width: `${p.size}px`,
            height: `${p.isCircle ? p.size : Math.round(p.size * 0.6)}px`,
            backgroundColor: p.color,
            borderRadius: p.isCircle ? "9999px" : "2px",
            transform: `rotate(${p.rotate}deg)`,
            animation: `kopiConfettiFall ${p.duration} cubic-bezier(0.22, 1, 0.36, 1) ${p.delay} forwards`,
          }}
          className="absolute block"
        />
      ))}
    </div>
  );
}