import { useId, useState } from 'react';
import { cn } from '../../../primitives';
import { toChildRef } from '../childRefs';
import { type Render, testIdOf } from '../shared';
import { tabActiveStyles, tabListStyles, tabPanelStyles, tabStyles } from './basic.styles';

interface TabItem {
  title: string;
  child: ReturnType<typeof toChildRef>;
}

const toTabItems = (value: unknown): TabItem[] =>
  Array.isArray(value)
    ? value.flatMap((entry): TabItem[] =>
        typeof entry === 'object' && entry !== null
          ? [
              {
                title: String((entry as Record<string, unknown>).title ?? ''),
                child: toChildRef((entry as Record<string, unknown>).child),
              },
            ]
          : [],
      )
    : [];

/** Tabs: one panel at a time, chosen by the tab row (keyboard: arrow keys move between tabs). */
export const render: Render = ({ props, context, buildChild }) => {
  const tabs = toTabItems(props.tabs);
  const [selected, setSelected] = useState(0);
  const groupId = useId();
  const testId = testIdOf(context.componentModel.id);
  const active = Math.min(selected, Math.max(tabs.length - 1, 0));
  const activeChild = tabs[active]?.child;
  const move = (step: number) => setSelected((active + step + tabs.length) % tabs.length);
  return (
    <div data-testid={testId}>
      <div role="tablist" className={tabListStyles}>
        {tabs.map((tab, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            id={`${groupId}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${groupId}-panel`}
            tabIndex={index === active ? 0 : -1}
            className={cn(tabStyles, index === active && tabActiveStyles)}
            data-testid={`${testId}-tab-${index}`}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') move(1);
              if (event.key === 'ArrowLeft') move(-1);
            }}
          >
            {tab.title}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${groupId}-panel`}
        aria-labelledby={`${groupId}-tab-${active}`}
        className={tabPanelStyles}
        data-testid={`${testId}-panel`}
      >
        {activeChild ? buildChild(activeChild.id, activeChild.basePath) : null}
      </div>
    </div>
  );
};
