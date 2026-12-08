import type { ChangeEvent, ClipboardEvent, DragEvent, KeyboardEvent } from 'react';
import { string } from 'yup';
import { MAX_NAIRA } from '@/lib/budget-math';

/**
 * Money is entered and stored as whole naira. Decimal points are never accepted.
 */

export const WHOLE_NAIRA_MESSAGE = 'Enter whole naira only. Decimals are not allowed.';

export { MAX_NAIRA };

/** Strips the ₦ sign, thousands separators and spaces. Keeps any other character. */
const stripFormatting = (value: string) => value.replace(/[₦,\s]/g, '');

/**
 * Parses what the user typed (e.g. "₦12,500") into whole naira.
 * Returns null for anything that is not a plain whole number, such as "12.50".
 */
export const parseNaira = (value: string): number | null => {
  const raw = stripFormatting(value);
  if (!/^\d+$/.test(raw)) return null;
  const amount = Number(raw);
  return Number.isSafeInteger(amount) ? amount : null;
};

const toNairaDisplay = (digits: string) => {
  const trimmed = digits.replace(/^0+(?=\d)/, '');
  return trimmed ? `₦${Number(trimmed).toLocaleString('en-NG')}` : '';
};

/**
 * onChange handler: keeps digits only and shows "₦12,500".
 * Catches anything the key filter below can't, such as some phone keyboards.
 */
export const formatNairaInput = (e: ChangeEvent<HTMLInputElement>) => {
  e.target.value = toNairaDisplay(e.target.value.replace(/\D/g, ''));
};

// Keys that edit or move the cursor. Everything else that types a character must be a digit.
const isControlKey = (e: KeyboardEvent<HTMLInputElement>) =>
  e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey;

/**
 * Props for any money <input>. Like the passcode boxes, only digits can be typed:
 * a decimal point, letters or symbols do nothing. A pasted amount keeps only its
 * whole-naira part, so "1,500.50" becomes ₦1,500 (never ₦150,050).
 */
export const moneyInputProps = {
  inputMode: 'numeric' as const,
  autoComplete: 'off',
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isControlKey(e) && !/^\d$/.test(e.key)) e.preventDefault();
  },
  onPaste: (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const wholePart = e.clipboardData.getData('text').split('.')[0].replace(/\D/g, '');
    const input = e.currentTarget;
    // Insert at the cursor (or over the selection), then reformat.
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const next = input.value.slice(0, start) + wholePart + input.value.slice(end);
    input.value = toNairaDisplay(next.replace(/\D/g, ''));
  },
  onDrop: (e: DragEvent<HTMLInputElement>) => e.preventDefault(),
};

/** Yup rule for a required whole-naira amount entered as text, e.g. "₦12,500". */
export const wholeNairaAmount = () =>
  string()
    .required('Amount is required')
    .test('whole-naira', WHOLE_NAIRA_MESSAGE, (value) => !!value && parseNaira(value) !== null)
    .test('min-value', 'Amount must be greater than 0', (value) => (parseNaira(value ?? '') ?? 0) > 0)
    .test(
      'max-value',
      `Amount cannot be more than ₦${MAX_NAIRA.toLocaleString('en-NG')}`,
      (value) => (parseNaira(value ?? '') ?? 0) <= MAX_NAIRA,
    );
