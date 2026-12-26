import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Welcome from '../components/Welcome.astro';
import Layout from '../layouts/Layout.astro';

describe('Astro components', () => {
  it('renders Welcome component', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Welcome);
    expect(html).toContain('id="container"');
  });

  it('renders Layout with slot content', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Layout, {
      slots: { default: '<main>Portfolio content</main>' },
    });
    expect(html).toContain('Portfolio content');
    expect(html).toContain('<title>Astro Basics</title>');
  });
});
