/// <reference path="./vegaEmbed.d.ts" />
import { useEffect, useRef, useState } from 'react';
import { toVegaLiteConfig, useChartTheme } from '../../theme';

/** Where a Vega-Lite drawing is. */
export enum VegaLiteStatus {
  Loading = 'loading',
  Drawn = 'drawn',
  Failed = 'failed',
}

/**
 * Draws a built Vega-Lite specification into the returned ref's element. The library is loaded on
 * demand, so the default bundle does not carry it. The view is finalised and the load abandoned when
 * the specification changes or the part goes away, so no view, listener or timer outlives its chart.
 * A library that cannot load or a specification Vega rejects ends as `Failed`, never as an exception.
 * Fixed options: no actions menu, SVG, no remote loading (the data is inline).
 */
export const useVegaLite = (spec: Record<string, unknown> | null) => {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<VegaLiteStatus>(VegaLiteStatus.Loading);
  // Read from the chart's own element, so the drawing follows the design system around it and redraws when it changes.
  const theme = useChartTheme(host);

  useEffect(() => {
    const element = host.current;
    if (spec === null || element === null || theme === null) return undefined;
    let cancelled = false;
    let finalize: (() => void) | undefined;
    setStatus(VegaLiteStatus.Loading);
    import('vega-embed')
      .then(({ default: embed }) =>
        embed(element, spec, {
          actions: false,
          renderer: 'svg',
          mode: 'vega-lite',
          config: toVegaLiteConfig(theme),
        }),
      )
      .then((result) => {
        if (cancelled) result.finalize();
        else {
          finalize = () => result.finalize();
          setStatus(VegaLiteStatus.Drawn);
        }
      })
      .catch(() => {
        if (!cancelled) setStatus(VegaLiteStatus.Failed);
      });
    return () => {
      cancelled = true;
      finalize?.();
    };
  }, [spec, theme]);

  return { host, status };
};
