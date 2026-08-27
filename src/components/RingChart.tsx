"use client";

import { createContext, useContext, useId, useMemo } from "react";
import { cx } from "@/lib/util";

/* ============================================================
   RingChart — compositional donut/ring chart + legend
   Self-contained: inline SVG + React context for shared hover state.
   ============================================================ */

export interface RingDatum {
  label: string;
  value: number;
  color: string;
}

interface RingChartContextValue {
  data: RingDatum[];
  total: number;
  hoveredIndex: number | null;
  setHovered: (i: number | null) => void;
}

const RingChartContext = createContext<RingChartContextValue | null>(null);

function useRingChartContext(componentName: string): RingChartContextValue {
  const ctx = useContext(RingChartContext);
  if (!ctx) {
    throw new Error(`${componentName} must be rendered inside <RingChart>`);
  }
  return ctx;
}

/* ---------------- RingChart (SVG container + context provider) ---------------- */
export function RingChart({
  data,
  hoveredIndex,
  onHoverChange,
  size = 200,
  strokeWidth,
  children,
  className,
}: {
  data: RingDatum[];
  hoveredIndex: number | null;
  onHoverChange: (i: number | null) => void;
  size?: number;
  strokeWidth?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data]);

  const ctxValue: RingChartContextValue = {
    data,
    total,
    hoveredIndex,
    setHovered: onHoverChange,
  };

  const viewBox = 100;
  const radius = viewBox / 2 - (strokeWidth ?? 11) / 2 - 2;
  const center = viewBox / 2;

  return (
    <RingChartContext.Provider value={ctxValue}>
      <div
        className={cx("relative inline-block", className)}
        style={{ width: size, height: size }}
      >
        <svg
          viewBox={`0 0 ${viewBox} ${viewBox}`}
          width={size}
          height={size}
          role="img"
          aria-label="Distribution ring chart"
          className="block -rotate-90"
        >
          <RingGeometryContext.Provider value={{ radius, center, strokeWidth: strokeWidth ?? 11 }}>
            {children}
          </RingGeometryContext.Provider>
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          {/* RingCenter (non-svg) reads OverlayModeContext to render itself here; Ring renders null in this pass */}
          <OverlayModeContext.Provider value={true}>{children}</OverlayModeContext.Provider>
        </div>
      </div>
    </RingChartContext.Provider>
  );
}

const OverlayModeContext = createContext<boolean>(false);
const RingGeometryContext = createContext<{ radius: number; center: number; strokeWidth: number } | null>(null);

/* ---------------- Ring (single arc segment) ---------------- */
export function Ring({ index, className }: { index: number; className?: string }) {
  const inOverlay = useContext(OverlayModeContext);
  const geo = useContext(RingGeometryContext);
  const { data, total, hoveredIndex, setHovered } = useRingChartContext("Ring");
  const id = useId();

  if (inOverlay || !geo) return null;

  const datum = data[index];
  if (!datum) return null;

  const circumference = 2 * Math.PI * geo.radius;
  const share = total > 0 ? datum.value / total : 0;

  // compute start offset = sum of previous shares
  let priorShare = 0;
  for (let i = 0; i < index; i++) {
    priorShare += total > 0 ? data[i].value / total : 0;
  }

  const gap = data.length > 1 ? 0.006 : 0; // small visual separation between segments
  const segLen = Math.max(circumference * (share - gap), 0);
  const dashArray = `${segLen} ${circumference - segLen}`;
  const dashOffset = -priorShare * circumference;

  const isHovered = hoveredIndex === index;
  const isDimmed = hoveredIndex !== null && hoveredIndex !== index;

  return (
    <circle
      key={id}
      cx={geo.center}
      cy={geo.center}
      r={geo.radius}
      fill="none"
      stroke={datum.color}
      strokeWidth={isHovered ? geo.strokeWidth * 1.14 : geo.strokeWidth}
      strokeDasharray={dashArray}
      strokeDashoffset={dashOffset}
      strokeLinecap="butt"
      opacity={isDimmed ? 0.35 : 1}
      style={{
        transition:
          "stroke-width 0.4s var(--ease-expo), opacity 0.4s var(--ease-expo)",
        cursor: "pointer",
      }}
      tabIndex={-1}
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      className={className}
    />
  );
}

/* ---------------- RingCenter (label + value in the donut hole) ---------------- */
export function RingCenter({
  defaultLabel,
  className,
}: {
  defaultLabel: string;
  className?: string;
}) {
  const inOverlay = useContext(OverlayModeContext);
  const { data, total, hoveredIndex } = useRingChartContext("RingCenter");

  if (!inOverlay) return null;

  const hovered = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div className={cx("pointer-events-none flex flex-col items-center justify-center text-center", className)}>
      <span className="stamp text-champagne/50">{hovered ? hovered.label : defaultLabel}</span>
      <span className="tnum mt-1 font-display text-3xl text-champagne">
        {hovered ? hovered.value : total}
      </span>
    </div>
  );
}

/* ============================================================
   Legend
   ============================================================ */
interface LegendItemContextValue {
  datum: RingDatum;
  index: number;
  isHovered: boolean;
  isDimmed: boolean;
  total: number;
}
const LegendItemContext = createContext<LegendItemContextValue | null>(null);

function useLegendItemContext(componentName: string): LegendItemContextValue {
  const ctx = useContext(LegendItemContext);
  if (!ctx) {
    throw new Error(`${componentName} must be rendered inside <LegendItemComponent>`);
  }
  return ctx;
}

export function Legend({
  items,
  hoveredIndex,
  onHoverChange,
  children,
  className,
}: {
  items: RingDatum[];
  hoveredIndex: number | null;
  onHoverChange: (i: number | null) => void;
  children: React.ReactNode;
  className?: string;
}) {
  const total = useMemo(() => items.reduce((s, d) => s + d.value, 0), [items]);

  return (
    <ul className={cx("flex flex-col gap-2.5", className)} role="list">
      {items.map((datum, index) => (
        <li
          key={datum.label}
          tabIndex={0}
          role="listitem"
          className={cx(
            "group cursor-pointer rounded-lg px-2 py-1.5 -mx-2 outline-none",
            "transition-colors duration-300",
            "hover:bg-champagne/5 focus-visible:bg-champagne/5",
          )}
          onMouseEnter={() => onHoverChange(index)}
          onMouseLeave={() => onHoverChange(null)}
          onFocus={() => onHoverChange(index)}
          onBlur={() => onHoverChange(null)}
        >
          <LegendItemContext.Provider
            value={{
              datum,
              index,
              isHovered: hoveredIndex === index,
              isDimmed: hoveredIndex !== null && hoveredIndex !== index,
              total,
            }}
          >
            {children}
          </LegendItemContext.Provider>
        </li>
      ))}
    </ul>
  );
}

export function LegendItemComponent({ children, className }: { children: React.ReactNode; className?: string }) {
  const { isDimmed } = useLegendItemContext("LegendItemComponent");
  return (
    <div
      className={cx(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 transition-opacity duration-300",
        isDimmed && "opacity-45",
        className,
      )}
      style={{ transitionTimingFunction: "var(--ease-expo)" }}
    >
      {children}
    </div>
  );
}

export function LegendMarker({ className }: { className?: string }) {
  const { datum, isHovered } = useLegendItemContext("LegendMarker");
  return (
    <span
      aria-hidden
      className={cx("h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300", className)}
      style={{
        background: datum.color,
        transform: isHovered ? "scale(1.35)" : "scale(1)",
        transitionTimingFunction: "var(--ease-expo)",
      }}
    />
  );
}

export function LegendLabel({ className }: { className?: string }) {
  const { datum, isHovered } = useLegendItemContext("LegendLabel");
  return (
    <span
      className={cx(
        "min-w-0 flex-1 truncate text-sm font-medium",
        isHovered ? "text-champagne" : "text-champagne/80",
        className,
      )}
    >
      {datum.label}
    </span>
  );
}

export function LegendValue({ showPercentage = false, className }: { showPercentage?: boolean; className?: string }) {
  const { datum, total } = useLegendItemContext("LegendValue");
  const pct = total > 0 ? Math.round((datum.value / total) * 100) : 0;
  return (
    <span className={cx("tnum shrink-0 text-sm font-semibold text-champagne", className)}>
      {datum.value}
      {showPercentage && <span className="ml-1.5 text-xs font-normal text-champagne/50">{pct}%</span>}
    </span>
  );
}

export function LegendProgress({ className }: { className?: string }) {
  const { datum, total, isHovered } = useLegendItemContext("LegendProgress");
  const pct = total > 0 ? (datum.value / total) * 100 : 0;
  return (
    <div className={cx("mt-1 h-1 w-full overflow-hidden rounded-full bg-champagne/10", className)}>
      <div
        className="h-full rounded-full"
        style={{
          width: `${pct}%`,
          background: datum.color,
          opacity: isHovered ? 1 : 0.75,
          transition: "width 0.6s var(--ease-expo), opacity 0.3s var(--ease-expo)",
        }}
      />
    </div>
  );
}
