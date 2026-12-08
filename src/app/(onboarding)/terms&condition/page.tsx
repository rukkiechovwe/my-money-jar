import InnerPageHeader from '@/app/_components/Header/innerPageHeader';
import { APP_NAME } from '@/app/_components/brand';

const sections = [
  {
    title: 'What this app is',
    body: `${APP_NAME} is an open source personal budgeting tool. It helps you plan budgets, record income and track expenses.`,
  },
  {
    title: 'Your data',
    body: 'Your budgets, income and expenses are stored in the database of whoever runs this instance. They are used only to show you your own figures and are not shared or sold.',
  },
  {
    title: 'Your account',
    body: 'Keep your login details private. You are responsible for activity on your account.',
  },
  {
    title: 'No financial advice',
    body: 'Figures and charts are for your own tracking only. They are not financial, tax or investment advice.',
  },
  {
    title: 'No warranty',
    body: 'The software is provided as is, without warranty of any kind. Check important figures yourself.',
  },
];

const Page = () => {
  return (
    <div className="max-w-3xl mx-auto">
      <InnerPageHeader link="/login" title="Terms & Privacy" />
      <div className="px-6 py-4 space-y-6 text-sm text-gray-600 leading-relaxed">
        {sections.map((section) => (
          <section key={section.title} className="space-y-1">
            <h2 className="text-base font-medium text-black-800">{section.title}</h2>
            <p>{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Page;
