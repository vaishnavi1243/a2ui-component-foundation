import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Joins conditional classes and lets a later Tailwind class win over a conflicting earlier one.
 *
 * @example
 * cn(cardStyles, className);
 */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
