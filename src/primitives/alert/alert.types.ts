import type { ReactNode } from 'react';

export enum AlertTone {
  Info = 'info',
  Warning = 'warning',
  Error = 'error',
}

export interface AlertProps {
  /** Error and warning interrupt the reader (role alert); info is announced politely (role status). */
  tone: AlertTone;
  children: ReactNode;
  testId?: string;
}
