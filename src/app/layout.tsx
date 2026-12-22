import type { Metadata } from 'next';
import { Rethink_Sans } from 'next/font/google';
import { CursorSpotlight } from '@/components/CursorSpotlight';
import './globals.css';

const rethinkSans = Rethink_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-rethink-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Gustavo Biava — Desenvolvedor Fullstack',
  description:
    'Portfólio bilíngue de Gustavo Biava, Desenvolvedor Fullstack. Experiência, projetos e stacks em React, Java, Spring Boot, Node.js, PostgreSQL e Docker.',
  openGraph: {
    title: 'Gustavo Biava — Desenvolvedor Fullstack',
    description:
      'Portfólio bilíngue de Gustavo Biava, Desenvolvedor Fullstack.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={rethinkSans.variable}>
      <body>
        <CursorSpotlight />
        {children}
      </body>
    </html>
  );
}
