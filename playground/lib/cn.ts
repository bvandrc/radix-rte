import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Joins class names, with later Tailwind classes winning over earlier ones they conflict with. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
