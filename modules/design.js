/* Design-System für alle Seiten: setzt Akzent, Hell/Dunkel und Bewegung.
   Reine Anzeige, speichert nur die Darstellung (über home.js, "northstar-theme").
   - body.ds immer, body.ds-light wenn Hell gewählt ist (oder Auto + System hell)
   - body[data-ds-page] trägt die Seite, styles-ds.css wählt daraus die Farbe.
     Bewusst nicht data-page: das Attribut steuert die Navigation.
   - Karten gleiten beim Scrollen herein und haben den Lichtschein der Bento-
     Kacheln. Ohne Bewegung, wenn prefers-reduced-motion gesetzt ist. */

let dsRevealObserver = null;

function dsSyncPage(pageId, light) {
  const body = document.body;
  if (!body) return;
  body.classList.add('ds');
  body.classList.toggle('ds-light', Boolean(light));
  if (pageId) body.setAttribute('data-ds-page', pageId);
  document.querySelectorAll('[data-theme-btn]').forEach(btn => {
    const setting = typeof homeThemeSetting === 'function' ? homeThemeSetting() : 'auto';
    const text = { auto: 'Auto', light: 'Hell', dark: 'Dunkel' }[setting] || 'Auto';
    btn.innerHTML = '<i aria-hidden="true">' + (light ? '☀︎' : '☾') + '</i>' + text;
    btn.setAttribute('aria-label', 'Darstellung: ' + text + ' (tippen zum Wechseln)');
  });
  /* Bento v2: seiteneigene Hero-Kachel (bento.js) vor dem Dekorieren zeichnen. */
  if (pageId && pageId !== 'today' && typeof renderBento === 'function') renderBento(pageId);
  if (pageId && pageId !== 'today') dsDecoratePage(pageId);
}

function dsMotionReduced() {
  return typeof motionReduced !== 'undefined' ? motionReduced : false;
}

/* Lichtschein + Hereingleiten für die Karten der aktiven Seite. Jede Karte
   wird nur einmal gebunden; spätere Renderings bringen neue Karten mit, die
   beim nächsten Seitenwechsel oder per dsDecoratePage nachgezogen werden. */
function dsDecoratePage(pageId) {
  const page = document.getElementById(pageId);
  if (!page) return;
  const cards = [...page.querySelectorAll('.card')].filter(card => !card.closest('.card .card'));
  const reduced = dsMotionReduced();
  cards.forEach(card => {
    if (card.dataset.dsSheen === '1' || reduced) return;
    card.dataset.dsSheen = '1';
    card.addEventListener('pointermove', event => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((event.clientX - box.left) / box.width) * 100 + '%');
      card.style.setProperty('--my', ((event.clientY - box.top) / box.height) * 100 + '%');
    });
  });
  if (reduced || typeof IntersectionObserver !== 'function') return;
  document.documentElement.classList.add('ds-motion');
  if (!dsRevealObserver) {
    dsRevealObserver = new IntersectionObserver(
      entries =>
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          dsRevealObserver.unobserve(entry.target);
        }),
      { rootMargin: '0px 0px -4% 0px', threshold: 0.04 },
    );
  }
  let i = 0;
  cards.forEach(card => {
    if (card.hasAttribute('data-ds-reveal')) return;
    if (card.parentElement && card.parentElement.closest('.card')) return;
    card.setAttribute('data-ds-reveal', '');
    card.style.setProperty('--reveal-delay', Math.min(i++, 6) * 50 + 'ms');
    dsRevealObserver.observe(card);
  });
}
