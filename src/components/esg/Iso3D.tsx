import { useEffect, useId, useRef, useState } from "react";
import { formatTrendValue, type MetricTrend } from "@/lib/esg-metric-trends";

/** Reveal once when scrolled into view; reduced-motion or no observer shows immediately. */
function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { setShown(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, shown };
}

const PALETTE = [
  { front: "var(--brand-green)", side: "color-mix(in oklab, var(--brand-green) 70%, black)", top: "color-mix(in oklab, var(--brand-green) 65%, white)" },
  { front: "var(--brand-orange)", side: "color-mix(in oklab, var(--brand-orange) 70%, black)", top: "color-mix(in oklab, var(--brand-orange) 62%, white)" },
];

const label = (trend: MetricTrend, p: MetricTrend["years"][number]) => p.value === null ? p.note ?? "Not available" : p.approximate ? `${p.value}+` : formatTrendValue(trend, p.value);

/** Isometric extruded columns: FY order maps to green then orange; values, units and gaps stay as stored. */
export function IsoBars({ trend, max }: { trend: MetricTrend; max: number }) {
  const { ref, shown } = useReveal<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const uid = useId().replace(/:/g, "");
  const n = trend.years.length || 1;
  const VW = 240, base = 168, plot = 118, d = 14, slot = (VW - 20) / n, W = Math.min(56, slot - d - 18);
  return (
    <div ref={ref} data-testid="metric-trend-3d" className="relative">
      <svg viewBox={`0 0 ${VW} 186`} className="h-auto w-full overflow-visible" role="img" aria-label={`${trend.label} by financial year: ${trend.years.map((p) => `${p.year} ${label(trend, p)}`).join("; ")}`}>
        <defs>
          {PALETTE.map((c, i) => <linearGradient key={i} id={`${uid}f${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c.top} /><stop offset="0.35" stopColor={c.front} /><stop offset="1" stopColor={c.side} /></linearGradient>)}
          <radialGradient id={`${uid}sh`}><stop offset="0" stopColor="var(--foreground)" stopOpacity="0.18" /><stop offset="1" stopColor="var(--foreground)" stopOpacity="0" /></radialGradient>
        </defs>
        {/* floor plane */}
        <path d={`M8 ${base} L${VW - 8 - d} ${base} L${VW - 8} ${base - d / 2} L${8 + d} ${base - d / 2} Z`} fill="var(--muted)" opacity="0.7" />
        <path d={`M8 ${base} L${VW - 8 - d} ${base}`} stroke="var(--border)" />
        {trend.years.map((p, i) => {
          const x = 10 + slot * i + (slot - W - d) / 2;
          const c = PALETTE[i % PALETTE.length]!;
          const tip = active === i;
          if (p.value === null) {
            const h = 44, top = base - h;
            return <g key={p.year} style={{ opacity: shown ? 1 : 0, transition: "opacity .6s" }}>
              <path d={`M${x} ${top} h${W} v${h} h-${W} Z M${x} ${top} l${d} -${d / 2} h${W} l-${d} ${d / 2} M${x + W} ${top} l${d} -${d / 2} v${h} l-${d} ${d / 2}`} fill="none" stroke="var(--muted-foreground)" strokeOpacity="0.5" strokeDasharray="3 3" />
              <text x={x + (W + d) / 2} y={top - 14} textAnchor="middle" className="fill-muted-foreground text-[9px] font-semibold uppercase">{label(trend, p)}</text>
            </g>;
          }
          const h = Math.max((p.value / max) * plot, p.value === 0 ? 1.5 : 5), top = base - h;
          return <g key={p.year} tabIndex={0} role="button" aria-label={`${p.year}: ${label(trend, p)}${p.note ? `. ${p.note}` : ""}`}
            onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(tip ? null : i)}
            className="cursor-pointer outline-hidden">
            <ellipse cx={x + W / 2 + d} cy={base - d / 4} rx={W * 0.9} ry={6} fill={`url(#${uid}sh)`} />
            <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scaleY(${shown ? 1 : 0}) translateY(${tip ? -3 : 0}px)`, transition: `transform .9s cubic-bezier(.2,.8,.2,1) ${i * 0.15}s` }}>
              <rect x={x} y={top} width={W} height={h} fill={`url(#${uid}f${i % PALETTE.length})`} />
              <path d={`M${x + W} ${top} l${d} -${d / 2} v${h} l-${d} ${d / 2} Z`} fill={c.side} />
              <path d={`M${x} ${top} l${d} -${d / 2} h${W} l-${d} ${d / 2} Z`} fill={c.top} />
              <path d={`M${x} ${top} h${W} l${d} -${d / 2}`} fill="none" stroke="white" strokeOpacity="0.45" strokeWidth="0.8" />
            </g>
            <text x={x + (W + d) / 2} y={top - d / 2 - 8} textAnchor="middle" style={{ opacity: shown ? 1 : 0, transition: `opacity .5s ${0.6 + i * 0.15}s` }} className="fill-foreground font-display text-[12px] font-bold tabular-nums">{label(trend, p)}</text>
          </g>;
        })}
      </svg>
      {active !== null && trend.years[active] && (
        <div role="status" className="pointer-events-none absolute inset-x-2 top-0 z-10 rounded-sm border border-border bg-background/95 px-3 py-2 text-xs shadow-lg backdrop-blur-sm">
          <p className="font-semibold text-foreground">{trend.years[active].year} · {label(trend, trend.years[active])}</p>
          {trend.years[active].note && <p className="mt-0.5 text-muted-foreground">{trend.years[active].note}</p>}
        </div>
      )}
      <div className="mt-1 flex justify-center gap-4">
        {trend.years.map((p, i) => <span key={p.year} className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><span className="size-2.5 rounded-[2px]" style={{ background: PALETTE[i % PALETTE.length]!.front }} />{p.year}</span>)}
      </div>
    </div>
  );
}

/** Dimensional completion ring for compliance; shows the stored latest value and note only. */
export function ComplianceRing({ trend }: { trend: MetricTrend }) {
  const { ref, shown } = useReveal<HTMLDivElement>();
  const uid = useId().replace(/:/g, "");
  const latest = trend.years.at(-1);
  const v = latest?.value ?? null;
  const full = v === 100 && !latest?.approximate;
  const pct = v === null ? 0 : Math.max(0, Math.min(100, v));
  const r = 54, C = 2 * Math.PI * r;
  const color = full ? "var(--brand-green)" : "var(--brand-orange)";
  return (
    <div ref={ref} data-testid="compliance-ring" className="mt-5 flex min-h-72 flex-col items-center justify-center border-t border-border pt-5">
      <div className="relative w-44">
        <svg viewBox="0 0 140 150" className="h-auto w-full" role="img" aria-label={`${trend.label}: ${v === null ? "Not disclosed" : formatTrendValue(trend, v)} in ${latest?.year ?? ""}`}>
          <defs>
            <linearGradient id={`${uid}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={`color-mix(in oklab, ${color} 60%, white)`} /><stop offset="1" stopColor={`color-mix(in oklab, ${color} 75%, black)`} /></linearGradient>
            <radialGradient id={`${uid}s`}><stop offset="0" stopColor="var(--foreground)" stopOpacity="0.2" /><stop offset="1" stopColor="var(--foreground)" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse cx="70" cy="138" rx="50" ry="7" fill={`url(#${uid}s)`} />
          <circle cx="70" cy="74" r={r} fill="none" stroke={`color-mix(in oklab, ${color} 55%, black)`} strokeOpacity="0.35" strokeWidth="14" transform="translate(0 5)" />
          <circle cx="70" cy="70" r={r} fill="none" stroke="var(--muted)" strokeWidth="14" />
          <circle cx="70" cy="70" r={r} fill="none" stroke={`url(#${uid}g)`} strokeWidth="14" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={shown ? C * (1 - pct / 100) : C} transform="rotate(-90 70 70)" style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)" }} />
          <circle cx="70" cy="70" r={r - 7} fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="1" />
          <circle cx="70" cy="70" r={r - 13} className="fill-background" />
        </svg>
        <div className="absolute inset-x-0 top-0 flex h-[93%] flex-col items-center justify-center">
          <p className="font-display text-3xl font-bold tabular-nums" style={{ color }}>{v === null ? "—" : formatTrendValue(trend, v)}</p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{full ? "Fully compliant" : v === null ? "Not disclosed" : "Compliance"}</p>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{latest?.year}</p>
      {latest?.note && <p className="mt-3 w-full rounded-sm bg-brand-green/10 px-3 py-3 text-center text-sm leading-relaxed text-foreground">{latest.note}</p>}
    </div>
  );
}

/** Grouped isometric columns: each year split into its stored segments (e.g. Men / Women); segment order maps to green then orange. */
export function IsoSegmentBars({ trend }: { trend: MetricTrend }) {
  const { ref, shown } = useReveal<HTMLDivElement>();
  const [active, setActive] = useState<string | null>(null);
  const uid = useId().replace(/:/g, "");
  const names = [...new Set(trend.years.flatMap((p) => p.segments?.map((s) => s.label) ?? []))];
  const max = Math.max(...trend.years.flatMap((p) => p.segments?.map((s) => s.value) ?? []), 1);
  const n = trend.years.length || 1, m = names.length || 1;
  const VW = 240, base = 168, plot = 112, d = 10, slot = (VW - 20) / n, gap = 6;
  const W = Math.min(34, (slot - 16 - d - gap * (m - 1)) / m);
  const groupW = W * m + gap * (m - 1) + d;
  const tip = active ? (() => { const [yi, si] = active.split(":").map(Number); const p = trend.years[yi!]; const nm = names[si!]; const v = p?.segments?.find((s) => s.label === nm)?.value; return p && nm && v !== undefined ? `${p.year} · ${nm}: ${v.toLocaleString("en-IN")}` : null; })() : null;
  return (
    <div ref={ref} data-testid="metric-trend-3d-segments" className="relative">
      <svg viewBox={`0 0 ${VW} 200`} className="h-auto w-full overflow-visible" role="img" aria-label={`${trend.label} by financial year: ${trend.years.map((p) => `${p.year} ${p.segments?.map((s) => `${s.label} ${s.value}`).join(", ")}`).join("; ")}`}>
        <defs>
          {PALETTE.map((c, i) => <linearGradient key={i} id={`${uid}f${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c.top} /><stop offset="0.35" stopColor={c.front} /><stop offset="1" stopColor={c.side} /></linearGradient>)}
          <radialGradient id={`${uid}sh`}><stop offset="0" stopColor="var(--foreground)" stopOpacity="0.18" /><stop offset="1" stopColor="var(--foreground)" stopOpacity="0" /></radialGradient>
        </defs>
        <path d={`M8 ${base} L${VW - 8 - d} ${base} L${VW - 8} ${base - d / 2} L${8 + d} ${base - d / 2} Z`} fill="var(--muted)" opacity="0.7" />
        <path d={`M8 ${base} L${VW - 8 - d} ${base}`} stroke="var(--border)" />
        {trend.years.map((p, yi) => {
          const gx = 10 + slot * yi + (slot - groupW) / 2;
          return <g key={p.year}>
            {names.map((nm, si) => {
              const v = p.segments?.find((s) => s.label === nm)?.value ?? 0;
              const c = PALETTE[si % PALETTE.length]!;
              const key = `${yi}:${si}`, on = active === key;
              const x = gx + si * (W + gap);
              const h = Math.max((v / max) * plot, v === 0 ? 1.5 : 5), top = base - h;
              const delay = (yi * m + si) * 0.12;
              return <g key={nm} tabIndex={0} role="button" aria-label={`${p.year} ${nm}: ${v.toLocaleString("en-IN")}`}
                onMouseEnter={() => setActive(key)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(key)} onBlur={() => setActive(null)} onClick={() => setActive(on ? null : key)}
                className="cursor-pointer outline-hidden">
                <ellipse cx={x + W / 2 + d} cy={base - d / 4} rx={W * 0.9} ry={5} fill={`url(#${uid}sh)`} />
                <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%", transform: `scaleY(${shown ? 1 : 0}) translateY(${on ? -3 : 0}px)`, transition: `transform .9s cubic-bezier(.2,.8,.2,1) ${delay}s` }}>
                  <rect x={x} y={top} width={W} height={h} fill={`url(#${uid}f${si % PALETTE.length})`} />
                  <path d={`M${x + W} ${top} l${d} -${d / 2} v${h} l-${d} ${d / 2} Z`} fill={c.side} />
                  <path d={`M${x} ${top} l${d} -${d / 2} h${W} l-${d} ${d / 2} Z`} fill={c.top} />
                </g>
                <text x={x + (W + d) / 2} y={top - d / 2 - 6} textAnchor="middle" style={{ opacity: shown ? 1 : 0, transition: `opacity .5s ${0.6 + delay}s` }} className="fill-foreground font-display text-[11px] font-bold tabular-nums">{v.toLocaleString("en-IN")}</text>
              </g>;
            })}
            <text x={gx + groupW / 2} y={base + 18} textAnchor="middle" className="fill-muted-foreground text-[10px] font-medium">{p.year}</text>
          </g>;
        })}
      </svg>
      {tip && <div role="status" className="pointer-events-none absolute inset-x-2 top-0 z-10 rounded-sm border border-border bg-background/95 px-3 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur-sm">{tip}</div>}
      <div className="mt-1 flex justify-center gap-4">
        {names.map((nm, i) => <span key={nm} className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><span className="size-2.5 rounded-[2px]" style={{ background: PALETTE[i % PALETTE.length]!.front }} />{nm}</span>)}
      </div>
    </div>
  );
}
