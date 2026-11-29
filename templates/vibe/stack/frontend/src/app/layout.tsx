import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppProviders } from '@/components/layout/app-providers';
import '@/styles/globals.css';

export const metadata: Metadata = { title: 'Kho Mộc' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
