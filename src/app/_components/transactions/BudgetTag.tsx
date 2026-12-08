import { BudgetLink } from '@/app/types/budget';

/** Which budget an entry belongs to, or "No budget". */
export default function BudgetTag({ budget }: { budget: BudgetLink | null }) {
  return budget ? (
    <span className="text-black-800">{budget.name}</span>
  ) : (
    <span className="text-gray-400">No budget</span>
  );
}
