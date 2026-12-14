import { useEffect, useState, type RefObject } from 'react';
import { readChartTheme, type ChartTheme } from '../chartTheme';

const THEME_ATTRIBUTES = ['data-theme', 'class', 'style'];

/**
 * The chart theme for the element behind `ref`, read when it mounts and again whenever the theme attribute, class
 * or style changes on the element or any ancestor, so switching design systems restyles charts without a reload.
 * Null until the element exists.
 */
export const useChartTheme = (ref: RefObject<Element | null>): ChartTheme | null => {
  const [theme, setTheme] = useState<ChartTheme | null>(null);
  useEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;
    const refresh = () => setTheme(readChartTheme(element));
    refresh();
    const observer = new MutationObserver(refresh);
    for (let node: Element | null = element; node !== null; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: THEME_ATTRIBUTES });
    }
    return () => observer.disconnect();
  }, [ref]);
  return theme;
};
