import { withBasePath } from '../lib/paths';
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
      id: 'race-wiki',
      title: 'Race Wiki',
      summary:
        'Enciclopédia digital de Fórmula 1 desenvolvida como TCC do Curso Técnico em Informática.',
      description:
        'Aplicação fullstack desenvolvida como trabalho de conclusão do Curso Técnico em Informática, funcionando como enciclopédia digital de Fórmula 1.',
      tags: [
        'JavaScript',
        'NodeJs',
        'React',
        'Styled-components',
        'Axios',
        'Express',
        'Sequelize',
        'Sequelize-CLI',
        'MariaDB',
      ],
      githubUrl: 'https://github.com/GustavoBiava/race-wiki-tcc',
      accentLabel: '01 · Fullstack',
      image: withBasePath('/projects/race-wiki.webp'),
    },
    {
      id: 'laurai',
      title: 'LaurAI',
      summary:
        'Utilitário em CLI para importar conjuntos de skills e especializar agentes de inteligência artificial.',
      description:
        'Ferramenta de linha de comando em TypeScript para importar conjuntos de skills e especializar agentes de inteligência artificial.',
      tags: ['TypeScript', 'Clack', 'Claude Code'],
      githubUrl: 'https://github.com/GustavoBiava/LaurAI',
      accentLabel: '02 · CLI',
      image: withBasePath('/projects/node-sync-worker.webp'),
    },
    {
      id: 'auth-email-sender-rabbitmq',
      title: 'auth-email-sender-rabbitmq',
      summary:
        'Integração entre microsserviços com mensageria para autenticação e envio de e-mails.',
      description:
        'Aplicação em Java e Spring Boot para integração entre microsserviços via mensageria com RabbitMQ, cobrindo autenticação e envio de e-mails.',
      tags: ['Java', 'Spring Boot', 'RabbitMQ', 'H2 Database', 'JPA/Hibernate'],
      githubUrl: 'https://github.com/GustavoBiava/auth-email-sender-rabbitmq',
      accentLabel: '03 · Microsserviços',
      image: withBasePath('/projects/order-flow-api.webp'),
    },
    {
      id: 'montpay',
      title: 'MontPay',
      summary: 'Aplicação de carteira digital.',
      description:
        'Aplicação back-end de carteira digital desenvolvida em Java com Spring Boot, JPA/Hibernate e PostgreSQL.',
      tags: ['Java', 'Spring Boot', 'PostgreSQL', 'JPA/Hibernate'],
      githubUrl: 'https://github.com/GustavoBiava/MontPay',
      accentLabel: '04 · Back-End',
      image: withBasePath('/projects/montpay.webp'),
    },
    {
      id: 'mercado-da-bola-msa',
      title: 'mercado-da-bola-msa',
      summary:
        'Simulação de fluxo de contratos e transferências de jogadores em arquitetura de microsserviços.',
      description:
        'Aplicação em C# e .NET simulando o fluxo de contratos e transferências de jogadores em arquitetura de microsserviços.',
      tags: ['C#', '.NET'],
      githubUrl: 'https://github.com/GustavoBiava/mercado-da-bola-msa',
      accentLabel: '05 · Microsserviços',
      image: withBasePath('/projects/docker-dev-stack.webp'),
    },
    {
      id: 'project-springboot3-jpa',
      title: 'project-springboot3-jpa',
      summary: 'API com lógica de processamento de pedidos.',
      description:
        'API back-end desenvolvida com Java, Spring Boot, JPA/Hibernate e H2 Database com lógica de processamento de pedidos.',
      tags: ['Java', 'Spring Boot', 'H2 Database', 'JPA/Hibernate'],
      githubUrl: 'https://github.com/GustavoBiava/project-springboot3-jpa',
      accentLabel: '06 · Back-End',
      image: withBasePath('/projects/jpa-spring.webp'),
    },
    {
      id: 'project-springboot3-mongodb',
      title: 'project-springboot3-mongodb',
      summary: 'API com lógica de publicação de posts e comentários.',
      description:
        'API back-end desenvolvida com Java, Spring Boot e MongoDB com lógica de publicação de posts e comentários.',
      tags: ['Java', 'Spring Boot', 'MongoDB'],
      githubUrl: 'https://github.com/GustavoBiava/project-springboot3-mongodb',
      accentLabel: '07 · Back-End',
      image: withBasePath('/projects/mongo-db.webp'),
    },
  ],
  en: [
    {
      id: 'race-wiki',
      title: 'Race Wiki',
      summary:
        'Digital Formula 1 encyclopedia developed as a Computer Technician final project.',
      description:
        'Fullstack application developed as a Computer Technician final project, serving as a digital Formula 1 encyclopedia.',
      tags: [
        'JavaScript',
        'NodeJs',
        'React',
        'Styled-components',
        'Axios',
        'Express',
        'Sequelize',
        'Sequelize-CLI',
        'MariaDB',
      ],
      githubUrl: 'https://github.com/GustavoBiava/race-wiki-tcc',
      accentLabel: '01 · Fullstack',
      image: withBasePath('/projects/race-wiki.webp'),
    },
    {
      id: 'laurai',
      title: 'LaurAI',
      summary:
        'CLI utility for importing skill sets to specialize artificial intelligence agents.',
      description:
        'TypeScript command-line tool for importing skill sets and specializing artificial intelligence agents.',
      tags: ['TypeScript', 'Clack', 'Claude Code'],
      githubUrl: 'https://github.com/GustavoBiava/LaurAI',
      accentLabel: '02 · CLI',
      image: withBasePath('/projects/node-sync-worker.webp'),
    },
    {
      id: 'auth-email-sender-rabbitmq',
      title: 'auth-email-sender-rabbitmq',
      summary:
        'Microservices integration with messaging for authentication and email delivery.',
      description:
        'Java and Spring Boot application for integrating microservices via RabbitMQ messaging, covering authentication and email delivery.',
      tags: ['Java', 'Spring Boot', 'RabbitMQ', 'H2 Database', 'JPA/Hibernate'],
      githubUrl: 'https://github.com/GustavoBiava/auth-email-sender-rabbitmq',
      accentLabel: '03 · Microservices',
      image: withBasePath('/projects/order-flow-api.webp'),
    },
    {
      id: 'montpay',
      title: 'MontPay',
      summary: 'Digital wallet application.',
      description:
        'Back-end digital wallet application built with Java, Spring Boot, JPA/Hibernate, and PostgreSQL.',
      tags: ['Java', 'Spring Boot', 'PostgreSQL', 'JPA/Hibernate'],
      githubUrl: 'https://github.com/GustavoBiava/MontPay',
      accentLabel: '04 · Back-End',
      image: withBasePath('/projects/montpay.webp'),
    },
    {
      id: 'mercado-da-bola-msa',
      title: 'mercado-da-bola-msa',
      summary:
        'Simulation of player contract and transfer flows in a microservices architecture.',
      description:
        'C# and .NET application simulating player contract and transfer flows in a microservices architecture.',
      tags: ['C#', '.NET'],
      githubUrl: 'https://github.com/GustavoBiava/mercado-da-bola-msa',
      accentLabel: '05 · Microservices',
      image: withBasePath('/projects/docker-dev-stack.webp'),
    },
    {
      id: 'project-springboot3-jpa',
      title: 'project-springboot3-jpa',
      summary: 'API with order processing logic.',
      description:
        'Back-end API built with Java, Spring Boot, JPA/Hibernate, and H2 Database featuring order processing logic.',
      tags: ['Java', 'Spring Boot', 'H2 Database', 'JPA/Hibernate'],
      githubUrl: 'https://github.com/GustavoBiava/project-springboot3-jpa',
      accentLabel: '06 · Back-End',
      image: withBasePath('/projects/jpa-spring.webp'),
    },
    {
      id: 'project-springboot3-mongodb',
      title: 'project-springboot3-mongodb',
      summary: 'API with post and comment publishing logic.',
      description:
        'Back-end API built with Java, Spring Boot, and MongoDB featuring post and comment publishing logic.',
      tags: ['Java', 'Spring Boot', 'MongoDB'],
      githubUrl: 'https://github.com/GustavoBiava/project-springboot3-mongodb',
      accentLabel: '07 · Back-End',
      image: withBasePath('/projects/mongo-db.webp'),
    },
  ],
};
