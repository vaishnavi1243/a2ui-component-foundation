import { Children, useId, type ReactNode } from 'react';
import { STORY_TEXT } from '../components/displayText';
import {
  chartFallbackStyles,
  storyCaptionStyles,
  storyClearHighlightStyles,
  storyHeadlineStyles,
  storyNoteLabelStyles,
  storyNotesStyles,
  storyStepBodyStyles,
  storyStepEmptyStyles,
  storyStepStyles,
} from '../components/styles';
import type { StoryNote } from '../types';
import { emphasiseFigures } from './emphasiseFigures';
import { StoryHighlightContext, useStoryHighlightState } from './StoryHighlightContext';

export interface StoryStepPartProps {
  headline: string;
  caption: string;
  notes?: StoryNote[];
  /** Already-built child nodes, normally chart parts. */
  children?: ReactNode;
  testId?: string;
}

/**
 * One step of a story: a headline, a caption, optional notes and the charts that tell it. A step
 * with no chart says so in words; the headline can take focus so the deck can move it on a change.
 */
export const StoryStepPart = ({
  headline,
  caption,
  notes,
  children,
  testId = 'story-step',
}: StoryStepPartProps) => {
  const headingId = useId();
  const highlight = useStoryHighlightState();
  const { selected, clear } = highlight;
  const hasFigures = Children.toArray(children).length > 0;
  return (
    <StoryHighlightContext.Provider value={highlight}>
      <article
        className={storyStepStyles}
        aria-labelledby={headingId}
        data-testid={testId}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && selected !== null) clear();
        }}
      >
        <h3
          id={headingId}
          tabIndex={-1}
          className={storyHeadlineStyles}
          data-story-heading=""
          data-testid={`${testId}-headline`}
        >
          {headline}
        </h3>
        <p className={storyCaptionStyles} data-testid={`${testId}-caption`}>
          {emphasiseFigures(caption)}
        </p>
        <output className={chartFallbackStyles} data-testid={`${testId}-highlight-status`}>
          {selected === null ? '' : STORY_TEXT.highlighting(selected)}
        </output>
        {selected === null ? null : (
          <button
            type="button"
            className={storyClearHighlightStyles}
            onClick={clear}
            data-testid={`${testId}-clear-highlight`}
          >
            {STORY_TEXT.clearHighlight}
          </button>
        )}
        <div className={storyStepBodyStyles} data-testid={`${testId}-body`}>
          {hasFigures ? (
            children
          ) : (
            <p className={storyStepEmptyStyles} data-testid={`${testId}-empty`}>
              {STORY_TEXT.stepEmpty}
            </p>
          )}
        </div>
        {notes && notes.length > 0 ? (
          <details className={storyNotesStyles} data-testid={`${testId}-notes`}>
            <summary>{STORY_TEXT.notes}</summary>
            <dl>
              {notes.map((note, index) => (
                <div key={`${note.label}-${index}`} data-testid={`${testId}-note-${index}`}>
                  <dt className={storyNoteLabelStyles}>{note.label}</dt>
                  <dd>{note.text}</dd>
                </div>
              ))}
            </dl>
          </details>
        ) : null}
      </article>
    </StoryHighlightContext.Provider>
  );
};
