import { deckUrl } from './routes.js';

// Window references couple exactly one projection and one presenter. No slide
// or animation state is duplicated here: the projection owns the live Reveal.
function connection(target, role) {
  try {
    if (target && !target.closed && target.presentationConnection?.role === role) return target.presentationConnection;
  } catch { /* A window navigated away from this origin. */ }
  return null;
}

export function projectionSession(deckId, reveal) {
  let presenter;
  const session = {
    role: 'projection', deckId, reveal,
    attachPresenter(target) { presenter = target; },
    openPresenter() {
      // Keep the pair while the presenter's document is being reloaded.
      if (presenter && !presenter.closed) { presenter.focus(); return; }
      presenter = window.open(deckUrl(deckId, true), '_blank', 'popup,width=1200,height=850');
    },
  };
  window.presentationConnection = session;
  // Presenter-first: its WindowProxy survives a presenter reload. Re-register
  // with the new document so either window can be refreshed independently.
  const reconnect = () => {
    const parent = connection(window.opener, 'presenter');
    if (parent) { presenter = window.opener; parent.attachProjection(window); }
  };
  reconnect();
  const poll = setInterval(reconnect, 200);
  window.addEventListener('pagehide', () => clearInterval(poll));
  return session;
}

export function presenterSession() {
  let projection = connection(window.opener, 'projection') ? window.opener : null;
  const session = {
    role: 'presenter',
    attachProjection(target) {
      if (!projection || projection.closed || projection === target) projection = target;
    },
    hasProjection() { return Boolean(projection && !projection.closed); },
    current() {
      // The opener may still be loading when this presenter initializes.
      if (!projection && connection(window.opener, 'projection')) projection = window.opener;
      const live = connection(projection, 'projection');
      if (!live?.reveal.isReady()) return null;
      live.attachPresenter(window);
      return live;
    },
    open(deckId) {
      if (projection && !projection.closed) {
        if (connection(projection, 'projection')?.deckId !== deckId) projection.location.href = deckUrl(deckId);
        projection.focus();
      } else {
        projection = window.open(deckUrl(deckId), '_blank', 'popup,width=1280,height=800');
      }
      return Boolean(projection);
    },
  };
  window.presentationConnection = session;
  return session;
}
