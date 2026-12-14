import { useId, type ReactNode } from 'react';

/** Form controls of the theme panel. Plain elements styled with the foundation's own tokens; the panel is never themed by the theme it edits. */
const baseInput =
  'rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring';

export const Section = ({
  title,
  children,
  testId,
  open = true,
}: {
  title: string;
  children: ReactNode;
  testId: string;
  open?: boolean;
}) => (
  <details open={open} className="group border-b border-border py-3" data-testid={testId}>
    <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {title}
    </summary>
    <div className="mt-3 space-y-3">{children}</div>
  </details>
);

export const Field = ({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) => (
  <div className="space-y-1">
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-xs font-medium text-foreground">{label}</span>
      {hint ? <span className="truncate text-[10px] text-muted-foreground">{hint}</span> : null}
    </div>
    {children}
  </div>
);

export interface SegmentOption<T extends string | number> {
  value: T;
  label: string;
}

export const Segmented = <T extends string | number>({
  label,
  value,
  options,
  onChange,
  testId,
}: {
  label: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
  testId: string;
}) => (
  <Field label={label}>
    <div
      role="group"
      aria-label={label}
      className="flex rounded-md border border-border p-0.5"
      data-testid={testId}
    >
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          data-testid={`${testId}-${option.value}`}
          className={
            option.value === value
              ? 'min-w-0 flex-1 rounded border-0 bg-primary px-1 py-1 text-[11px] font-medium text-primary-foreground'
              : 'min-w-0 flex-1 rounded border-0 bg-transparent px-1 py-1 text-[11px] text-muted-foreground hover:text-foreground'
          }
        >
          {option.label}
        </button>
      ))}
    </div>
  </Field>
);

export const Swatches = ({
  label,
  value,
  swatches,
  onChange,
  testId,
}: {
  label: string;
  value: string;
  swatches: readonly { name: string; value: string }[];
  onChange: (value: string) => void;
  testId: string;
}) => {
  const pickerId = useId();
  return (
    <Field label={label} hint={value}>
      <div className="flex flex-wrap items-center gap-1.5" data-testid={testId}>
        {swatches.map((swatch) => (
          <button
            key={swatch.value}
            type="button"
            title={swatch.name}
            aria-label={`${label}: ${swatch.name}`}
            aria-pressed={swatch.value.toLowerCase() === value.toLowerCase()}
            onClick={() => onChange(swatch.value)}
            data-testid={`${testId}-${swatch.name.toLowerCase()}`}
            style={{ backgroundColor: swatch.value }}
            className="size-5 rounded-full border border-border outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-foreground"
          />
        ))}
        <label htmlFor={pickerId} className="sr-only">
          {label} custom colour
        </label>
        <input
          id={pickerId}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          data-testid={`${testId}-picker`}
          className="size-6 cursor-pointer rounded border border-border bg-transparent p-0"
        />
      </div>
    </Field>
  );
};

export const ColorField = ({
  label,
  value,
  overridden,
  onChange,
  onReset,
  testId,
}: {
  label: string;
  value: string;
  overridden: boolean;
  onChange: (value: string) => void;
  onReset?: () => void;
  testId: string;
}) => {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'}
        onChange={(event) => onChange(event.target.value)}
        data-testid={testId}
        className="size-6 shrink-0 cursor-pointer rounded border border-border bg-transparent p-0"
      />
      <label htmlFor={id} className="min-w-0 flex-1 truncate text-xs text-foreground">
        {label}
      </label>
      <span className="font-mono text-[10px] text-muted-foreground">{value}</span>
      {overridden && onReset ? (
        <button
          type="button"
          onClick={onReset}
          data-testid={`${testId}-reset`}
          className="rounded border-0 bg-transparent px-1 text-[10px] text-muted-foreground underline hover:text-foreground"
        >
          reset
        </button>
      ) : null}
    </div>
  );
};

export const TextInput = ({
  label,
  value,
  placeholder,
  onChange,
  testId,
  hint,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  testId: string;
  hint?: string;
}) => {
  const id = useId();
  return (
    <Field label={label} hint={hint}>
      <input
        id={id}
        aria-label={label}
        className={`w-full ${baseInput}`}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        data-testid={testId}
      />
    </Field>
  );
};

export const SelectInput = ({
  label,
  value,
  options,
  onChange,
  testId,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  testId: string;
}) => (
  <Field label={label}>
    <select
      aria-label={label}
      className={`w-full ${baseInput}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      data-testid={testId}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </Field>
);

export const RangeInput = ({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  testId,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  testId: string;
}) => (
  <Field label={label} hint={`${value}${unit}`}>
    <input
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      data-testid={testId}
      className="w-full accent-primary"
    />
  </Field>
);

export const SmallButton = ({
  children,
  onClick,
  testId,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  testId: string;
  disabled?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    data-testid={testId}
    className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground hover:bg-accent disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-ring"
  >
    {children}
  </button>
);
