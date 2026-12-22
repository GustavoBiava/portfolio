import type { Locale } from './i18n';

export interface ExperienceHighlight {
  text: string;
  details?: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  current: boolean;
  highlights: ExperienceHighlight[];
}

export const experiencesByLocale: Record<Locale, ExperienceItem[]> = {
  pt: [
    {
      id: 'procer-solutions-assistant',
      role: 'Assistente de Soluções',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jun 2025 - Atual',
      current: true,
      highlights: [
        {
          text: 'Melhorei a gestão, rastreabilidade e a geração de relatórios para as linhas corporativas, desenvolvendo um plugin para a ferramenta open source GLPI, utilizando: HTML, CSS, JavaScript, jQuery, SQL e PHP.',
        },
        {
          text: 'Conduzi uma equipe de desenvolvimento (realização de cerimônias, criação de histórias de usuário, manutenção de backlog) para o desenvolvimento de soluções internas robustas, utilizando: Metodologia Ágil (Scrum e Kanban) e GitLab (gestão de repositórios e projetos).',
          details: [
            'Ajudei a reduzir o trabalho manual repetitivo do setor de produção, conduzindo o desenvolvimento da integração de sincronização de lançamento de OPs e apontamentos de produção entre os sistemas de PCP e MES.',
            'Ajudei a centralizar a disponibilização e aumentar a rastreabilidade de soluções para os setores, conduzindo o desenvolvimento de uma plataforma para a criação de formulários personalizados que interagem com serviços externos.',
          ],
        },
        {
          text: 'Ajudei a reduzir mais de 900 horas de processos manuais e repetitivos, elaborando fluxos de trabalho automatizados, utilizando: N8N, JavaScript e PostgreSQL.',
        },
        {
          text: 'Implementei a opção de pagamento parcelado aos clientes da plataforma de cursos de pós-colheita, integrando um novo gateway de pagamentos na plataforma, utilizando: HTML, CSS, JavaScript, jQuery, SQL e consumo de APIs externas.',
          details: [
            'Implementação de geração de chave de idempotência baseada em UUID v5 para a identificação única de pagamentos.',
            'Integração automática do pedido de compra para o ERP.',
          ],
        },
      ],
    },
    {
      id: 'procer-it-intern',
      role: 'Estagiário de TI',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jan 2025 - Jun 2025',
      current: false,
      highlights: [
        {
          text: 'Fui precursor no desenvolvimento de soluções/automações para a otimização do fluxo de trabalho dos colaboradores internos.',
        },
        {
          text: 'Melhorei a gestão de estoque de ativos informáticos e automatizei a geração de termos de responsabilidade de equipamentos, desenvolvendo um plugin para a ferramenta open source GLPI, utilizando: HTML, CSS, JavaScript, jQuery, SQL e PHP.',
        },
        {
          text: 'Contornei limitações em APIs de sistemas executando técnicas de automação web (como web scraping), utilizando: N8N, JavaScript e Supabase.',
        },
      ],
    },
  ],
  en: [
    {
      id: 'procer-solutions-assistant',
      role: 'Solutions Assistant',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jun 2025 - Present',
      current: true,
      highlights: [
        {
          text: 'Improved management, traceability, and reporting for corporate phone lines by developing a plugin for the open-source tool GLPI, using: HTML, CSS, JavaScript, jQuery, SQL, and PHP.',
        },
        {
          text: 'Led a development team (conducting agile ceremonies, creating user stories, maintaining the backlog) to build robust internal solutions, using: Agile Methodology (Scrum and Kanban) and GitLab (repository and project management).',
          details: [
            'Helped reduce repetitive manual work in the production department by leading the integration and synchronization of Production Order (PO) releases and production logs between PCP and MES systems.',
            'Helped centralize solution availability and increase traceability across departments by leading the development of a platform for custom forms that interact with external services.',
          ],
        },
        {
          text: 'Helped eliminate over 900 hours of manual and repetitive tasks by creating automated workflows using N8N, JavaScript, and PostgreSQL.',
        },
        {
          text: 'Implemented installment payment options for clients on the post-harvest courses platform by integrating a new payment gateway, using: HTML, CSS, JavaScript, jQuery, SQL, and external API consumption.',
          details: [
            'Implemented UUID v5-based idempotency key generation for unique payment identification.',
            'Automated purchase order integration into the ERP.',
          ],
        },
      ],
    },
    {
      id: 'procer-it-intern',
      role: 'IT Intern',
      company: 'Procer Agrointeligência de Pós-Colheita',
      period: 'Jan 2025 - Jun 2025',
      current: false,
      highlights: [
        {
          text: 'Pioneered the development of solutions and automations to optimize workflow for internal teams.',
        },
        {
          text: 'Improved IT asset inventory management and automated equipment responsibility agreement generation by creating a plugin for the open-source GLPI tool, using: HTML, CSS, JavaScript, jQuery, SQL, and PHP.',
        },
        {
          text: 'Bypassed system API limitations by applying web automation techniques (such as web scraping), using: N8N, JavaScript, and Supabase.',
        },
      ],
    },
  ],
};
