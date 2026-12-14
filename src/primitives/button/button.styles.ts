import { cva } from 'class-variance-authority';
import { cn } from '../cn';

export const buttonVariants = cva(
  cn(
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap [font-family:inherit]',
    'text-[length:var(--a2ui-button-font-size,var(--text-sm))] leading-[var(--text-sm--line-height)]',
    'font-[number:var(--a2ui-button-font-weight,var(--font-weight-medium))]',
    'rounded-[var(--a2ui-button-radius,var(--radius-control,var(--radius-md)))] border border-transparent bg-transparent outline-none transition-colors',
    'focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
  ),
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        outline:
          'border border-border bg-background text-foreground shadow-xs hover:bg-accent hover:text-accent-foreground',
        ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default:
          'h-[var(--a2ui-button-height,calc(var(--spacing)*9))] px-[var(--a2ui-button-padding-x,calc(var(--spacing)*4))] py-2',
        sm: 'h-8 px-3',
        xs: 'h-6 px-2 text-xs',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);
