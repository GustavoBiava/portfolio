import type { Metadata } from 'next';
import { PortfolioView } from '@/components/PortfolioView';
import { dictionaries } from '@/data/i18n';

const dict = dictionaries.en;

export const metadata: Metadata = {
  title: dict.seo.title,
  description: dict.seo.description,
  alternates: {
    canonical: '/en',
    languages: {
      'pt-BR': '/pt',
      en: '/en',
    },
  },
  openGraph: {
    title: dict.seo.title,
    description: dict.seo.description,
    locale: 'en_US',
    type: 'website',
  },
};

export default function EnPage() {
  return <PortfolioView locale="en" />;
}
