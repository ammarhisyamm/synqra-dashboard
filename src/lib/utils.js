import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// One avatar rule for every person chip: first + last initial ("Maya Chen" → "MC"),
// two letters for single names or emails, "?" when nobody is assigned.
export function personInitials(name) {
  const clean = String(name || '').trim().replace(/@.*$/, '');
  if (!clean || clean === 'Unassigned') return '?';
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
