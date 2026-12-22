import { withBasePath } from '../lib/paths';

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
    glbPath: withBasePath('/models/react.glb'),
    stackImagePath: withBasePath('/stacks/react-stack.webp'),
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'java',
    name: 'Java',
    glbPath: withBasePath('/models/java.glb'),
    stackImagePath: withBasePath('/stacks/java-stack.webp'),
    level: 'advanced',
    proficiencyPct: 90,
  },
  {
    slug: 'spring-boot',
    name: 'Spring Boot',
    glbPath: withBasePath('/models/spring-boot.glb'),
    stackImagePath: withBasePath('/stacks/spring-boot-stack.webp'),
    level: 'advanced',
    proficiencyPct: 90,
  },
  {
    slug: 'javascript',
    name: 'JavaScript',
    glbPath: withBasePath('/models/javascript.glb'),
    stackImagePath: withBasePath('/stacks/javascript-stack.webp'),
    level: 'advanced',
    proficiencyPct: 90,
  },
  {
    slug: 'postgresql',
    name: 'PostgreSQL',
    glbPath: withBasePath('/models/postgresql.glb'),
    stackImagePath: withBasePath('/stacks/postgresql-stack.webp'),
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'nodejs',
    name: 'NodeJS',
    glbPath: withBasePath('/models/nodejs.glb'),
    stackImagePath: withBasePath('/stacks/nodejs-stack.webp'),
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'git',
    name: 'Git',
    glbPath: withBasePath('/models/git.glb'),
    stackImagePath: withBasePath('/stacks/git-stack.webp'),
    level: 'intermediate',
    proficiencyPct: 65,
  },
  {
    slug: 'docker',
    name: 'Docker',
    glbPath: withBasePath('/models/docker.glb'),
    stackImagePath: withBasePath('/stacks/docker-stack.webp'),
    level: 'intermediate',
    proficiencyPct: 65,
  },
];
