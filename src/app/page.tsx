import type { Metadata } from 'next';
import { LanguageGate } from '@/components/LanguageGate';

export const metadata: Metadata = {
  title: 'Gustavo Biava - Dev',
  description:
    'Selecione o idioma para acessar o portfólio de Gustavo Biava, Desenvolvedor Fullstack.',
  alternates: {
    languages: {
      'pt-BR': '/pt',
      en: '/en',
    },
  },
  openGraph: {
    title: 'Gustavo Biava - Dev',
    description:
      'Select your language to view Gustavo Biava Fullstack Developer portfolio.',
    type: 'website',
  },
};

export default function HomePage() {
  return <LanguageGate />;
}
