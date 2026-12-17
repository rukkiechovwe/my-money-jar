type Props = { title: string; plannedBudget: number; actualExpenses: number };

export default function Performance({ title, plannedBudget, actualExpenses }: Props) {
  // Calculate percentages based on the larger value being 100%
  const maxValue = Math.max(plannedBudget, actualExpenses);

  const plannedPercentage = maxValue > 0 ? (plannedBudget / maxValue) * 100 : 0;
  const actualPercentage = maxValue > 0 ? (actualExpenses / maxValue) * 100 : 0;

  return (
    <div className="text-left space-y-4 rounded-3xl bg-white p-4">
      <p className="text-black-800">{title}</p>
      <div className="space-y-3">
        <div
          className="bg-primary-300 text-white text-2xs rounded-r-[10px] px-[10px] py-[6px] min-w-fit"
          style={{ width: `${plannedPercentage}%` }}
        >
          <span>Planned Budget - </span>
          <span className="font-bold">₦{plannedBudget.toLocaleString()}</span>
        </div>
        <div
          className="bg-accent-500 text-white text-2xs rounded-r-[10px] px-[10px] py-[6px] min-w-fit"
          style={{ width: `${actualPercentage}%` }}
        >
          <span>Actual Expenses - </span>
          <span className="font-bold">₦{actualExpenses.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
