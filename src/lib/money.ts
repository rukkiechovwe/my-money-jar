import type {
  ChangeEvent,
  ClipboardEvent,
  DragEvent,
  KeyboardEvent,
} from "react";
import { string } from "yup";
import { MAX_NAIRA } from "@/lib/budget-math";

export const WHOLE_NAIRA_MESSAGE =
  "Enter whole naira only. Decimals are not allowed.";

export { MAX_NAIRA };

const stripFormatting = (value: string) => value.replace(/[₦,\s]/g, "");

export const parseNaira = (value: string): number | null => {
  const raw = stripFormatting(value);
  if (!/^\d+$/.test(raw)) return null;
  const amount = Number(raw);
  return Number.isSafeInteger(amount) ? amount : null;
};

const toNairaDisplay = (digits: string) => {
  const trimmed = digits.replace(/^0+(?=\d)/, "");
  return trimmed ? `₦${Number(trimmed).toLocaleString("en-NG")}` : "";
};

export const formatNairaInput = (e: ChangeEvent<HTMLInputElement>) => {
  e.target.value = toNairaDisplay(e.target.value.replace(/\D/g, ""));
};

const isControlKey = (e: KeyboardEvent<HTMLInputElement>) =>
  e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey;

export const moneyInputProps = {
  inputMode: "numeric" as const,
  autoComplete: "off",
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isControlKey(e) && !/^\d$/.test(e.key)) e.preventDefault();
  },
  onPaste: (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const wholePart = e.clipboardData
      .getData("text")
      .split(".")[0]
      .replace(/\D/g, "");
    const input = e.currentTarget;
    // Insert at the cursor (or over the selection), then reformat.
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const next =
      input.value.slice(0, start) + wholePart + input.value.slice(end);
    input.value = toNairaDisplay(next.replace(/\D/g, ""));
  },
  onDrop: (e: DragEvent<HTMLInputElement>) => e.preventDefault(),
};

export const wholeNairaAmount = () =>
  string()
    .required("Amount is required")
    .test(
      "whole-naira",
      WHOLE_NAIRA_MESSAGE,
      (value) => !!value && parseNaira(value) !== null,
    )
    .test(
      "min-value",
      "Amount must be greater than 0",
      (value) => (parseNaira(value ?? "") ?? 0) > 0,
    )
    .test(
      "max-value",
      `Amount cannot be more than ₦${MAX_NAIRA.toLocaleString("en-NG")}`,
      (value) => (parseNaira(value ?? "") ?? 0) <= MAX_NAIRA,
    );
