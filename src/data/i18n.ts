export type Locale = 'pt' | 'en';

export interface Dictionary {
  seo: {
    title: string;
    description: string;
  };
  nav: {
    home: string;
    experience: string;
    stacks: string;
    projects: string;
    navAria: string;
  };
  hero: {
    greeting: string;
    name: string;
    role: string;
    cvLabel: string;
    cvHref: string;
    cvDownloadName: string;
    canvasLabel: string;
    interactionHint: string;
  };
  experience: {
    title: string;
  };
  stacks: {
    title: string;
    prevLabel: string;
    nextLabel: string;
    carouselLabel: string;
    proficiencyLabel: string;
    levels: {
      intermediate: string;
      advanced: string;
    };
  };
  projects: {
    title: string;
    prevLabel: string;
    nextLabel: string;
    carouselLabel: string;
    openDetails: string;
    closeModal: string;
    githubLabel: string;
    demoLabel: string;
    stackLabel: string;
  };
  contact: {
    openLabel: string;
    closeLabel: string;
    title: string;
    subtitle: string;
    copyEmail: string;
    copiedEmail: string;
    channels: {
      email: string;
      whatsapp: string;
      linkedin: string;
      github: string;
    };
  };
  footer: {
    rights: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  pt: {
    seo: {
      title: 'Gustavo Biava — Desenvolvedor Fullstack',
      description:
        'Portfólio de Gustavo Biava, Desenvolvedor Fullstack. Experiência na Procer, projetos e stack em React, Java, Spring Boot, Node.js, PostgreSQL e Docker.',
    },
    nav: {
      home: 'Início',
      experience: 'Experiência',
      stacks: 'Stacks',
      projects: 'Projetos',
      navAria: 'Navegação principal',
    },
    hero: {
      greeting: 'Olá mundo! Eu sou',
      name: 'Gustavo Biava',
      role: 'Desenvolvedor Fullstack',
      cvLabel: 'Baixar currículo',
      cvHref: '/cv/gustavo-biava-cv-pt.pdf',
      cvDownloadName: 'Gustavo-Biava-CV-PT.pdf',
      canvasLabel: 'Visualização 3D ASCII interativa das tecnologias principais',
      interactionHint: 'Mova o ponteiro para inclinar · Clique para avançar stack',
    },
    experience: {
      title: 'Experiência',
    },
    stacks: {
      title: 'Stacks',
      prevLabel: 'Stack anterior',
      nextLabel: 'Próxima stack',
      carouselLabel: 'Carrossel de tecnologias',
      proficiencyLabel: 'Proficiência',
      levels: {
        intermediate: 'Intermediário',
        advanced: 'Avançado',
      },
    },
    projects: {
      title: 'Projetos',
      prevLabel: 'Projeto anterior',
      nextLabel: 'Próximo projeto',
      carouselLabel: 'Carrossel de projetos',
      openDetails: 'Ver detalhes do projeto',
      closeModal: 'Fechar detalhes',
      githubLabel: 'Ver no GitHub',
      demoLabel: 'Demo ao vivo',
      stackLabel: 'Tecnologias',
    },
    contact: {
      openLabel: 'Abrir opções de contato',
      closeLabel: 'Fechar contato',
      title: 'Contato',
      subtitle: 'Canais diretos para conversarmos sobre projetos e oportunidades.',
      copyEmail: 'Copiar e-mail',
      copiedEmail: 'Copiado',
      channels: {
        email: 'E-mail',
        whatsapp: 'WhatsApp',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      },
    },
    footer: {
      rights: '© 2026 Gustavo Biava',
    },
  },
  en: {
    seo: {
      title: 'Gustavo Biava — Fullstack Developer',
      description:
        'Portfolio of Gustavo Biava, Fullstack Developer. Experience at Procer, projects, and tech stack across React, Java, Spring Boot, Node.js, PostgreSQL, and Docker.',
    },
    nav: {
      home: 'Home',
      experience: 'Experience',
      stacks: 'Stacks',
      projects: 'Projects',
      navAria: 'Main navigation',
    },
    hero: {
      greeting: 'Hello world! I am',
      name: 'Gustavo Biava',
      role: 'Fullstack Developer',
      cvLabel: 'Download CV',
      cvHref: '/cv/gustavo-biava-cv-en.pdf',
      cvDownloadName: 'Gustavo-Biava-CV-EN.pdf',
      canvasLabel: 'Interactive 3D ASCII visualization of core technologies',
      interactionHint: 'Move pointer to tilt · Click to cycle stack',
    },
    experience: {
      title: 'Experience',
    },
    stacks: {
      title: 'Stacks',
      prevLabel: 'Previous stack',
      nextLabel: 'Next stack',
      carouselLabel: 'Technology stack carousel',
      proficiencyLabel: 'Proficiency',
      levels: {
        intermediate: 'Intermediate',
        advanced: 'Advanced',
      },
    },
    projects: {
      title: 'Projects',
      prevLabel: 'Previous project',
      nextLabel: 'Next project',
      carouselLabel: 'Projects carousel',
      openDetails: 'View project details',
      closeModal: 'Close details',
      githubLabel: 'View on GitHub',
      demoLabel: 'Live demo',
      stackLabel: 'Tech stack',
    },
    contact: {
      openLabel: 'Open contact options',
      closeLabel: 'Close contact',
      title: 'Contact',
      subtitle: 'Direct channels to talk about projects and opportunities.',
      copyEmail: 'Copy email',
      copiedEmail: 'Copied',
      channels: {
        email: 'Email',
        whatsapp: 'WhatsApp',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      },
    },
    footer: {
      rights: '© 2026 Gustavo Biava',
    },
  },
};

export const languageGateCopy = {
  title: 'Gustavo Biava',
  subtitle: 'Selecione o idioma · Select language',
  ptLabel: 'Português',
  ptSub: 'Versão em Português (BR)',
  enLabel: 'English',
  enSub: 'English version',
};
