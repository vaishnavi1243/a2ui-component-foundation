import type { ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  items: readonly TabItem[];
  active: string;
  onChange: (id: string) => void;
  testId: string;
  trailing?: ReactNode;
  /** Smaller tabs that never wrap, for a narrow panel. */
  compact?: boolean;
}

/** Preview and Code style tabs: bordered when active, plain otherwise, with room for a control on the right. */
export const Tabs = ({ items, active, onChange, testId, trailing, compact = false }: TabsProps) => (
  <div className="flex items-center justify-between gap-3">
    <div role="tablist" className="flex gap-1" data-testid={testId}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === active}
          onClick={() => onChange(item.id)}
          data-testid={`${testId}-${item.id}`}
          className={`${
            item.id === active
              ? 'rounded-md border border-border bg-card font-medium text-foreground shadow-sm'
              : 'rounded-md border border-transparent bg-transparent text-muted-foreground hover:text-foreground'
          } ${compact ? 'whitespace-nowrap px-2 py-1.5 text-xs' : 'px-3 py-1.5 text-sm'}`}
        >
          {item.label}
        </button>
      ))}
    </div>
    {trailing}
  </div>
);
