import { useEffect, useState, type RefObject } from 'react';
import { readChartTheme, type ChartTheme } from '../chartTheme';

const THEME_ATTRIBUTES = ['data-theme', 'class', 'style'];
// The element itself is written to by the chart library (inline size), which says nothing about the theme.
const OWN_THEME_ATTRIBUTES = ['data-theme', 'class'];

const sameTheme = (a: ChartTheme, b: ChartTheme): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

/**
 * The chart theme for the element behind `ref`, read when it mounts and again whenever the theme attribute, class
 * or style changes on an ancestor (or the theme attribute or class on the element), so switching design systems
 * restyles charts without a reload. The returned object only changes when a token value does, so a chart is not
 * rebuilt by unrelated attribute changes. `kind` (the chart's catalogue component name) selects that chart's own
 * style options. Null until the element exists.
 */
export const useChartTheme = (ref: RefObject<Element | null>, kind?: string): ChartTheme | null => {
  const [theme, setTheme] = useState<ChartTheme | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;
    const refresh = () => {
      const next = readChartTheme(element, kind);
      setTheme((current) => (current !== null && sameTheme(current, next) ? current : next));
    };
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(element, { attributes: true, attributeFilter: OWN_THEME_ATTRIBUTES });
    for (let node = element.parentElement; node !== null; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: THEME_ATTRIBUTES });
    }
    return () => observer.disconnect();
  }, [ref, kind]);
  return theme;
};
