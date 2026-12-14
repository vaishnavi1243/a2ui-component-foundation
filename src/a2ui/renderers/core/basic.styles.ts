/** Layout and form classes of the official Basic Catalog renderers. Tailwind finds them through the foundation's @source. */
export const JUSTIFY_STYLES: Record<string, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  spaceBetween: 'justify-between',
  spaceAround: 'justify-around',
  spaceEvenly: 'justify-evenly',
};

export const ALIGN_STYLES: Record<string, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};

export const rowStyles = 'flex flex-row flex-wrap gap-4';
export const verticalListStyles = 'flex flex-col gap-3';
export const horizontalListStyles = 'flex flex-row gap-3 overflow-x-auto';
export const dividerHorizontalStyles = 'my-2 h-px w-full shrink-0 border-0 bg-border';
export const dividerVerticalStyles = 'mx-2 w-px shrink-0 self-stretch border-0 bg-border';

export const captionStyles = 'text-xs text-muted-foreground';

export const IMAGE_FIT_STYLES: Record<string, string> = {
  contain: 'object-contain',
  cover: 'object-cover',
  fill: 'object-fill',
  none: 'object-none',
  scaleDown: 'object-scale-down',
};

export const IMAGE_VARIANT_STYLES: Record<string, string> = {
  icon: 'h-6 w-6',
  avatar: 'h-10 w-10 rounded-full',
  smallFeature: 'h-24 w-24 rounded-md',
  mediumFeature: 'h-48 w-48 rounded-md',
  largeFeature: 'h-72 w-full max-w-xl rounded-md',
  header: 'h-40 w-full rounded-md',
};

export const mediaPlaceholderStyles =
  'flex items-center justify-center rounded-md border border-dashed border-border px-3 py-2 text-sm text-muted-foreground';
export const videoStyles = 'w-full max-w-xl rounded-md bg-card';
export const audioStyles = 'w-full max-w-md';

export const tabListStyles = 'flex gap-1 border-b border-border';
export const tabStyles =
  '[font-family:inherit] border-b-2 border-transparent px-3 py-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring';
export const tabActiveStyles = 'border-primary font-medium text-foreground';
export const tabPanelStyles = 'pt-3';

export const modalBackdropStyles =
  'fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4';
export const modalPanelStyles =
  'relative max-h-[85vh] w-full max-w-lg overflow-auto rounded-lg border border-border bg-card p-6 text-card-foreground shadow-md';
export const modalCloseStyles =
  '[font-family:inherit] absolute right-3 top-3 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring';

export const fieldStyles = 'flex flex-col gap-1.5';
export const labelStyles = 'text-sm font-medium text-foreground';
export const inputStyles =
  '[font-family:inherit] w-full rounded-[var(--a2ui-input-radius,var(--radius-control,var(--radius-md)))] border border-[color:var(--a2ui-input-border-color,var(--border))] bg-[color:var(--a2ui-input-background,var(--background))] px-[var(--a2ui-input-padding-x,calc(var(--spacing)*3))] py-[var(--a2ui-input-padding-y,calc(var(--spacing)*2))] text-[length:var(--a2ui-input-font-size,var(--text-sm))] leading-[var(--text-sm--line-height)] text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50';
export const checkRowStyles = 'flex items-center gap-2 text-sm text-foreground';
export const checkInputStyles = 'h-4 w-4 accent-primary';
export const choiceGroupStyles = 'flex flex-col gap-1.5';
export const chipGroupStyles = 'flex flex-wrap gap-2';
export const chipStyles =
  'cursor-pointer rounded-full border border-border px-3 py-1 text-sm text-foreground hover:bg-accent';
export const chipSelectedStyles =
  'border-primary bg-primary text-primary-foreground hover:bg-primary';
export const sliderStyles = 'w-full accent-primary';
export const sliderValueStyles = 'text-sm tabular-nums text-muted-foreground';
