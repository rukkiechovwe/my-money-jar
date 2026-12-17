import { useEffect, useMemo, useRef, useState } from "react";
import { daysBetween } from "@/lib/budget-math";
import { formatNaira, formatPlainDate, shiftDay } from "@/lib/format";
import { BudgetInsights } from "@/types/budget";

const HEIGHT = 200;
const PAD = { top: 16, right: 8, bottom: 24, left: 8 };

type Props = Pick<
  BudgetInsights,
  | "startDate"
  | "endDate"
  | "today"
  | "status"
  | "daily"
  | "totalIncome"
  | "totalExpense"
  | "projectedTotal"
>;

export default function SpendingOverTime({
  startDate,
  endDate,
  today,
  status,
  daily,
  totalIncome,
  totalExpense,
  projectedTotal,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [WIDTH, setWidth] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(240, Math.round(entry.contentRect.width))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const chart = useMemo(() => {
    const lastDay = daysBetween(startDate, endDate);
    const lastEntry = daily.length ? daily[daily.length - 1].date : startDate;
    const drawTo =
      status === "finished" ? endDate : lastEntry > today ? lastEntry : today;
    const drawDays = Math.min(
      lastDay,
      Math.max(0, daysBetween(startDate, drawTo)),
    );

    const byDate = new Map(daily.map((d) => [d.date, d.amount]));
    const running: number[] = [];
    let sum = 0;
    for (let i = 0; i <= drawDays; i++) {
      sum += byDate.get(shiftDay(startDate, i)) ?? 0;
      running.push(sum);
    }

    const showProjection =
      status === "in-progress" && projectedTotal !== null && drawDays < lastDay;
    const top =
      Math.max(
        totalIncome,
        totalExpense,
        showProjection ? (projectedTotal ?? 0) : 0,
        1,
      ) * 1.08;
    const x = (day: number) =>
      PAD.left +
      (lastDay === 0 ? 0 : (day / lastDay) * (WIDTH - PAD.left - PAD.right));
    const y = (amount: number) =>
      PAD.top + (1 - amount / top) * (HEIGHT - PAD.top - PAD.bottom);

    return {
      line: running
        .map((amount, day) => `${x(day).toFixed(1)},${y(amount).toFixed(1)}`)
        .join(" "),
      projection: showProjection
        ? `${x(drawDays).toFixed(1)},${y(running[drawDays]).toFixed(1)} ${x(lastDay).toFixed(1)},${y(projectedTotal ?? 0).toFixed(1)}`
        : null,
      incomeY: totalIncome > 0 ? y(totalIncome) : null,
      todayX:
        status === "in-progress" ? x(daysBetween(startDate, today)) : null,
    };
  }, [
    startDate,
    endDate,
    today,
    status,
    daily,
    totalIncome,
    totalExpense,
    projectedTotal,
    WIDTH,
  ]);

  return (
    <div ref={box} className="space-y-2">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Spending grew to ${formatNaira(totalExpense)} between ${formatPlainDate(startDate)} and ${formatPlainDate(endDate)}`}
      >
        <line
          x1={PAD.left}
          x2={WIDTH - PAD.right}
          y1={HEIGHT - PAD.bottom}
          y2={HEIGHT - PAD.bottom}
          stroke="#E4E4E7"
        />
        {chart.incomeY !== null && (
          <>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={chart.incomeY}
              y2={chart.incomeY}
              stroke="#A1A1AA"
              strokeDasharray="5 5"
            />
            <text
              x={PAD.left + 2}
              y={chart.incomeY - 5}
              fontSize="11"
              fill="#71717A"
            >
              Income {formatNaira(totalIncome)}
            </text>
          </>
        )}
        {chart.todayX !== null && (
          <>
            <line
              x1={chart.todayX}
              x2={chart.todayX}
              y1={PAD.top}
              y2={HEIGHT - PAD.bottom}
              stroke="#E4E4E7"
            />
            <text
              x={chart.todayX + 4}
              y={HEIGHT - PAD.bottom - 6}
              fontSize="11"
              fill="#71717A"
            >
              Today
            </text>
          </>
        )}
        {chart.projection && (
          <polyline
            points={chart.projection}
            fill="none"
            stroke="#7C3AED"
            strokeOpacity={0.5}
            strokeWidth={2}
            strokeDasharray="2 5"
            strokeLinecap="round"
          />
        )}
        <polyline
          points={chart.line}
          fill="none"
          stroke="#7C3AED"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <text x={PAD.left} y={HEIGHT - 6} fontSize="11" fill="#71717A">
          {formatPlainDate(startDate)}
        </text>
        <text
          x={WIDTH - PAD.right}
          y={HEIGHT - 6}
          fontSize="11"
          fill="#71717A"
          textAnchor="end"
        >
          {formatPlainDate(endDate)}
        </text>
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-[#7C3AED]" /> Spent so far
        </span>
        {chart.projection && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 border-t-2 border-dotted border-[#7C3AED]/50" />{" "}
            At this pace
          </span>
        )}
        {chart.incomeY !== null && (
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-4 border-t border-dashed border-gray-400" />{" "}
            Income
          </span>
        )}
      </div>
    </div>
  );
}
