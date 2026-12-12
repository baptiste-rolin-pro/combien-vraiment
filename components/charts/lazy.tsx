"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";

function ChartSkeleton({ height }: { height: number }) {
  return <div style={{ height }} className="w-full animate-pulse rounded-lg bg-muted" aria-hidden="true" />;
}

const DonutImpl = dynamic(() => import("./donut-chart"), {
  ssr: false,
  loading: () => <ChartSkeleton height={220} />,
});

const TimeSeriesImpl = dynamic(() => import("./time-series-chart"), {
  ssr: false,
  loading: () => <ChartSkeleton height={260} />,
});

/** Vrai dès que l'élément approche du viewport : la librairie de graphiques n'est chargée qu'à ce moment. */
function useNearViewport<T extends Element>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, visible };
}

/** Graphique circulaire, chargé à la demande quand il devient visible. */
export function LazyDonutChart(props: ComponentProps<typeof DonutImpl>) {
  const { ref, visible } = useNearViewport<HTMLDivElement>();
  const height = props.height ?? 220;
  return (
    <div ref={ref} style={{ minHeight: height }}>
      {visible ? <DonutImpl {...props} /> : <ChartSkeleton height={height} />}
    </div>
  );
}

/** Graphique temporel, chargé à la demande quand il devient visible. */
export function LazyTimeSeriesChart(props: ComponentProps<typeof TimeSeriesImpl>) {
  const { ref, visible } = useNearViewport<HTMLDivElement>();
  const height = props.height ?? 260;
  return (
    <div ref={ref} style={{ minHeight: height }}>
      {visible ? <TimeSeriesImpl {...props} /> : <ChartSkeleton height={height} />}
    </div>
  );
}
