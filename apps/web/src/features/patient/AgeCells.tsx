import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { countLabel, recommendExams, type Sex } from '../../data/prevention';

const SIZE = 460;
const AGES = 100;

function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

export function examsAt(age: number, sex: Sex) {
  return itemsAt(age, sex).length;
}
const itemsAt = (age: number, sex: Sex) =>
  recommendExams(age, sex).filter((item) => item.moment === 'agora');
const LEVELS = 5;
const levelAt = (age: number, sex: Sex) => Math.min(LEVELS, Math.max(1, examsAt(age, sex))) - 1;

// Page background for each level. From DARK_FROM on, the page text turns light (see patient.css).
const PAGE_TINT = ['#efece2', '#c9e9df', '#196a5d', '#0f5049', '#092f2a'];
const DARK_FROM = 2;
const paintPage = (level: number) => {
  document.documentElement.style.setProperty('--page-bg', PAGE_TINT[level]);
  document.documentElement.toggleAttribute('data-dark-page', level >= DARK_FROM);
};
export const resetPageTint = () => {
  document.documentElement.style.removeProperty('--page-bg');
  document.documentElement.removeAttribute('data-dark-page');
};

const palette = [
  [246, 244, 237],
  [150, 215, 198],
  [38, 138, 120],
  [15, 95, 84],
  [9, 58, 52],
];

function useCellMap() {
  return useMemo(() => {
    const random = seeded(7);
    const gap = 1;
    const raw: { x: number; y: number }[] = [];
    let theta = Math.PI;
    while (raw.length < AGES) {
      const r = (gap / (2 * Math.PI)) * theta;
      raw.push({ x: r * Math.cos(theta - Math.PI / 2), y: r * Math.sin(theta - Math.PI / 2) });
      theta += gap / Math.max(r, 0.6);
    }
    const xs = raw.map((p) => p.x);
    const ys = raw.map((p) => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const half = Math.max(Math.max(...xs) - cx, Math.max(...ys) - cy);
    const scale = (SIZE / 2 - 6) / (half + 0.62);
    const spacing = gap * scale;
    const seeds = raw.map((p) => ({
      x: SIZE / 2 + (p.x - cx) * scale,
      y: SIZE / 2 + (p.y - cy) * scale,
      tone: random(),
      nucleus: spacing * (0.1 + random() * 0.05),
    }));
    const owner = new Int16Array(SIZE * SIZE).fill(-1);
    const wall = new Float32Array(SIZE * SIZE);
    const core = new Uint8Array(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (Math.hypot(x - SIZE / 2, y - SIZE / 2) > SIZE / 2) continue;
        const wx = x + Math.sin(y / 30) * 3 + Math.sin(y / 11 + x / 23) * 1.5;
        const wy = y + Math.cos(x / 27) * 3 + Math.sin(x / 9 + y / 19) * 1.5;
        let near = Infinity;
        let next = Infinity;
        let best = 0;
        seeds.forEach((seed, i) => {
          const d = (wx - seed.x) ** 2 + (wy - seed.y) ** 2;
          if (d < near) {
            next = near;
            near = d;
            best = i;
          } else if (d < next) next = d;
        });
        if (Math.sqrt(near) > spacing * 0.62) continue;
        const at = y * SIZE + x;
        owner[at] = best;
        wall[at] = Math.min(1, (Math.sqrt(next) - Math.sqrt(near)) / 6);
        core[at] = Math.sqrt(near) < seeds[best].nucleus ? 1 : 0;
      }
    }
    return { seeds, owner, wall, core };
  }, []);
}

export default function AgeCells({
  age,
  sex,
  onChange,
}: {
  age: number | null;
  sex: Sex;
  onChange: (age: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const map = useCellMap();
  const [hover, setHover] = useState<{ age: number; left: number; top: number } | null>(null);
  const [flood, setFlood] = useState<{ x: number; y: number; color: string; key: number } | null>(
    null,
  );
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const tint = (picked: number, x: number, y: number) => {
    const level = levelAt(picked, sex);
    const color = PAGE_TINT[level];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paintPage(level);
      return;
    }
    window.clearTimeout(timer.current);
    setFlood({ x, y, color, key: Date.now() });
    timer.current = window.setTimeout(() => {
      paintPage(level);
      timer.current = window.setTimeout(() => setFlood(null), 500);
    }, 420);
  };

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    const levels = Array.from({ length: AGES }, (_, i) => levelAt(i + 1, sex));
    const image = context.createImageData(SIZE, SIZE);
    const random = seeded(31);
    const labelled = levels.map((_, i) => i === 0 || (i + 1) % 10 === 0 || i + 1 === age);
    for (let at = 0; at < SIZE * SIZE; at++) {
      const i = map.owner[at];
      if (i < 0) continue;
      const selected = age === i + 1;
      const hovered = hover?.age === i + 1;
      const base = selected ? [13, 31, 28] : palette[levels[i]];
      const light = 0.82 + map.seeds[i].tone * 0.18;
      const edge = 1 - map.wall[at];
      const dark = levels[i] >= 2 || selected;
      const grain = (random() - 0.5) * 16;
      const o = at * 4;
      for (let c = 0; c < 3; c++) {
        let v = base[c] * light;
        v = dark ? v + edge * 120 : v - edge * 70;
        if (map.core[at] && !labelled[i]) v = dark ? v + 70 : v * 0.72;
        if (hovered) v = v + (255 - v) * 0.35;
        image.data[o + c] = v + grain;
      }
      image.data[o + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    map.seeds.forEach((seed, i) => {
      const value = i + 1;
      if (value !== age && value !== 1 && value % 10 !== 0) return;
      const dark = value === age || levels[i] >= 2;
      if (value === age) {
        context.beginPath();
        context.arc(seed.x, seed.y, 17, 0, Math.PI * 2);
        context.lineWidth = 3;
        context.strokeStyle = '#ffffff';
        context.stroke();
      }
      context.font = `600 ${value === age ? 17 : 13}px 'Hanken Grotesk Variable', sans-serif`;
      context.fillStyle = dark ? '#ffffff' : '#0d1f1c';
      context.fillText(String(value), seed.x, seed.y);
    });
  }, [map, sex, age, hover?.age]);

  const locate = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const left = event.clientX - box.left;
    const top = event.clientY - box.top;
    const x = Math.floor((left / box.width) * SIZE);
    const y = Math.floor((top / box.height) * SIZE);
    const i = x >= 0 && y >= 0 && x < SIZE && y < SIZE ? map.owner[y * SIZE + x] : -1;
    return i >= 0 ? { age: i + 1, left, top } : null;
  };

  return (
    <figure className="age-cells">
      <div
        className="cells"
        onPointerMove={(event) => {
          if (event.pointerType !== 'touch') setHover(locate(event));
        }}
        onPointerLeave={() => setHover(null)}
        onClick={(event) => {
          const found = locate(event as PointerEvent<HTMLDivElement>);
          if (!found) return;
          onChange(found.age);
          tint(found.age, event.clientX, event.clientY);
        }}
      >
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          role="img"
          aria-label="Espiral de células, uma para cada idade, de 1 ano no centro a 100 anos na borda. A idade também pode ser digitada no campo ao lado."
        />
        {hover && (
          <div className="cell-tip" style={{ left: hover.left, top: hover.top }}>
            <strong>{hover.age} anos</strong>
            <span>{countLabel(itemsAt(hover.age, sex))}</span>
          </div>
        )}
      </div>
      {flood &&
        createPortal(
          <div
            key={flood.key}
            className="cell-flood soft"
            style={{
              left: flood.x,
              top: flood.y,
              background: flood.color,
              ['--reach' as string]: `${Math.hypot(window.innerWidth, window.innerHeight) / 20}`,
            }}
            aria-hidden="true"
          />,
          document.body,
        )}
      <figcaption>
        <span className="age-legend" aria-hidden="true">
          {palette.map((color, i) => (
            <i key={i} style={{ background: `rgb(${color.join(' ')})` }} />
          ))}
        </span>
        Cada célula é uma idade, do centro para fora. Quanto mais escura, mais exames e vacinas de
        prevenção.
      </figcaption>
    </figure>
  );
}
