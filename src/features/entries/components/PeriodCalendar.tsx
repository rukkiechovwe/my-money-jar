import { RangeCalendar } from "@nextui-org/react";
import { parseDate } from "@internationalized/date";

type Props = {
  /** The dates currently shown as selected, as YYYY-MM-DD. */
  shown?: { from: string; to: string };
  /** Earliest and latest dates that can be picked (a budget's own dates). */
  bounds?: { from: string; to: string };
  onPick: (from: string, to: string) => void;
};

/**
 * The calendar inside PeriodPicker. Kept in its own file so its code
 * (about a sixth of a page's script) only loads when the picker is opened.
 */
export default function PeriodCalendar({ shown, bounds, onPick }: Props) {
  return (
    <RangeCalendar
      aria-label="Choose a start and end date"
      color="primary"
      value={
        shown ? { start: parseDate(shown.from), end: parseDate(shown.to) } : null
      }
      minValue={bounds ? parseDate(bounds.from) : undefined}
      maxValue={bounds ? parseDate(bounds.to) : undefined}
      onChange={(range) => onPick(range.start.toString(), range.end.toString())}
      classNames={{
        base: "shadow-none border-0",
        cellButton: [
          "data-[selection-start=true]:!bg-primary-600 data-[selection-start=true]:!text-white",
          "data-[selection-end=true]:!bg-primary-600 data-[selection-end=true]:!text-white",
        ].join(" "),
      }}
    />
  );
}
