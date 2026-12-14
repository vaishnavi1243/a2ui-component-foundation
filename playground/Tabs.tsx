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
}

/** Preview and Code style tabs: bordered when active, plain otherwise, with room for a control on the right. */
export const Tabs = ({ items, active, onChange, testId, trailing }: TabsProps) => (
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
          className={
            item.id === active
              ? 'rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground shadow-sm'
              : 'rounded-md border border-transparent bg-transparent px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground'
          }
        >
          {item.label}
        </button>
      ))}
    </div>
    {trailing}
  </div>
);
