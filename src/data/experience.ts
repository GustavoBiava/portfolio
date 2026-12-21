import type { Locale } from './i18n';

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  current: boolean;
  summary: string;
}

export const experiencesByLocale: Record<Locale, ExperienceItem[]> = {
  pt: [
    {
      id: 'procer-solutions-assistant',
      role: 'Assistente de Soluções',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jun 2025 - Atual',
      current: true,
      summary:
        'Atuação no desenvolvimento e sustentação de soluções digitais voltadas ao monitoramento e gestão de pós-colheita, integrando front-end moderno, APIs e bancos relacionais.',
    },
    {
      id: 'procer-it-intern',
      role: 'Estagiário de TI',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jan 2025 - Jun 2025',
      current: false,
      summary:
        'Suporte técnico, automação de rotinas internas e apoio na construção de interfaces e serviços web com foco em confiabilidade operacional.',
    },
  ],
  en: [
    {
      id: 'procer-solutions-assistant',
      role: 'Solutions Assistant',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jun 2025 - Present',
      current: true,
      summary:
        'Building and maintaining digital solutions for post-harvest monitoring and management, integrating modern front-end interfaces, APIs, and relational databases.',
    },
    {
      id: 'procer-it-intern',
      role: 'IT Intern',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jan 2025 - Jun 2025',
      current: false,
      summary:
        'Technical support, internal workflow automation, and assistance in developing web interfaces and services focused on operational reliability.',
    },
  ],
};
