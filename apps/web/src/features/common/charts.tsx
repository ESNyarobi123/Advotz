"use client";

import { Card } from "@heroui/react";
import { lazy, Suspense, type ComponentProps, type ReactNode } from "react";

export { CHART_COLORS, formatCompactTzs, type DualTrendPoint, type MixSlice, type TrendPoint } from "./chart-values";

const Trend = lazy(() => import("./chart-visualizations").then((module) => ({ default: module.TrendChart })));
const DualArea = lazy(() => import("./chart-visualizations").then((module) => ({ default: module.DualAreaChart })));
const Donut = lazy(() => import("./chart-visualizations").then((module) => ({ default: module.MixDonut })));

function ChartLoading({ height }: { height: number }) {
  return <div aria-busy="true" className="rounded-lg bg-advo-page motion-safe:animate-pulse" style={{ height }} />;
}

export function TrendChart(props: ComponentProps<typeof Trend>) {
  return <Suspense fallback={<ChartLoading height={props.height ?? 240} />}><Trend {...props} /></Suspense>;
}

export function DualAreaChart(props: ComponentProps<typeof DualArea>) {
  return <Suspense fallback={<ChartLoading height={props.height ?? 260} />}><DualArea {...props} /></Suspense>;
}

export function MixDonut(props: ComponentProps<typeof Donut>) {
  return <Suspense fallback={<ChartLoading height={props.height ?? 200} />}><Donut {...props} /></Suspense>;
}

/**
 * Card wrapper for a chart: consistent title, description and header action
 * across every dashboard visual.
 */
export function ChartCard({
  title,
  description,
  action,
  legend,
  className = "",
  children,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  legend?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={`flex flex-col gap-4 p-5 shadow-advo-card ring-1 ring-advo-border/70 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-advo-text">{title}</h2>
          {description ? <p className="mt-0.5 text-xs text-advo-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
      {legend ? <div>{legend}</div> : null}
    </Card>
  );
}
