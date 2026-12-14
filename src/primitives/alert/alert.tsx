import { alertBodyStyles, alertVariants } from './alert.styles';
import { AlertTone } from './alert.types';
import type { AlertProps } from './alert.types';

/** A message that is announced to assistive technology: assertively for warnings and errors, politely for info. */
export const Alert = ({ tone, children, testId = 'alert' }: AlertProps) => (
  <div
    role={tone === AlertTone.Info ? 'status' : 'alert'}
    className={alertVariants({ tone })}
    data-testid={testId}
  >
    <div className={alertBodyStyles} data-testid={`${testId}-body`}>
      <p data-testid={`${testId}-message`}>{children}</p>
    </div>
  </div>
);
