export type StackProficiencyLevel = 'intermediate' | 'advanced';

export interface StackItem {
  slug: string;
  name: string;
  glbPath: string;
  stackImagePath: string;
  level: StackProficiencyLevel;
  proficiencyPct: number;
}

export const stacks: StackItem[] = [
  {
    slug: 'react',
    name: 'React',
    glbPath: '/models/react.glb',
    stackImagePath: '/stacks/react-stack.webp',
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'java',
    name: 'Java',
    glbPath: '/models/java.glb',
    stackImagePath: '/stacks/java-stack.webp',
    level: 'advanced',
    proficiencyPct: 90,
  },
  {
    slug: 'spring-boot',
    name: 'Spring Boot',
    glbPath: '/models/spring-boot.glb',
    stackImagePath: '/stacks/spring-boot-stack.webp',
    level: 'advanced',
    proficiencyPct: 90,
  },
  {
    slug: 'javascript',
    name: 'JavaScript',
    glbPath: '/models/javascript.glb',
    stackImagePath: '/stacks/javascript-stack.webp',
    level: 'advanced',
    proficiencyPct: 90,
  },
  {
    slug: 'postgresql',
    name: 'PostgreSQL',
    glbPath: '/models/postgresql.glb',
    stackImagePath: '/stacks/postgresql-stack.webp',
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'nodejs',
    name: 'NodeJS',
    glbPath: '/models/nodejs.glb',
    stackImagePath: '/stacks/nodejs-stack.webp',
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'git',
    name: 'Git',
    glbPath: '/models/git.glb',
    stackImagePath: '/stacks/git-stack.webp',
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'docker',
    name: 'Docker',
    glbPath: '/models/docker.glb',
    stackImagePath: '/stacks/docker-stack.webp',
    level: 'intermediate',
    proficiencyPct: 65,
  },
];
