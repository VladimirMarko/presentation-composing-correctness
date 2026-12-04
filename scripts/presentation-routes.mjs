import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { decks } from '../src/decks.js';

// Emit real directories for static hosting, and serve the same entries in dev.
export function presentationRoutes() {
  const routes = [
    { path: 'presenter/', source: 'presenter.html' },
    ...decks.flatMap(deck => [
      { path: `${deck.id}/`, source: 'index.html' },
      { path: `${deck.id}/presenter/`, source: 'presenter.html' },
    ]),
  ];
  let config;
  function entry(html, path) {
    const prefix = '../'.repeat(path.split('/').length - 1);
    return html.replace('name="presentation-root" content="./"', `name="presentation-root" content="${prefix}"`)
      .replaceAll('./assets/', `${prefix}assets/`);
  }
  return {
    name: 'presentation-routes',
    configResolved(value) { config = value; },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        const route = routes.find(route => url.pathname === `/${route.path}` || url.pathname === `/${route.path.slice(0, -1)}` || url.pathname === `/${route.path}index.html`);
        if (!route) return next();
        if (!url.pathname.endsWith('/') && !url.pathname.endsWith('/index.html')) {
          res.writeHead(302, { Location: `${url.pathname}/${url.search}` });
          return res.end();
        }
        try {
          const html = entry(await readFile(resolve(config.root, route.source), 'utf8'), route.path);
          res.setHeader('Content-Type', 'text/html');
          res.end(await server.transformIndexHtml(url.pathname, html));
        } catch (error) { next(error); }
      });
    },
    async closeBundle() {
      if (config.command !== 'build') return;
      const out = resolve(config.root, config.build.outDir);
      for (const route of routes) {
        const html = entry(await readFile(resolve(out, route.source), 'utf8'), route.path);
        await mkdir(resolve(out, route.path), { recursive: true });
        await writeFile(resolve(out, route.path, 'index.html'), html);
      }
    },
  };
}
