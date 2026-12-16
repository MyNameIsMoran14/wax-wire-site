export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8181/api/v1',
} as const

export function resolveAssetUrl(path: string | null): string | null {
  return path ? new URL(path, env.apiUrl).href : null
}
