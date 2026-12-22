/**
 * Prefixes public asset paths with the configured Next.js basePath in production builds.
 */
export function withBasePath(path: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  if (!basePath || path.startsWith(`${basePath}/`) || path === basePath) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${basePath}${normalizedPath}`;
}
