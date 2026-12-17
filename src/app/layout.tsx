import type { Metadata, Viewport } from 'next';
import { NextUIProvider } from '@nextui-org/system';
import { Toaster } from 'react-hot-toast';
import { sans } from '@/fonts';
import ReactQueryProvider from '@/lib/query-client';
import OfflineBanner from '@/components/layout/OfflineBanner';
import './globals.css';

export const metadata: Metadata = {
  title: 'Expense tracker',
  description: 'Plan budgets and track your expenses.',
};

export const viewport: Viewport = {
  themeColor: '#7C3AED',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="font-sans bg-white text-black-800 min-h-screen antialiased">
        <NextUIProvider className="w-full">
          <Toaster position="top-right" reverseOrder={false} />
          <OfflineBanner />
          <ReactQueryProvider>
            {children}
          </ReactQueryProvider>
        </NextUIProvider>
      </body>
    </html>
  );
}
