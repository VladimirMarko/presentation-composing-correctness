import { findDeck } from './decks.js';

// Each generated HTML entry declares its distance from the hosting root.
// This works at localhost / and at a GitHub Pages repository subpath.
export const appRoot = new URL(document.querySelector('meta[name="presentation-root"]').content, location.href);

export function deckUrl(id, presenter = false) {
  return new URL(`${id ? `${id}/` : ''}${presenter ? 'presenter/' : ''}`, appRoot);
}

export function currentRoute() {
  const path = location.pathname.slice(appRoot.pathname.length).replace(/index\.html$/, '');
  const parts = path.split('/').filter(Boolean);
  const query = new URLSearchParams(location.search);
  const legacy = query.get('version') ?? (query.get('extended') === '1' ? 'early-draft' : null);
  const deck = findDeck(parts[0]) ?? (parts.length === 0 || parts[0] === 'presenter.html' ? findDeck(legacy) : undefined);
  return { deck, presenter: parts.includes('presenter') || parts.includes('presenter.html'), query };
}

export function canonicalize(deck, presenter = false) {
  const url = deckUrl(deck?.id, presenter);
  const query = new URLSearchParams(location.search);
  query.delete('version');
  query.delete('extended');
  url.search = query.toString();
  url.hash = location.hash;
  history.replaceState(null, '', url);
}
