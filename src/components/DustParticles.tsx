import React from 'react';

const PARTICLES = Array.from({length: 14}, (_, i) => ({
  id: i,
  size: 4 + (i % 4) * 2.5,
  left: `${(i * 19 + 7) % 94}%`,
  top: `${15 + ((i * 23) % 80)}%`,
  dur: `${9 + (i % 5) * 2.2}s`,
  delay: `${-(i * 1.1)}s`,
  dx: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 5)}px`,
  peak: `${0.26 + (i % 3) * 0.14}`,
}));

export const DustParticles: React.FC = React.memo(() => {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="dust-dot"
          style={
            {
              width: `${p.size}px`,
              height: `${p.size}px`,
              left: p.left,
              top: p.top,
              '--dur': p.dur,
              '--delay': p.delay,
              '--dx': p.dx,
              '--peak': p.peak,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
});

DustParticles.displayName = 'DustParticles';
