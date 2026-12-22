import { useLayoutEffect, useRef, useState } from 'react';
import type { ExamEvent } from '../../types';
import { cutoffDate } from './selectors';

const SERIES = [
  { field: 'total', label: 'Exames realizados', short: 'Realizados', color: '#1e9a82' },
  {
    field: 'completed',
    label: 'Acompanhamentos concluídos',
    short: 'Concluídos',
    color: '#2a5f9e',
  },
] as const;
const HEIGHT = 280;
const TOP = 20;
const BASE = 236;
const LEFT = 40;

export default function EvolutionChart({ events, days }: { events: ExamEvent[]; days: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(900);
  const [active, setActive] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!wrapRef.current) return;
    setWidth(Math.max(260, wrapRef.current.clientWidth));
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(260, entry.contentRect.width)),
    );
    observer.observe(wrapRef.current);
    return () => observer.disconnect();
  }, []);

  const monthly = days > 30;
  const monthKeys = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
  const keys = monthly
    ? monthKeys.filter((key) => `${key}-31` >= cutoffDate(days))
    : Array.from({ length: days }, (_, i) => {
        const d = new Date(`${cutoffDate(days)}T12:00:00Z`);
        d.setUTCDate(d.getUTCDate() + i);
        return d.toISOString().slice(0, 10);
      });
  const buckets = keys.map((key) => ({
    label: new Intl.DateTimeFormat(
      'pt-BR',
      monthly ? { month: 'short' } : { day: 'numeric', month: 'short' },
    )
      .format(new Date(`${monthly ? `${key}-01` : key}T12:00:00Z`))
      .replace('.', ''),
    total: events.filter((e) => e.date.startsWith(key)).length,
    completed: events.filter((e) => e.date.startsWith(key) && e.completedFollowup).length,
  }));
  const last = buckets.length - 1;
  const right = width - 98;
  const peak = Math.max(...buckets.map((b) => b.total), 1);
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200].find((n) => n * 4 >= peak) ?? 500;
  const max = step * 4;
  const x = (i: number) => LEFT + 8 + i * ((right - LEFT - 8) / Math.max(1, last));
  const y = (n: number) => BASE - (n / max) * (BASE - TOP);
  const path = (field: 'total' | 'completed') =>
    buckets.map((b, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(b[field])}`).join(' ');
  const every = Math.ceil(
    buckets.length / Math.max(2, Math.floor((right - LEFT) / (monthly ? 48 : 74))),
  );
  const current = active === null ? null : buckets[active];
  const endCompleted = Math.min(
    BASE - 4,
    Math.max(y(buckets[last].completed), y(buckets[last].total) + 20),
  );
  const endTotal = Math.min(y(buckets[last].total), endCompleted - 20);
  const completed = events.filter((e) => e.completedFollowup).length;

  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        {SERIES.map((series) => (
          <span key={series.field}>
            <i style={{ background: series.color }} />
            {series.label}
          </span>
        ))}
      </div>
      <div className="chart-area" ref={wrapRef}>
        <svg
          width={width}
          height={HEIGHT}
          tabIndex={0}
          role="img"
          aria-label={`Exames realizados: ${events.length}. Acompanhamentos concluídos: ${completed}. Use as setas para percorrer o período.`}
          onPointerMove={(event) => {
            const position = event.clientX - event.currentTarget.getBoundingClientRect().left;
            const ratio = (position - LEFT - 8) / (right - LEFT - 8);
            setActive(Math.min(last, Math.max(0, Math.round(ratio * last))));
          }}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={(event) => {
            const move = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
            if (!move) return;
            event.preventDefault();
            setActive((now) => Math.min(last, Math.max(0, now === null ? last : now + move)));
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <line x1={LEFT} x2={right} y1={y(i * step)} y2={y(i * step)} stroke="#dcdacd" />
              <text x={LEFT - 10} y={y(i * step) + 5} textAnchor="end">
                {i * step}
              </text>
            </g>
          ))}
          {buckets.map((b, i) =>
            i % every === 0 && (i === last || last - i >= every * 0.6) ? (
              <text key={i} x={x(i)} y={BASE + 28} textAnchor="middle">
                {b.label}
              </text>
            ) : null,
          )}
          {active !== null && (
            <line x1={x(active)} x2={x(active)} y1={TOP} y2={BASE} stroke="#0d1f1c" />
          )}
          {SERIES.map((series) => (
            <g key={series.field}>
              <path
                d={path(series.field)}
                fill="none"
                stroke={series.color}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {buckets.map((b, i) =>
                i === last || i === active ? (
                  <circle
                    key={i}
                    cx={x(i)}
                    cy={y(b[series.field])}
                    r="5"
                    fill={series.color}
                    stroke="#f6f4ed"
                    strokeWidth="2"
                  />
                ) : null,
              )}
            </g>
          ))}
          <text x={right + 14} y={endTotal + 5} className="end-label">
            {SERIES[0].short}
          </text>
          <text x={right + 14} y={endCompleted + 5} className="end-label">
            {SERIES[1].short}
          </text>
        </svg>
        {current && active !== null && (
          <div
            className="chart-tip"
            style={{ left: Math.min(width - 190, Math.max(0, x(active) + 14)) }}
          >
            <span>{current.label}</span>
            {SERIES.map((series) => (
              <p key={series.field}>
                <i style={{ background: series.color }} />
                <strong>{current[series.field]}</strong> {series.short.toLowerCase()}
              </p>
            ))}
          </div>
        )}
      </div>
      <details className="chart-table">
        <summary>Ver os números em tabela</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Período</th>
                <th>Exames realizados</th>
                <th>Acompanhamentos concluídos</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((b, i) => (
                <tr key={i}>
                  <td>{b.label}</td>
                  <td>{b.total}</td>
                  <td>{b.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
