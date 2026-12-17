import { useState } from "react";
import cn from "classnames";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  RangeCalendar,
} from "@nextui-org/react";
import { parseDate } from "@internationalized/date";
import { BsCalendar3, BsChevronDown } from "react-icons/bs";
import {
  Period,
  currentMonth,
  formatMonth,
  formatPeriod,
  localToday,
  monthsBetween,
  periodDates,
  samePeriod,
  shiftDay,
  shiftMonth,
} from "@/lib/format";

type Shortcut = { label: string; period: Period | null };

type Props =
  | {
      period: Period;
      onChange: (period: Period) => void;
      bounds?: undefined;
    }
  | {
      period: Period | null;
      onChange: (period: Period | null) => void;
      bounds: { from: string; to: string };
    };

function everydayShortcuts(): Shortcut[] {
  const thisMonth = currentMonth();
  const today = localToday();
  const lastOfThisMonth = periodDates({ kind: "month", month: thisMonth }).to;
  return [
    { label: "This month", period: { kind: "month", month: thisMonth } },
    {
      label: "Last month",
      period: { kind: "month", month: shiftMonth(thisMonth, -1) },
    },
    {
      label: "Last 30 days",
      period: { kind: "range", from: shiftDay(today, -29), to: today },
    },
    {
      label: "Last 3 months",
      period: {
        kind: "range",
        from: `${shiftMonth(thisMonth, -2)}-01`,
        to: lastOfThisMonth,
      },
    },
    {
      label: "This year",
      period: {
        kind: "range",
        from: `${thisMonth.slice(0, 4)}-01-01`,
        to: `${thisMonth.slice(0, 4)}-12-31`,
      },
    },
  ];
}

function budgetShortcuts(bounds: { from: string; to: string }): Shortcut[] {
  const months = monthsBetween(bounds.from, bounds.to);
  return [
    { label: "Whole budget", period: null },
    ...(months.length > 1
      ? months.map((month) => {
          const { from, to } = periodDates({ kind: "month", month });
          return {
            label: formatMonth(month),
            period: {
              kind: "range" as const,
              from: from < bounds.from ? bounds.from : from,
              to: to > bounds.to ? bounds.to : to,
            },
          };
        })
      : []),
  ];
}

const isSame = (a: Period | null, b: Period | null) =>
  a === null || b === null ? a === b : samePeriod(a, b);

export default function PeriodPicker(props: Props) {
  const { period, bounds } = props;
  const [isOpen, setIsOpen] = useState(false);
  const shortcuts = bounds ? budgetShortcuts(bounds) : everydayShortcuts();

  const choose = (next: Period | null) => {
    if (props.bounds) props.onChange(next);
    else if (next) props.onChange(next);
    setIsOpen(false);
  };

  const label = period ? formatPeriod(period) : "Whole budget";
  const shown = period ? periodDates(period) : bounds;
  const calendarValue = shown
    ? { start: parseDate(shown.from), end: parseDate(shown.to) }
    : null;

  return (
    <Popover placement="bottom-start" isOpen={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger>
        <button
          type="button"
          className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-xl text-base font-medium text-black-800 py-2 pl-3 pr-3 hover:border-primary-300 focus:outline-none focus-visible:border-primary-400"
          aria-label={`Dates: ${label}. Change dates`}
        >
          <BsCalendar3
            className="text-gray-500 shrink-0"
            size={14}
            aria-hidden
          />
          <span className="whitespace-nowrap">{label}</span>
          <BsChevronDown
            size={12}
            className="text-gray-500 shrink-0"
            aria-hidden
          />
        </button>
      </PopoverTrigger>
      <PopoverContent className="p-0 rounded-2xl overflow-hidden">
        <div className="flex flex-col sm:flex-row">
          <ul
            aria-label="Shortcuts"
            className="flex sm:flex-col gap-1 p-2 overflow-x-auto sm:overflow-visible border-b sm:border-b-0 sm:border-r border-gray-100 sm:w-40 max-w-[calc(100vw-2rem)] [scrollbar-width:none]"
          >
            {shortcuts.map((shortcut) => {
              const active = isSame(shortcut.period, period);
              return (
                <li key={shortcut.label} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => choose(shortcut.period)}
                    aria-pressed={active}
                    className={cn(
                      "w-full text-left whitespace-nowrap rounded-lg px-3 py-2 text-sm",
                      active
                        ? "bg-primary-50 text-primary-700 font-medium"
                        : "text-gray-700 hover:bg-gray-100",
                    )}
                  >
                    {shortcut.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="p-2 flex justify-center">
            <RangeCalendar
              aria-label="Choose a start and end date"
              color="primary"
              value={calendarValue}
              minValue={bounds ? parseDate(bounds.from) : undefined}
              maxValue={bounds ? parseDate(bounds.to) : undefined}
              onChange={(range) =>
                choose({
                  kind: "range",
                  from: range.start.toString(),
                  to: range.end.toString(),
                })
              }
              classNames={{
                base: "shadow-none border-0",
                cellButton: [
                  "data-[selection-start=true]:!bg-primary-600 data-[selection-start=true]:!text-white",
                  "data-[selection-end=true]:!bg-primary-600 data-[selection-end=true]:!text-white",
                ].join(" "),
              }}
            />
          </div>
        </div>
        <p className="w-full px-4 pb-3 text-xs text-gray-500">
          Click a start date, then an end date.
        </p>
      </PopoverContent>
    </Popover>
  );
}
