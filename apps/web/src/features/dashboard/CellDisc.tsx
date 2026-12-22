import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { statusLabels } from '../../data/demo';
import type { CareStatus, Patient } from '../../types';

const SIZE = 820;
const K = SIZE / 640;
const ORDER: CareStatus[] = ['em-dia', 'encaminhamento', 'pendente', 'atrasado'];
const FLOOD: Record<CareStatus, string> = {
  'em-dia': '#55c7af',
  encaminhamento: '#e6e1d2',
  pendente: '#1c6480',
  atrasado: '#0d1f1c',
};
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

function layout(count: number) {
  const random = seeded(11);
  const spacing = SIZE / Math.sqrt(Math.max(count, 1));
  return Array.from({ length: count }, (_, i) => {
    const radius = (SIZE / 2) * Math.sqrt((i + 0.5) / count);
    const angle = i * 2.399963;
    return {
      x: SIZE / 2 + radius * Math.cos(angle) + (random() - 0.5) * spacing * 0.45,
      y: SIZE / 2 + radius * Math.sin(angle) + (random() - 0.5) * spacing * 0.45,
      tone: random(),
      nucleus: spacing * (0.1 + random() * 0.07),
      nucleolus: [(random() - 0.5) * spacing * 0.08, (random() - 0.5) * spacing * 0.08],
      grains: Array.from({ length: 6 }, () => {
        const a = random() * Math.PI * 2;
        const d = spacing * (0.2 + random() * 0.2);
        return [Math.cos(a) * d, Math.sin(a) * d, (0.8 + random() * 0.9) * K];
      }),
    };
  }).sort((a, b) => a.x - b.x);
}

function shade(status: CareStatus, tone: number, wall: number, nucleus: boolean) {
  const edge = 1 - wall;
  if (status === 'em-dia') {
    const l = (0.45 + tone * 0.4) * (0.35 + 0.65 * wall) * (nucleus ? 0.45 : 1) + edge * 0.42;
    return [8 + l * 120, 66 + l * 170, 58 + l * 142];
  }
  if (status === 'encaminhamento') {
    const l = (0.9 + tone * 0.1) * (nucleus ? 0.5 : 1) - edge * 0.45;
    return [20 + l * 232, 40 + l * 212, 38 + l * 208];
  }
  if (status === 'pendente') {
    const l = 0.42 + tone * 0.22 + edge * 0.35 + (nucleus ? 0.3 : 0);
    return [10 + l * 60, 40 + l * 130, 62 + l * 150];
  }
  const l = edge * 0.42 + tone * 0.1 + (nucleus ? 0.32 : 0);
  return [14 + l * 170, 24 + l * 180, 23 + l * 176];
}

export default function CellDisc({
  patients,
  onSelect,
}: {
  patients: Patient[];
  onSelect: (patient: Patient) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const owners = useRef<Int16Array>(new Int16Array(0));
  const [hover, setHover] = useState<{ index: number; left: number; top: number } | null>(null);
  const [flood, setFlood] = useState<{ x: number; y: number; color: string; key: number } | null>(
    null,
  );
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const open = (found: Patient, x: number, y: number) => {
    if (calm()) return onSelect(found);
    timers.current.forEach(clearTimeout);
    setFlood({ x, y, color: FLOOD[found.status], key: Date.now() });
    timers.current = [
      window.setTimeout(() => onSelect(found), 430),
      window.setTimeout(() => setFlood(null), 700),
    ];
  };
  const people = useMemo(
    () => [...patients].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)),
    [patients],
  );

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    setHover(null);
    context.clearRect(0, 0, SIZE, SIZE);
    const seeds = layout(people.length);
    const map = new Int16Array(SIZE * SIZE).fill(-1);
    owners.current = map;
    if (!seeds.length) return;
    const step = Math.max(24 * K, SIZE / Math.sqrt(seeds.length));
    const columns = Math.ceil(SIZE / step) + 1;
    const grid: number[][] = Array.from({ length: columns * columns }, () => []);
    const clamp = (value: number) => Math.min(columns - 1, Math.max(0, Math.floor(value / step)));
    seeds.forEach((seed, i) => grid[clamp(seed.y) * columns + clamp(seed.x)].push(i));
    const image = context.createImageData(SIZE, SIZE);
    const random = seeded(29);
    const reach = 3;
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (Math.hypot(x - SIZE / 2, y - SIZE / 2) > SIZE / 2) continue;
        const wx =
          x + Math.sin(y / (34 * K)) * 6 * K + Math.sin(y / (12 * K) + x / (25 * K)) * 2.5 * K;
        const wy =
          y + Math.cos(x / (30 * K)) * 6 * K + Math.sin(x / (10 * K) + y / (21 * K)) * 2.5 * K;
        const column = clamp(wx);
        const row = clamp(wy);
        let near = Infinity;
        let next = Infinity;
        let owner = 0;
        for (let r = Math.max(0, row - reach); r <= Math.min(columns - 1, row + reach); r++) {
          for (
            let c = Math.max(0, column - reach);
            c <= Math.min(columns - 1, column + reach);
            c++
          ) {
            for (const i of grid[r * columns + c]) {
              const distance = (wx - seeds[i].x) ** 2 + (wy - seeds[i].y) ** 2;
              if (distance < near) {
                next = near;
                near = distance;
                owner = i;
              } else if (distance < next) next = distance;
            }
          }
        }
        near = Math.sqrt(near);
        next = Math.sqrt(next);
        const seed = seeds[owner];
        const wall = Math.min(1, (next - near) / (7 * K));
        const inNucleus = near < seed.nucleus;
        const color = shade(people[owner].status, seed.tone, wall, inNucleus);
        const dx = wx - seed.x;
        const dy = wy - seed.y;
        let detail = 1;
        if (Math.abs(near - seed.nucleus) < 1.3 * K) detail = 0.72;
        else if (
          inNucleus &&
          Math.hypot(dx - seed.nucleolus[0], dy - seed.nucleolus[1]) < seed.nucleus * 0.34
        )
          detail = 0.6;
        else if (!inNucleus && wall > 0.6)
          for (const [gx, gy, gr] of seed.grains)
            if (Math.hypot(dx - gx, dy - gy) < gr) {
              detail = 0.78;
              break;
            }
        if (wall > 0.25 && wall < 0.45) detail *= 1.08;
        const cx = x / SIZE - 0.5;
        const cy = y / SIZE - 0.5;
        const light =
          (1 - 0.9 * (cx * cx + cy * cy)) *
          (1 + 0.16 * Math.max(0, 1 - Math.hypot(cx + 0.2, cy + 0.22) / 0.42));
        const grain = (random() - 0.5) * 18;
        for (let c = 0; c < 3; c++) color[c] = color[c] * detail * light;
        const offset = (y * SIZE + x) * 4;
        map[y * SIZE + x] = owner;
        image.data[offset] = color[0] + grain;
        image.data[offset + 1] = color[1] + grain;
        image.data[offset + 2] = color[2] + grain;
        image.data[offset + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
  }, [people]);

  useEffect(() => {
    const context = glowRef.current?.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, SIZE, SIZE);
    if (!hover) return;
    const image = context.createImageData(SIZE, SIZE);
    owners.current.forEach((owner, i) => {
      if (owner === hover.index) image.data.set([255, 255, 255, 130], i * 4);
    });
    context.putImageData(image, 0, 0);
  }, [hover?.index]);

  const locate = (event: PointerEvent<HTMLDivElement> | MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const left = event.clientX - box.left;
    const top = event.clientY - box.top;
    const x = Math.floor((left / box.width) * SIZE);
    const y = Math.floor((top / box.height) * SIZE);
    const inside = x >= 0 && y >= 0 && x < SIZE && y < SIZE;
    return { index: inside ? (owners.current[y * SIZE + x] ?? -1) : -1, left, top };
  };
  const person = hover ? people[hover.index] : undefined;
  const summary = ORDER.map(
    (status) => `${statusLabels[status]}: ${people.filter((p) => p.status === status).length}`,
  ).join('. ');

  return (
    <figure className="cell-disc">
      <svg className="orbit" viewBox="0 0 600 600" aria-hidden="true">
        <circle cx="300" cy="300" r="290" />
        <g>
          <circle cx="95" cy="95" r="11" />
        </g>
      </svg>
      <div
        className="cells"
        onPointerMove={(event) => {
          if (event.pointerType === 'touch') return;
          const found = locate(event);
          setHover(found.index >= 0 ? found : null);
        }}
        onPointerLeave={() => setHover(null)}
        onClick={(event) => {
          const found = people[locate(event).index];
          if (found) open(found, event.clientX, event.clientY);
        }}
      >
        <canvas ref={canvasRef} width={SIZE} height={SIZE} role="img" aria-label={summary} />
        <canvas ref={glowRef} width={SIZE} height={SIZE} aria-hidden="true" />
        {person && hover && (
          <div className="cell-tip" style={{ left: hover.left, top: hover.top }}>
            <strong>{person.name}</strong>
            <span>{statusLabels[person.status]}</span>
          </div>
        )}
        {people.length === 0 && <p className="cells-empty">Ninguém neste recorte</p>}
      </div>
      {flood &&
        createPortal(
          <div
            key={flood.key}
            className="cell-flood"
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
      <figcaption>Cada célula é uma pessoa. Toque para ver o histórico.</figcaption>
    </figure>
  );
}
