/**
 * Cloudflare Pages middleware: forward /api/* to Interna staging so the admin
 * SPA can use an empty VITE_API_BASE_URL (same origin) without CORS changes.
 */
const API_ORIGIN = 'https://interna-api-staging.onrender.com'

export async function onRequest(context) {
  const url = new URL(context.request.url)
  if (!url.pathname.startsWith('/api/')) {
    return context.next()
  }

  const target = new URL(url.pathname + url.search, API_ORIGIN)
  const headers = new Headers(context.request.headers)
  headers.set('Host', target.host)

  const init = {
    method: context.request.method,
    headers,
    redirect: 'manual',
  }
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    init.body = context.request.body
  }

  return fetch(target.toString(), init)
}