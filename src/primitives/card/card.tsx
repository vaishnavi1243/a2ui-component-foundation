import { cn } from '../cn';
import { cardStyles } from './card.styles';
import type { CardProps } from './card.types';

/** A bordered surface on the theme's card colours. */
export const Card = ({ className, testId = 'card', ...rest }: CardProps) => (
  <div className={cn(cardStyles, className)} data-testid={testId} {...rest} />
);
