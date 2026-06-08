"use client";

import { useEffect, useState } from "react";

interface HAAILogoProps {
  size?: number;
  showText?: boolean;
}

export function HAAILogo({ size = 32, showText = true }: HAAILogoProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setTick((t) => t + 1), 50);
    return () => clearInterval(iv);
  }, []);

  const tendrils = [
    { angle: -42, len: 0.70, color: "#4F6EF7" },
    { angle: -26, len: 0.82, color: "#6070FA" },
    { angle: -10, len: 0.90, color: "#7B5FFF" },
    { angle: 6, len: 0.86, color: "#9B6FFF" },
    { angle: 22, len: 0.74, color: "#C47AFF" },
    { angle: 38, len: 0.62, color: "#F75F7B" },
  ];

  const w = size * 1.6;
  const h = size;
  const cx = size * 0.26;
  const cy = size * 0.5;
  const r = size * 0.11;
  const maxLen = size * 0.6;

  return (
    <div >
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        overflow="visible"
        
      >
        <defs>
          {tendrils.map((td, i) => (
            <linearGradient
              key={i}
              id={`tg-${size}-${i}`}
              x1="0"
              y1="0"
              x2="1"
              y2="0"
              gradientUnits="objectBoundingBox"
            >
              <stop offset="0%" stopColor={td.color} stopOpacity="0.95" />
              <stop offset="65%" stopColor={td.color} stopOpacity="0.4" />
              <stop offset="100%" stopColor={td.color} stopOpacity="0" />
            </linearGradient>
          ))}
          <radialGradient id={`core-${size}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4F6EF7" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#4F6EF7" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Core glow */}
        <ellipse cx={cx} cy={cy} rx={r * 2.8} ry={r * 2.8} fill={`url(#core-${size})`} />

        {/* Animated tendrils */}
        {tendrils.map((td, i) => {
          const phase = ((tick / 25) + i * 0.85) % (Math.PI * 2);
          const wave = Math.sin(phase) * 12;
          const rad = ((td.angle + wave) * Math.PI) / 180;
          const L = maxLen * td.len;
          const dx = Math.cos(rad);
          const dy = Math.sin(rad);
          const numDots = 4;
          const sp = L / (numDots + 1);
          const pulse = ((tick / 55 + i * 0.6) % 1) * L;

          return (
            <g key={i}>
              <line
                x1={cx + dx * r}
                y1={cy + dy * r}
                x2={cx + dx * (r + L)}
                y2={cy + dy * (r + L)}
                stroke={`url(#tg-${size}-${i})`}
                strokeWidth={size * 0.042 * (1 - i * 0.09)}
                strokeLinecap="round"
              />
              {Array.from({ length: numDots }).map((_, j) => {
                const d = sp * (j + 1);
                const px = cx + dx * (r + d);
                const py = cy + dy * (r + d);
                const dr = size * 0.038 * (1 - (d / L) * 0.55);
                const lit = Math.abs(pulse - d) < sp * 0.75;
                return (
                  <circle
                    key={j}
                    cx={px}
                    cy={py}
                    r={lit ? dr * 2 : dr}
                    fill={td.color}
                    fillOpacity={lit ? 1 : 0.5}
                  />
                );
              })}
              {/* End node */}
              {(() => {
                const ex = cx + dx * (r + L);
                const ey = cy + dy * (r + L);
                const p2 = Math.sin((tick / 35) + i * 9) * 0.3 + 0.7;
                return (
                  <>
                    <circle cx={ex} cy={ey} r={size * 0.07 * p2} fill={td.color} fillOpacity={0.2} />
                    <circle cx={ex} cy={ey} r={size * 0.04} fill={td.color} fillOpacity={0.95} />
                    <circle cx={ex} cy={ey} r={size * 0.02} fill="white" fillOpacity={0.9} />
                  </>
                );
              })()}
            </g>
          );
        })}

        {/* Core sphere */}
        <circle cx={cx} cy={cy} r={r * 1.15} fill="#4F6EF7" fillOpacity={0.22} />
        <circle cx={cx} cy={cy} r={r} fill="#4F6EF7" />
        <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.4} fill="white" fillOpacity={0.6} />
      </svg>

      {showText && (
        <div >
          <div
            
            style={{ fontFamily: "'Sora', sans-serif", fontSize: size * 0.68 }}
          >
            <span >
              HA
            </span>
            <span >
              AI
            </span>
          </div>
          <div
            
            style={{ fontSize: size * 0.21, fontFamily: "'Nunito', sans-serif" }}
          >
            Human Augmented AI
          </div>
        </div>
      )}
    </div>
  );
}
