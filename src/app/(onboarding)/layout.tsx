import { BsCheck2Circle } from 'react-icons/bs';
import Brand from '../_components/brand';

const highlights = [
  'Plan budgets for any period',
  'Track every expense by category',
  'See where your money goes at a glance',
];

/** Auth screens: full width on phones, form beside a brand panel on desktop. */
export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between bg-app-gradient text-white p-12">
        <Brand inverted />
        <div className="space-y-6 max-w-md">
          <h2 className="text-4xl font-bold leading-tight">
            Take control of your money, one budget at a time.
          </h2>
          <ul className="space-y-3 text-primary-100">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <BsCheck2Circle className="text-white shrink-0" size={20} />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-primary-200">Open source and free to use.</p>
      </aside>
      <main className="flex justify-center lg:items-center lg:py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
