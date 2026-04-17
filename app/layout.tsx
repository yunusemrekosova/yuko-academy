import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI with YUKO Academy',
  description:
    "Complete missions that teach you how to use Claude.ai's newest features. Earn XP, level up your AI skills.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body
        className={`${inter.className} flex min-h-full flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-slate-50`}
      >
        <div className="flex flex-1 flex-col">{children}</div>
        <footer className="py-4 text-center text-xs text-slate-500">
          Built by Yunus Emre · AI with YUKO
        </footer>
      </body>
    </html>
  );
}
