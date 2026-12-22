import type { Locale } from './i18n';

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  tags: string[];
  githubUrl: string;
  demoUrl?: string;
  accentLabel: string;
  image?: string;
}

export const projectsByLocale: Record<Locale, ProjectItem[]> = {
  pt: [
    {
      id: 'telemetry-hub',
      title: 'Telemetry Hub',
      summary: 'Painel operacional para leitura de sensores e alertas em tempo real.',
      description:
        'Aplicação fullstack projetada para consolidar métricas de campo, histórico de séries temporais e regras de alerta com interface limpa e responsiva.',
      tags: ['React', 'Spring Boot', 'PostgreSQL', 'Docker'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '01 · Fullstack',
      image: '/projects/telemetry-hub.webp',
    },
    {
      id: 'order-flow-api',
      title: 'OrderFlow API',
      summary: 'Serviço REST resiliente para processamento de pedidos e filas.',
      description:
        'Arquitetura modular em Java e Spring Boot com validação estrita, migrações versionadas em PostgreSQL e containerização pronta para CI/CD.',
      tags: ['Java', 'Spring Boot', 'PostgreSQL', 'Git'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '02 · Back-End',
      image: '/projects/order-flow-api.webp',
    },
    {
      id: 'node-sync-worker',
      title: 'SyncWorker CLI',
      summary: 'Utilitário Node.js para sincronização e auditoria de integrações.',
      description:
        'Ferramenta de linha de comando e serviço agendado para reconciliação de registros entre APIs externas e banco relacional com logs estruturados.',
      tags: ['NodeJS', 'JavaScript', 'PostgreSQL', 'Docker'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '03 · Automação',
      image: '/projects/node-sync-worker.webp',
    },
    {
      id: 'ui-grid-kit',
      title: 'GridKit Studio',
      summary: 'Biblioteca de componentes acessíveis para dashboards técnicos.',
      description:
        'Conjunto de componentes React com foco em navegação por teclado, contraste elevado, tabelas densas e zero dependência pesada.',
      tags: ['React', 'JavaScript', 'Git'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '04 · Front-End',
      image: '/projects/ui-grid-kit.webp',
    },
    {
      id: 'docker-dev-stack',
      title: 'DevStack Compose',
      summary: 'Templates padronizados de ambiente local para times fullstack.',
      description:
        'Coleção de perfis Docker Compose com PostgreSQL, APIs Java/Node e observabilidade leve para onboarding rápido de desenvolvedores.',
      tags: ['Docker', 'PostgreSQL', 'NodeJS', 'Git'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '05 · Infra',
      image: '/projects/docker-dev-stack.webp',
    },
  ],
  en: [
    {
      id: 'telemetry-hub',
      title: 'Telemetry Hub',
      summary: 'Operational dashboard for sensor readings and real-time alerts.',
      description:
        'Fullstack application designed to consolidate field metrics, time-series history, and alerting rules with a clean, responsive interface.',
      tags: ['React', 'Spring Boot', 'PostgreSQL', 'Docker'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '01 · Fullstack',
      image: '/projects/telemetry-hub.webp',
    },
    {
      id: 'order-flow-api',
      title: 'OrderFlow API',
      summary: 'Resilient REST service for order processing and queues.',
      description:
        'Modular Java and Spring Boot architecture with strict validation, versioned PostgreSQL migrations, and CI/CD-ready containerization.',
      tags: ['Java', 'Spring Boot', 'PostgreSQL', 'Git'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '02 · Back-End',
      image: '/projects/order-flow-api.webp',
    },
    {
      id: 'node-sync-worker',
      title: 'SyncWorker CLI',
      summary: 'Node.js utility for integration sync and data auditing.',
      description:
        'Command-line tool and scheduled worker to reconcile records between external APIs and relational databases with structured logging.',
      tags: ['NodeJS', 'JavaScript', 'PostgreSQL', 'Docker'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '03 · Automation',
      image: '/projects/node-sync-worker.webp',
    },
    {
      id: 'ui-grid-kit',
      title: 'GridKit Studio',
      summary: 'Accessible component library for technical dashboards.',
      description:
        'React component set focused on keyboard navigation, high contrast, dense data tables, and minimal runtime overhead.',
      tags: ['React', 'JavaScript', 'Git'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '04 · Front-End',
      image: '/projects/ui-grid-kit.webp',
    },
    {
      id: 'docker-dev-stack',
      title: 'DevStack Compose',
      summary: 'Standardized local environment templates for fullstack teams.',
      description:
        'Collection of Docker Compose profiles with PostgreSQL, Java/Node APIs, and lightweight observability for fast developer onboarding.',
      tags: ['Docker', 'PostgreSQL', 'NodeJS', 'Git'],
      githubUrl: 'https://github.com/gustavobiava',
      demoUrl: 'https://github.com/gustavobiava',
      accentLabel: '05 · Infra',
      image: '/projects/docker-dev-stack.webp',
    },
  ],
};
