import { money } from '@/lib/format';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const SERIES = { in: 'var(--series-1)', out: 'var(--series-2)' };
const H = 220;
const PAD = { top: 12, right: 12, bottom: 28, left: 56 };

function useWidth() {
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        if (!ref.current) return;
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);
    return [ref, width] as const;
}

export function short(n: number): string {
    const abs = Math.abs(n);
    const sign = n < 0 ? '−' : '';
    if (abs >= 1e9) return `${sign}${+(abs / 1e9).toFixed(1)} M`;
    if (abs >= 1e6) return `${sign}${+(abs / 1e6).toFixed(1)} jt`;
    if (abs >= 1e3) return `${sign}${+(abs / 1e3).toFixed(0)} rb`;
    return `${sign}${abs}`;
}

function niceTicks(min: number, max: number, count = 4): number[] {
    if (max === min) max = min + 1;
    const raw = (max - min) / count;
    const pow = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw)!;
    const ticks = [];
    for (let v = Math.floor(min / step) * step; v <= max + step * 0.001; v += step) ticks.push(v);
    if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
    return ticks;
}

interface Tip {
    x: number;
    y: number;
    title: string;
    rows: { color: string; label: string; value: number }[];
}

function Tooltip({ tip, width }: { tip: Tip | null; width: number }) {
    if (!tip) return null;
    const left = Math.min(Math.max(tip.x, 70), width - 70);
    return (
        <div
            className="pointer-events-none absolute z-10 min-w-36 -translate-x-1/2 -translate-y-full animate-fade-in rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg"
            style={{ left, top: tip.y - 8 }}
        >
            <div className="mb-1 text-gray-500">{tip.title}</div>
            {tip.rows.map((r) => (
                <div key={r.label} className="flex items-center gap-2">
                    <span className="h-0.5 w-3 rounded" style={{ background: r.color }} />
                    <span className="font-semibold text-gray-900">{money(r.value)}</span>
                    <span className="text-gray-500">{r.label}</span>
                </div>
            ))}
        </div>
    );
}

function Grid({ ticks, y, width }: { ticks: number[]; y: (v: number) => number; width: number }) {
    return (
        <g>
            {ticks.map((t) => (
                <g key={t}>
                    <line
                        x1={PAD.left}
                        x2={width - PAD.right}
                        y1={y(t)}
                        y2={y(t)}
                        stroke={t === 0 ? '#9ca3af' : '#e5e7eb'}
                        strokeWidth={1}
                    />
                    <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-gray-500 text-[11px]">
                        {short(t)}
                    </text>
                </g>
            ))}
        </g>
    );
}

function LegendItem({ color, label, line }: { color: string; label: string; line?: boolean }) {
    return (
        <span className="flex items-center gap-1.5 text-xs text-gray-600">
            <span className={line ? 'h-0.5 w-3 rounded' : 'size-2.5 rounded-sm'} style={{ background: color }} />
            {label}
        </span>
    );
}

function DataTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
    return (
        <details className="mt-3 text-xs text-gray-600">
            <summary className="cursor-pointer text-gray-500 hover:text-gray-700">Lihat sebagai tabel</summary>
            <table className="mt-2 w-full animate-fade-in">
                <thead>
                    <tr>
                        {head.map((h, i) => (
                            <th key={h} className={`py-1 font-medium ${i ? 'text-right' : 'text-left'}`}>
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r, i) => (
                        <tr key={i} className="border-t border-gray-100">
                            {r.map((c, j) => (
                                <td key={j} className={`py-1 ${j ? 'text-right' : ''}`}>
                                    {c}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </details>
    );
}

const monthName = (m: string) => {
    const [y, mo] = m.split('-').map(Number);
    return new Date(y, mo - 1, 1).toLocaleDateString('id-ID', { month: 'short' });
};
const monthLong = (m: string) => {
    const [y, mo] = m.split('-').map(Number);
    return new Date(y, mo - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};
const dayName = (d: string) => {
    const [y, m, day] = d.split('-').map(Number);
    return new Date(y, m - 1, day).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
};

export function CashFlowChart({ data }: { data: { month: string; in: number; out: number }[] }) {
    const [ref, width] = useWidth();
    const [tip, setTip] = useState<Tip | null>(null);
    const [hover, setHover] = useState<string | null>(null);

    const ticks = niceTicks(0, Math.max(0, ...data.flatMap((d) => [d.in, d.out])));
    const top = ticks[ticks.length - 1];
    const y = (v: number) => PAD.top + (H - PAD.top - PAD.bottom) * (1 - v / top);
    const band = (width - PAD.left - PAD.right) / data.length;
    const barW = Math.max(4, Math.min(28, (band - 16) / 2));

    return (
        <div>
            <div className="mb-2 flex gap-4">
                <LegendItem color={SERIES.in} label="Masuk" />
                <LegendItem color={SERIES.out} label="Keluar" />
            </div>
            <div ref={ref} className="relative" onPointerLeave={() => (setTip(null), setHover(null))}>
                {width > 0 && (
                    <svg width={width} height={H} role="img" aria-label="Arus kas 6 bulan terakhir">
                        <Grid ticks={ticks} y={y} width={width} />
                        {data.map((d, i) => {
                            const cx = PAD.left + band * i + band / 2;
                            const bars = [
                                { key: 'in', label: 'Masuk', value: d.in, x: cx - barW - 1, color: SERIES.in },
                                { key: 'out', label: 'Keluar', value: d.out, x: cx + 1, color: SERIES.out },
                            ];
                            return (
                                <g key={d.month}>
                                    {bars.map((b, k) => {
                                        const h = y(0) - y(b.value);
                                        const id = `${d.month}-${b.key}`;
                                        return (
                                            <path
                                                key={b.key}
                                                d={roundedTop(b.x, y(b.value), barW, h, Math.min(4, h))}
                                                fill={b.color}
                                                opacity={hover && hover !== id ? 0.45 : 1}
                                                className="origin-bottom animate-[grow-y_0.7s_cubic-bezier(0.16,1,0.3,1)_both] transition-opacity duration-200"
                                                style={{
                                                    animationDelay: `${i * 60 + k * 30}ms`,
                                                    transformBox: 'fill-box',
                                                }}
                                            />
                                        );
                                    })}
                                    {bars.map((b) => {
                                        const id = `${d.month}-${b.key}`;
                                        const show = () => {
                                            setHover(id);
                                            setTip({
                                                x: b.x + barW / 2,
                                                y: Math.min(y(b.value), y(0) - 20),
                                                title: monthLong(d.month),
                                                rows: [{ color: b.color, label: b.label, value: b.value }],
                                            });
                                        };
                                        return (
                                            <rect
                                                key={`hit-${b.key}`}
                                                x={b.x - 2}
                                                y={PAD.top}
                                                width={barW + 3}
                                                height={y(0) - PAD.top}
                                                fill="transparent"
                                                tabIndex={0}
                                                aria-label={`${monthLong(d.month)} ${b.label} ${money(b.value)}`}
                                                onPointerMove={show}
                                                onFocus={show}
                                                onBlur={() => (setTip(null), setHover(null))}
                                                className="outline-none"
                                            />
                                        );
                                    })}
                                    <text x={cx} y={H - 8} textAnchor="middle" className="fill-gray-500 text-[11px]">
                                        {monthName(d.month)}
                                    </text>
                                </g>
                            );
                        })}
                    </svg>
                )}
                <Tooltip tip={tip} width={width} />
            </div>
            <DataTable
                head={['Bulan', 'Masuk', 'Keluar', 'Selisih']}
                rows={data.map((d) => [monthLong(d.month), money(d.in), money(d.out), money(d.in - d.out)])}
            />
        </div>
    );
}

function roundedTop(x: number, y: number, w: number, h: number, r: number): string {
    if (h <= 0) return '';
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

export function BalanceTrendChart({ data }: { data: { date: string; balance: number }[] }) {
    const [ref, width] = useWidth();
    const [index, setIndex] = useState<number | null>(null);

    const values = data.map((d) => d.balance);
    const ticks = niceTicks(Math.min(0, ...values), Math.max(...values));
    const lo = ticks[0];
    const hi = ticks[ticks.length - 1];
    const y = (v: number) => PAD.top + (H - PAD.top - PAD.bottom) * (1 - (v - lo) / (hi - lo));
    const x = (i: number) => PAD.left + ((width - PAD.left - PAD.right) * i) / Math.max(1, data.length - 1);

    const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.balance)}`).join('');
    const area = `${line}L${x(data.length - 1)},${y(Math.max(lo, 0))}L${x(0)},${y(Math.max(lo, 0))}Z`;
    const active = index === null ? null : data[index];

    const pick = (clientX: number, el: Element) => {
        const left = el.getBoundingClientRect().left;
        const i = Math.round(((clientX - left - PAD.left) / (width - PAD.left - PAD.right)) * (data.length - 1));
        setIndex(Math.max(0, Math.min(data.length - 1, i)));
    };

    return (
        <div>
            <div ref={ref} className="relative">
                {width > 0 && (
                    <svg
                        width={width}
                        height={H}
                        role="img"
                        aria-label="Total saldo 30 hari terakhir"
                        tabIndex={0}
                        className="outline-none"
                        onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
                        onPointerLeave={() => setIndex(null)}
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, (i ?? data.length) - 1));
                            if (e.key === 'ArrowRight') setIndex((i) => Math.min(data.length - 1, (i ?? -1) + 1));
                        }}
                        onBlur={() => setIndex(null)}
                    >
                        <defs>
                            <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.18} />
                                <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Grid ticks={ticks} y={y} width={width} />
                        <path d={area} fill="url(#trend-fill)" className="animate-fade-in" />
                        <path
                            d={line}
                            fill="none"
                            stroke="var(--series-1)"
                            strokeWidth={2}
                            strokeLinejoin="round"
                            pathLength={1}
                            className="animate-[draw_1.2s_cubic-bezier(0.16,1,0.3,1)_both]"
                            style={{ strokeDasharray: 1 }}
                        />
                        {[0, Math.floor((data.length - 1) / 2), data.length - 1].map((i) => (
                            <text
                                key={i}
                                x={x(i)}
                                y={H - 8}
                                textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
                                className="fill-gray-500 text-[11px]"
                            >
                                {dayName(data[i].date)}
                            </text>
                        ))}
                        <circle
                            cx={x(data.length - 1)}
                            cy={y(values[values.length - 1])}
                            r={4}
                            fill="var(--series-1)"
                            stroke="white"
                            strokeWidth={2}
                        />
                        {active && index !== null && (
                            <g className="pointer-events-none">
                                <line
                                    x1={x(index)}
                                    x2={x(index)}
                                    y1={PAD.top}
                                    y2={y(lo)}
                                    stroke="#9ca3af"
                                    strokeDasharray="3 3"
                                />
                                <circle
                                    cx={x(index)}
                                    cy={y(active.balance)}
                                    r={5}
                                    fill="var(--series-1)"
                                    stroke="white"
                                    strokeWidth={2}
                                />
                            </g>
                        )}
                    </svg>
                )}
                <Tooltip
                    width={width}
                    tip={
                        active && index !== null
                            ? {
                                  x: x(index),
                                  y: y(active.balance),
                                  title: dayName(active.date),
                                  rows: [{ color: 'var(--series-1)', label: 'Total saldo', value: active.balance }],
                              }
                            : null
                    }
                />
            </div>
            <DataTable head={['Tanggal', 'Total saldo']} rows={data.map((d) => [dayName(d.date), money(d.balance)])} />
        </div>
    );
}
