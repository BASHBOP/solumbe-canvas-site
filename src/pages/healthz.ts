import type { APIRoute } from 'astro';

// Coolify's health check. Rendered on each request, so a 200 means the Node
// server is up, not just that a prerendered file exists.
export const prerender = false;

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ status: 'ok' }), {
    status: 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
