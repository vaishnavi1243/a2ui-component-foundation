import { cn } from '../cn';

export const cardStyles = cn(
  'flex flex-col gap-6 text-card-foreground',
  'rounded-[var(--a2ui-card-radius,var(--radius-lg))] border border-[color:var(--a2ui-card-border-color,var(--border))]',
  'bg-[color:var(--a2ui-card-background,var(--card))] p-[var(--a2ui-card-padding,calc(var(--spacing)*4))]',
  // Panels turn translucent (and blur what is behind them) when the theme sets --panel-blur; the default is none.
  '[box-shadow:var(--a2ui-card-shadow,var(--shadow-sm-value))] [backdrop-filter:blur(var(--panel-blur,0px))]',
);
