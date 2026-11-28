/**
 * Prefix a root-relative public asset path with Astro's configured BASE_URL
 * so static assets resolve cleanly on both custom domains (`/`) and project
 * subpaths (e.g. `/zenon.network/`).
 */
export function withBase(path: string): string {
  if (
    !path ||
    /^(https?:|mailto:|tel:|data:)/i.test(path) ||
    path.startsWith('#')
  ) {
    return path;
  }

  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  if (base && (cleanPath === base || cleanPath.startsWith(`${base}/`))) {
    return cleanPath;
  }

  return `${base}${cleanPath}`;
}
