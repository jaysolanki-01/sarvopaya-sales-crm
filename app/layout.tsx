import type { Metadata } from 'next';
import { Lexend } from 'next/font/google';
import '../src/index.css';

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
  variable: '--font-lexend',
});

export const metadata: Metadata = {
  title: 'Sarvopaya Sales CRM',
  description:
    'Minimal, high-performance sales operating system and CRM with role-based access control, pipeline tracking, international timezone support, and team analytics.',
  openGraph: {
    title: 'Sarvopaya Sales CRM',
    description:
      'Minimal, high-performance sales operating system and CRM with role-based access control, pipeline tracking, international timezone support, and team analytics.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={lexend.variable}>
      <body className="font-sans antialiased bg-[#F8FAFC] text-slate-900">
        {children}
      </body>
    </html>
  );
}
