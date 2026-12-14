import type { ReactNode } from 'react';
import { storyFigureStyles } from '../components/styles';

// A figure in a caption: a number with its thousands or decimals, and a following "percent".
const FIGURE = /(\d[\d,]*(?:\.\d+)?(?:\s?percent)?)/g;

/**
 * A caption with its figures in bold, so the numbers the sentence is about stand out. The text is
 * unchanged: only wrapped, never reformatted.
 */
export const emphasiseFigures = (caption: string): ReactNode[] =>
  caption.split(FIGURE).map((piece, index) =>
    // split with a capture group puts the figures at the odd positions
    index % 2 === 1 ? (
      <strong key={`${index}-${piece}`} className={storyFigureStyles}>
        {piece}
      </strong>
    ) : (
      piece
    ),
  );
