import { cva } from 'class-variance-authority';

// Tone shows in the edge bar and fill, and in the role and wording, never by colour alone.
export const alertVariants = cva('my-3 border-l-4 px-4 py-3 text-sm text-foreground', {
  variants: {
    tone: {
      info: 'border-info bg-info/10',
      warning: 'border-warning bg-warning/10',
      error: 'border-danger bg-danger/10',
    },
  },
});
