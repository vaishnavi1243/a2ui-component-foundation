import { Button, ButtonSize, ButtonVariant } from '../../primitives';
import {
  isValidElement,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { STORY_TEXT } from '../components/displayText';
import {
  chartEmptyStyles,
  storyDeckStyles,
  storyIndicatorStyles,
  storyNavButtonStyles,
  storyNavStyles,
  storyProgressDotStyles,
  storyProgressItemStyles,
  storyProgressStyles,
  storyProgressTitleStyles,
  storyScrollNavStyles,
  storyScrollSectionsStyles,
  storyStageHiddenStyles,
  storyStageShownStyles,
  storyStageStyles,
  storyTitleStyles,
} from '../components/styles';
import { StoryMode } from '../types';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { clampIndex, useScrollSpy, useStageVisible, useStoryPosition } from './useStoryDeck';

/** A step node's headline, when it is a StoryStepPart (its title in the stepper). */
const headlineOf = (step: ReactNode): string | undefined => {
  if (!isValidElement<{ headline?: unknown }>(step)) return undefined;
  return typeof step.props.headline === 'string' ? step.props.headline : undefined;
};

const HEADING_SELECTOR = '[data-story-heading]';
const DOT_ATTRIBUTE = 'data-story-dot';
type FocusTarget = 'heading' | 'dot';
const STEP_KEYS: Readonly<Record<string, (current: number, count: number) => number>> = {
  ArrowLeft: (current) => current - 1,
  ArrowRight: (current) => current + 1,
  Home: () => 0,
  End: (_, count) => count - 1,
};

export interface StoryDeckPartProps {
  title: string;
  /** CLICK shows one step at a time; SCROLL stacks every step. */
  mode?: StoryMode;
  /** Already-built step nodes, normally StoryStepPart elements. */
  steps: ReactNode[];
  testId?: string;
}

/**
 * A story of steps: one at a time with previous/next (CLICK) or stacked with a sticky progress
 * indicator that follows the scroll (SCROLL). Each step's charts are ordinary chart parts inside
 * it; the deck only moves between them.
 *
 * Keyboard (CLICK): the progress buttons are one roving tab stop (only the current one is tabbable);
 * Left/Right/Home/End on a navigation button move to that step and keep focus on its progress button.
 * Previous, Next and a click on a progress button move focus to the new step's heading, so a keyboard
 * user is never left on a button that went away. Keys inside a chart are never taken. The step
 * indicator is a polite live output ("Step 2 of 5"), so a change is announced once.
 */
export const StoryDeckPart = ({
  title,
  mode = StoryMode.Click,
  steps,
  testId = 'story-deck',
}: StoryDeckPartProps) => {
  const instance = useId();
  const reducedMotion = usePrefersReducedMotion();
  const { current, goTo, atStart, atEnd } = useStoryPosition(steps.length);
  const scrolling = mode === StoryMode.Scroll;
  const stageVisible = useStageVisible(current, reducedMotion);
  const stepIds = steps.map((_, index) => `${instance}-step-${index}`);
  useScrollSpy(stepIds, goTo, scrolling);
  const stageRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const focusAfterChange = useRef<FocusTarget | null>(null);

  // Focus follows a step change made by the person, never the first render or a scroll-spy update.
  useEffect(() => {
    const target = focusAfterChange.current;
    focusAfterChange.current = null;
    if (target === 'heading')
      stageRef.current?.querySelector<HTMLElement>(HEADING_SELECTOR)?.focus();
    if (target === 'dot')
      navRef.current?.querySelector<HTMLElement>(`[${DOT_ATTRIBUTE}="${current}"]`)?.focus();
  }, [current]);

  const moveTo = (index: number, focus: FocusTarget = 'heading') => {
    if (clampIndex(index, steps.length) === current) return;
    focusAfterChange.current = focus;
    goTo(index);
  };

  if (steps.length === 0) {
    return (
      <section className={storyDeckStyles} aria-label={title} data-testid={testId}>
        <h2 className={storyTitleStyles}>{title}</h2>
        <output className={chartEmptyStyles} data-testid={`${testId}-empty`}>
          {STORY_TEXT.empty}
        </output>
      </section>
    );
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (scrolling) return;
    const destination = STEP_KEYS[event.key]?.(current, steps.length);
    if (destination === undefined) return;
    event.preventDefault();
    moveTo(destination, 'dot');
  };

  const showStep = (index: number) => {
    if (!scrolling) {
      moveTo(index);
      return;
    }
    goTo(index);
    const element = document.getElementById(stepIds[index] ?? '');
    if (typeof element?.scrollIntoView === 'function') {
      element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    element?.querySelector<HTMLElement>(HEADING_SELECTOR)?.focus({ preventScroll: true });
  };

  const indicator = (
    <output className={storyIndicatorStyles} data-testid={`${testId}-indicator`}>
      {STORY_TEXT.stepOf(current + 1, steps.length)}
    </output>
  );
  const progress = (
    <ol
      className={storyProgressStyles}
      aria-label={STORY_TEXT.progress}
      data-testid={`${testId}-progress`}
    >
      {steps.map((_, index) => (
        <li key={stepIds[index]}>
          <button
            type="button"
            className={storyProgressItemStyles}
            aria-label={STORY_TEXT.stepOf(index + 1, steps.length)}
            aria-current={index === current ? 'step' : undefined}
            tabIndex={scrolling || index === current ? 0 : -1}
            onClick={() => showStep(index)}
            onKeyDown={onKeyDown}
            data-story-dot={index}
            data-testid={`${testId}-progress-${index}`}
          >
            <span aria-hidden className={storyProgressDotStyles}>
              {index + 1}
            </span>
            <span aria-hidden className={storyProgressTitleStyles}>
              {headlineOf(steps[index])}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );

  if (scrolling) {
    return (
      <section className={storyDeckStyles} aria-label={title} data-testid={testId}>
        <h2 className={storyTitleStyles}>{title}</h2>
        <div className={storyScrollNavStyles} data-testid={`${testId}-sticky`}>
          {indicator}
          {progress}
        </div>
        <div className={storyScrollSectionsStyles}>
          {steps.map((step, index) => (
            <section
              key={stepIds[index]}
              id={stepIds[index]}
              aria-label={STORY_TEXT.stepOf(index + 1, steps.length)}
              data-testid={`${testId}-step-${index}`}
            >
              {step}
            </section>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className={storyDeckStyles} aria-label={title} data-testid={testId}>
      <h2 className={storyTitleStyles}>{title}</h2>
      <div ref={navRef} className={storyNavStyles}>
        <Button
          type="button"
          variant={ButtonVariant.Outline}
          size={ButtonSize.Small}
          className={storyNavButtonStyles}
          disabled={atStart}
          onClick={() => moveTo(current - 1)}
          onKeyDown={onKeyDown}
          testId={`${testId}-previous`}
        >
          {STORY_TEXT.previous}
        </Button>
        {indicator}
        <Button
          type="button"
          variant={ButtonVariant.Outline}
          size={ButtonSize.Small}
          className={storyNavButtonStyles}
          disabled={atEnd}
          onClick={() => moveTo(current + 1)}
          onKeyDown={onKeyDown}
          testId={`${testId}-next`}
        >
          {STORY_TEXT.next}
        </Button>
        {progress}
      </div>
      <div
        className={`${storyStageStyles} ${stageVisible ? storyStageShownStyles : storyStageHiddenStyles}`}
        ref={stageRef}
        data-testid={`${testId}-stage`}
      >
        {steps[current]}
      </div>
    </section>
  );
};
