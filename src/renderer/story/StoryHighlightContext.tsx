import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { LinkedBinding, LinkedConfig } from '../components/linkedHighlight';

/** The highlight shared by every chart inside one story step. */
export interface StoryHighlight {
  /** The entity shown highlighted: the clicked one, else the hovered one. */
  highlighted: string | null;
  /** The sticky (clicked) entity only; hover alone never shows the clear button. */
  selected: string | null;
  hover: (entity: string | null) => void;
  /** Click or keyboard on a mark: selects it, or clears it when it is already the selection. */
  toggle: (entity: string) => void;
  clear: () => void;
}

/** Null outside a story step, so a chart there behaves as it always did. */
export const StoryHighlightContext = createContext<StoryHighlight | null>(null);

/** The state a StoryStepPart provides. */
export const useStoryHighlightState = (): StoryHighlight => {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const toggle = useCallback(
    (entity: string) => setSelected((now) => (now === entity ? null : entity)),
    [],
  );
  const clear = useCallback(() => {
    setSelected(null);
    setHovered(null);
  }, []);
  return useMemo(
    () => ({ highlighted: selected ?? hovered, selected, hover: setHovered, toggle, clear }),
    [selected, hovered, toggle, clear],
  );
};

/** The step's highlight, or null when the part is not inside a StoryStepPart. */
export const useStoryHighlight = (): StoryHighlight | null => useContext(StoryHighlightContext);

/** A chart's config bound to the step's shared highlight; undefined outside a step (a no-op). */
export const useLinkedBinding = (config: LinkedConfig): LinkedBinding | undefined => {
  const shared = useStoryHighlight();
  return useMemo(
    () =>
      shared
        ? { ...config, active: shared.highlighted, hover: shared.hover, toggle: shared.toggle }
        : undefined,
    [config, shared],
  );
};
