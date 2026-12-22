import type { Metadata } from 'next';
import { PortfolioView } from '@/components/PortfolioView';
import { dictionaries } from '@/data/i18n';

const dict = dictionaries.pt;

export const metadata: Metadata = {
  title: dict.seo.title,
  description: dict.seo.description,
  alternates: {
    canonical: '/pt',
    languages: {
      'pt-BR': '/pt',
      en: '/en',
    },
  },
  openGraph: {
    title: dict.seo.title,
    description: dict.seo.description,
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function PtPage() {
  return <PortfolioView locale="pt" />;
}
