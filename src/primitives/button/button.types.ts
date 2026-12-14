import type { ButtonHTMLAttributes } from 'react';

export enum ButtonVariant {
  Default = 'default',
  Outline = 'outline',
  Ghost = 'ghost',
}

export enum ButtonSize {
  Default = 'default',
  Small = 'sm',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  testId?: string;
}
