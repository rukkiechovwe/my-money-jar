import { BsGraphDownArrow } from 'react-icons/bs';
import Performance from './performance';
import { Breakdown, Remark } from '@/app/types/analytics';

type Props = {
  analytics: {
    actualAmount: number;
    categoryId: string;
    categoryName: string;
    plannedAmount: number;
    remark: Remark;
  } | null;
};

export default function WorstPerformingCategory({ analytics }: Props) {
  return (
    <div className="space-y-10">
      <div className="bg-white py-8 mx-auto max-w-[260px] rounded-3xl border-[10px] border-[#368EF5] text-black-800">
        <p className="text-lg"> {analytics?.categoryName}</p>
        <p className="text-2xl font-bold">₦{analytics?.actualAmount?.toLocaleString()}</p>
      </div>
      <span className="mx-auto my-4 size-28 rounded-full bg-white/20 text-white flex items-center justify-center"><BsGraphDownArrow size={48} /></span>
      <div className="text-white space-y-4">
        <h6 className="text-xl font-bold space-y-4">{analytics?.remark?.title}</h6>
        <p>{analytics?.remark?.description}</p>
      </div>
      <Performance
        title={analytics?.categoryName ?? ''}
        plannedBudget={analytics?.plannedAmount ?? 0}
        actualExpenses={analytics?.actualAmount ?? 0}
      />
    </div>
  );
}
