import cn from "classnames";
import { INCOME_FREQUENCY_LABEL, IncomeFrequency } from "@/types/budget";

const OPTIONS: { value: IncomeFrequency; hint: string }[] = [
  { value: "regular", hint: "Monthly or recurring" },
  { value: "one_off", hint: "Happens once" },
];

type Props = {
  value: IncomeFrequency;
  onChange: (value: IncomeFrequency) => void;
};

export default function FrequencyToggle({ value, onChange }: Props) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs text-gray-500 mb-2">Income type</legend>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-[20px] border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-600",
                selected
                  ? "border-primary-600 bg-primary-50"
                  : "border-gray-200 bg-gray-100",
              )}
            >
              <input
                type="radio"
                name="frequency"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "block text-sm font-medium",
                  selected ? "text-primary-700" : "text-black-800",
                )}
              >
                {INCOME_FREQUENCY_LABEL[option.value]}
              </span>
              <span className="block text-xs text-gray-500">{option.hint}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
