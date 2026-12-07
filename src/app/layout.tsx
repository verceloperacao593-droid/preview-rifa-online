import type { Metadata } from 'next';
import './globals.css';
import './demo.css';

export const metadata: Metadata = {
  title: 'NÚMERA — Experiências extraordinárias',
  description: 'Plataforma demonstrativa de campanhas e participação.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
