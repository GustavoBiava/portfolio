export interface StackItem {
  slug: string;
  name: string;
  glbPath: string;
  stackImagePath: string;
}

export const stacks: StackItem[] = [
  {
    slug: 'react',
    name: 'React',
    glbPath: '/models/react.glb',
    stackImagePath: '/stacks/react-stack.png',
  },
  {
    slug: 'java',
    name: 'Java',
    glbPath: '/models/java.glb',
    stackImagePath: '/stacks/java-stack.png',
  },
  {
    slug: 'spring-boot',
    name: 'Spring Boot',
    glbPath: '/models/spring-boot.glb',
    stackImagePath: '/stacks/spring-boot-stack.png',
  },
  {
    slug: 'javascript',
    name: 'JavaScript',
    glbPath: '/models/javascript.glb',
    stackImagePath: '/stacks/javascript-stack.png',
  },
  {
    slug: 'postgresql',
    name: 'PostgreSQL',
    glbPath: '/models/postgresql.glb',
    stackImagePath: '/stacks/postgresql-stack.png',
  },
  {
    slug: 'nodejs',
    name: 'NodeJS',
    glbPath: '/models/nodejs.glb',
    stackImagePath: '/stacks/nodejs-stack.png',
  },
  {
    slug: 'git',
    name: 'Git',
    glbPath: '/models/git.glb',
    stackImagePath: '/stacks/git-stack.png',
  },
  {
    slug: 'docker',
    name: 'Docker',
    glbPath: '/models/docker.glb',
    stackImagePath: '/stacks/docker-stack.png',
  },
];
