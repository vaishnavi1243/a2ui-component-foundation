import { cn } from '../cn';
import { buttonVariants } from './button.styles';
import type { ButtonProps } from './button.types';
import { ButtonSize, ButtonVariant } from './button.types';

/** A token-driven button. Defaults to `type="button"` so it never submits a surrounding form by accident. */
export const Button = ({
  variant = ButtonVariant.Default,
  size = ButtonSize.Default,
  type = 'button',
  className,
  testId = 'button',
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    className={cn(buttonVariants({ variant, size }), className)}
    data-testid={testId}
    {...rest}
  />
);
