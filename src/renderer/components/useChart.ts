import type { EChartsCoreOption, EChartsType } from 'echarts/core';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { withFocus, type ChartEvent, type LinkedBinding } from './linkedHighlight';
import type { MorphBinding } from './packedBubbleMorph';
import { loadECharts } from './echartsLoader';
import { whenVisible } from './whenVisible';
import { applyChartOptions, toEChartsTheme, useChartTheme, type ChartTheme } from '../../theme';

/**
 * Draws a catalogue chart into the returned ref's element with ECharts (SVG renderer). `part` is
 * the catalogue component and `buildOption` the one fixed template that turns it into an option,
 * so a surface can never carry its own chart options or code. `onClick` receives the name of the
 * clicked mark (its category label); the part decides whether that name does anything. `linked`
 * joins the chart to its story step: hover and click report the mark's entity, and the chart dims
 * every mark but the highlighted entity's (no animation). Without it nothing changes. `morph` draws
 * the chart first as the previous step ended and then as it should be, so the marks move between
 * the two (a story's chart that changes layout from one step to the next).
 */
/** The catalogue component name of a chart part, which selects the chart's own style options. */
const kindOf = (part: unknown): string | undefined => {
  const type =
    typeof part === 'object' && part !== null ? (part as { type?: unknown }).type : undefined;
  return typeof type === 'string' ? type : undefined;
};

export const useChart = <Part>(
  part: Part,
  buildOption: (part: Part, theme: ChartTheme) => EChartsCoreOption,
  onClick?: (name: string) => void,
  linked?: LinkedBinding,
  morph?: MorphBinding,
) => {
  const host = useRef<HTMLDivElement>(null);
  // Read from the chart's own element, so it follows the design system around it and redraws when that changes.
  const theme = useChartTheme(host, kindOf(part));
  // A theme's size and background for this chart are set on the drawing element before ECharts measures it.
  const geometry = theme?.options;
  useLayoutEffect(() => {
    const element = host.current;
    if (!element) return undefined;
    const set = (property: string, value: string | undefined) => {
      if (value) element.style.setProperty(property, value);
      else element.style.removeProperty(property);
    };
    set('height', geometry?.height);
    set('max-width', geometry?.maxWidth);
    set('background', geometry?.background);
    return undefined;
  }, [geometry?.height, geometry?.maxWidth, geometry?.background]);
  const instance = useRef<EChartsType | null>(null);
  const binding = useRef(linked);
  useEffect(() => {
    binding.current = linked;
  });
  const isLinked = linked !== undefined;
  useEffect(() => {
    const element = host.current;
    if (!element || theme === null) return undefined;
    let cancelled = false;
    let teardown: (() => void) | undefined;
    // ECharts loads on first use; a cleanup that runs before it arrives simply never mounts the chart.
    loadECharts()
      .then(({ init }) => {
        if (cancelled) return;
        const chart: EChartsType = init(element, toEChartsTheme(theme), { renderer: 'svg' });
        let frame: number | null = null;
        // The chart is drawn the first time it is on screen, so its entrance (bars growing, a donut
        // sweeping round) is seen and not spent below the fold.
        const draw = () => {
          instance.current = chart;
          const option = applyChartOptions(
            buildOption(part, theme),
            theme.options,
            theme.fontScale,
          );
          const start = morph?.from(theme);
          chart.setOption(
            binding.current ? withFocus(option, binding.current.focus) : (start ?? option),
          );
          // The layout is recorded once the chart has settled on it, never in the cleanup: a remount that
          // cleans up before the frame fires must not make the next chart think it starts from here.
          frame = start
            ? window.requestAnimationFrame(() => {
                chart.setOption(option);
                morph?.remember();
              })
            : null;
          if (!start) morph?.remember();
          applyHighlight(chart, binding.current);
        };
        const stopWaiting = whenVisible(element, draw);
        if (onClick) chart.on('click', (event) => onClick(String(event.name)));
        if (isLinked) {
          const entityOf = (event: ChartEvent) => binding.current?.entityOf(event);
          chart.on('mouseover', (event: ChartEvent) => {
            const entity = entityOf(event);
            if (entity !== undefined) binding.current?.hover(entity);
          });
          chart.on('mouseout', () => binding.current?.hover(null));
          chart.on('click', (event: ChartEvent) => {
            const entity = entityOf(event);
            if (entity !== undefined) binding.current?.toggle(entity);
          });
        }
        const observer = new ResizeObserver(() => chart.resize());
        observer.observe(element);
        teardown = () => {
          stopWaiting();
          if (frame !== null) window.cancelAnimationFrame(frame);
          observer.disconnect();
          chart.dispose();
          instance.current = null;
        };
      })
      // A failed load leaves the canvas empty; every part also prints its data as text beside the canvas.
      .catch(() => undefined);
    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [part, buildOption, onClick, isLinked, morph, theme]);
  const active = linked?.active ?? null;
  useEffect(() => {
    if (instance.current) applyHighlight(instance.current, binding.current);
  }, [active]);
  return host;
};

/** Dims every mark but the active entity's; a chart with no mark of that name shows no change. */
const applyHighlight = (chart: EChartsType, linked: LinkedBinding | undefined) => {
  if (!linked) return;
  chart.dispatchAction({ type: 'downplay' });
  if (linked.active === null) return;
  for (const action of linked.actions(linked.active))
    chart.dispatchAction({ type: 'highlight', ...action });
};
