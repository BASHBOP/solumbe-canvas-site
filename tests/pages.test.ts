import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import GettingStarted from '../src/pages/docs/getting-started.astro';
import Home from '../src/pages/index.astro';

const render = async (page: Parameters<AstroContainer['renderToString']>[0]) => {
  const container = await AstroContainer.create();
  return container.renderToString(page);
};

describe('home page', () => {
  it('links to the getting-started guide and the walkthrough', async () => {
    const html = await render(Home);
    expect(html).toContain('See what your<br>agent <em>changed.</em>');
    expect(html).toContain('href="/docs/getting-started/"');
    expect(html).toContain('id="walkthrough"');
  });

  it('points the star badge at the public app repository', async () => {
    const html = await render(Home);
    expect(html).toContain('href="https://github.com/BASHBOP/solumbe-canvas"');
  });
});

describe('getting-started page', () => {
  it('has a section for each step the home page links to', async () => {
    const html = await render(GettingStarted);
    for (const id of ['install', 'run', 'review']) {
      expect(html).toContain(`id="${id}"`);
    }
  });
});
