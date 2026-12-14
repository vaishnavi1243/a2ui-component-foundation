import { cva } from 'class-variance-authority';
import { cn } from '../cn';

// Tone is shown by fill and edge style as well as by the words: a bar on the start edge (info), a dashed edge
// (warning), a heavy edge on a strong fill (error). Only palette tokens are named, so a theme without status colours
// (ARKA's) draws all three; a theme with them (default) keeps them in the fills.
export const alertVariants = cva(cn('my-3 w-full rounded-lg border px-4 py-3 text-sm'), {
  variants: {
    tone: {
      info: 'border-transparent border-l-4 border-l-primary bg-secondary text-secondary-foreground',
      warning: 'border-dashed border-foreground bg-warning text-warning-foreground',
      error: 'border-l-4 border-foreground bg-danger text-danger-foreground',
    },
  },
});

export const alertBodyStyles = cn('text-current [&_p]:leading-relaxed');
