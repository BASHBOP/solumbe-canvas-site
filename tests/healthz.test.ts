import { describe, expect, it } from 'vitest';
import { GET, prerender } from '../src/pages/healthz';

describe('/healthz', () => {
  it('runs on the server, not as a prerendered file', () => {
    expect(prerender).toBe(false);
  });

  it('answers 200 with an uncached JSON status', async () => {
    const response = await GET({} as Parameters<typeof GET>[0]);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ status: 'ok' });
  });
});
