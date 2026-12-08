/** Categories every new account starts with. Users can rename or delete them later. */
export const DEFAULT_CATEGORIES = [
  { name: 'Food', color: '#F59E0B' },
  { name: 'Transport', color: '#06B6D4' },
  { name: 'Rent', color: '#7C3AED' },
  { name: 'Utilities', color: '#A78BFA' },
  { name: 'Entertainment', color: '#EC4899' },
] as const;

/** Colours handed out, in turn, to categories the user creates. */
export const CATEGORY_PALETTE = [
  '#6D28D9',
  '#F472B6',
  '#14B8A6',
  '#C084FC',
  '#FB923C',
  '#0EA5E9',
  '#84CC16',
  '#E11D48',
] as const;
