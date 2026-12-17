// Relative /api paths go through the Vite dev proxy, so port 8000 never needs to be public.
export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export async function getJson<T>(path: string): Promise<T> {
  const baseUrl = apiBaseUrl.replace(/\/+$/, '');
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${baseUrl}${apiPath}`);
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return response.json() as Promise<T>;
}
