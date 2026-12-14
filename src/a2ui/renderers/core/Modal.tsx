import { useEffect, useState } from 'react';
import { toChildRef } from '../childRefs';
import { type Render, testIdOf } from '../shared';
import { modalBackdropStyles, modalCloseStyles, modalPanelStyles } from './basic.styles';

const CLOSE_TEXT = 'Close';

/** Modal: the trigger child opens a dialog showing the content child; Escape, the close button or the backdrop closes it. */
export const render: Render = ({ props, context, buildChild }) => {
  const [open, setOpen] = useState(false);
  const trigger = toChildRef(props.trigger);
  const content = toChildRef(props.content);
  const testId = testIdOf(context.componentModel.id);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  return (
    <div data-testid={testId}>
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- the click only reaches this wrapper from the trigger child, which is itself the keyboard-operable control */}
      <div role="presentation" data-testid={`${testId}-trigger`} onClick={() => setOpen(true)}>
        {trigger ? buildChild(trigger.id, trigger.basePath) : null}
      </div>
      {open ? (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- Escape (above) is the keyboard way to close; the backdrop click is the pointer shortcut
        <div
          role="presentation"
          className={modalBackdropStyles}
          data-testid={`${testId}-backdrop`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className={modalPanelStyles}
            data-testid={`${testId}-dialog`}
          >
            <button
              type="button"
              className={modalCloseStyles}
              data-testid={`${testId}-close`}
              onClick={() => setOpen(false)}
            >
              {CLOSE_TEXT}
            </button>
            {content ? buildChild(content.id, content.basePath) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
