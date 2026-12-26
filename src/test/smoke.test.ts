import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { describe, expect, it } from 'vitest';
import Footer from '../components/footer/Footer.astro';
import TopNav from '../components/nav/TopNav.astro';
import Welcome from '../components/Welcome.astro';
import Layout from '../layouts/Layout.astro';

async function createContainer() {
  const renderers = await loadRenderers([getContainerRenderer()]);
  return AstroContainer.create({ renderers });
}

describe('Astro components', () => {
  it('renders Welcome component', async () => {
    const container = await createContainer();
    const html = await container.renderToString(Welcome);
    expect(html).toContain('id="container"');
  });

  it('renders TopNav with My Work active on root and About Me active on /about', async () => {
    const container = await createContainer();

    const homeNav = await container.renderToString(TopNav, {
      props: { activePath: '/' },
    });
    expect(homeNav).toContain('aria-label="My Work"');
    expect(homeNav).toContain('aria-label="About Me"');
    expect(homeNav).toContain('aria-label="Toggle dark mode"');
    expect(homeNav).toMatch(/href="\/"[^>]*aria-current="page"/);

    const aboutNav = await container.renderToString(TopNav, {
      props: { activePath: '/about' },
    });
    expect(aboutNav).toMatch(/href="\/about"[^>]*aria-current="page"/);
  });

  it('renders Footer with social links and Romania time', async () => {
    const container = await createContainer();
    const html = await container.renderToString(Footer);

    expect(html).toContain('GitHub');
    expect(html).toContain('LinkedIn');
    expect(html).toContain('Instagram');
    expect(html).toContain('Romania');
  });

  it('renders Layout with main spacing, TopNav, Footer, and slot content', async () => {
    const container = await createContainer();
    const html = await container.renderToString(Layout, {
      props: { title: 'Caius Suciu' },
      slots: { default: '<section>Portfolio content</section>' },
    });

    expect(html).toContain('Portfolio content');
    expect(html).toContain('<title>Caius Suciu</title>');
    expect(html).toContain('rel="icon" type="image/svg+xml" href="/favicon.svg"');
    expect(html).toContain('rel="icon" type="image/jpeg" href="/favicon.jpg"');
    expect(html).toContain('rel="apple-touch-icon" sizes="180x180" href="/favicon.jpg"');
    expect(html).toContain('pb-16');
    expect(html).toContain('md:pt-[198px]');
  });
});
