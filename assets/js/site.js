// Everything on the site that moves or reacts. Without this file the pages still work, just without motion.
document.documentElement.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const all = (selector, from = document) => [...from.querySelectorAll(selector)];
const one = (selector, from = document) => from.querySelector(selector);
const point = (items, n) => items.forEach((item, k) => k === n ? item.setAttribute('aria-current', 'true') : item.removeAttribute('aria-current'));

// ---- top bar: menu on small screens, solid background after scrolling, light and dark ----
const bar = one('.top');
const menu = one('.menu');
const closeMenu = () => { bar.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', bar.classList.toggle('open')));
all('.top nav a').forEach(link => link.addEventListener('click', closeMenu));
const tint = () => bar.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', tint, { passive: true });
tint();
one('.look').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.look = root.dataset.theme; } catch {}
});

// ---- the revolving stories ----
const deck = one('.deck');
if (deck && all('.slide', deck).length > 1) {
  const track = one('.track', deck);
  const cards = [...track.children];
  const count = cards.length;
  const tabs = all('.tabs button', deck);
  const play = one('.play', deck);
  let now = 0;

  // Copies of the first and last two stories sit at the ends, so the row never seems to stop.
  const copy = card => {
    const twin = card.cloneNode(true);
    twin.setAttribute('aria-hidden', 'true');
    twin.inert = true;
    all('img', twin).forEach(img => img.loading = 'eager');
    return twin;
  };
  track.append(copy(cards[0]), copy(cards[1]));
  track.prepend(copy(cards[count - 2]), copy(cards[count - 1]));
  const row = [...track.children];
  const jump = (place, smooth) => track.scrollTo({ left: row[place].offsetLeft, behavior: smooth && !calm ? 'smooth' : 'auto' });

  function mark(i) {                       // makes story i the current one and restarts its bar
    now = i;
    row.forEach((card, n) => card.classList.toggle('is-now', (n - 2 + count) % count === i));
    point(tabs, i);
    one('.count b', deck).textContent = i + 1;
  }
  function show(i) {                       // one step past either end is fine: that is where the copies are
    jump(i + 2, true);
    mark((i + count) % count);
  }
  function settle() {                      // the row stands still: if a copy is showing, swap in the original
    const place = Math.round(track.scrollLeft / track.clientWidth);
    const real = (place - 2 + count) % count;
    if (place !== real + 2) jump(real + 2, false);
    if (real !== now) mark(real);
  }
  let timer;
  track.addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(settle, 140); }, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') { event.preventDefault(); show(now + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(now - 1); }
  });
  tabs.forEach((tab, n) => tab.addEventListener('click', () => show(n)));
  deck.addEventListener('animationend', event => { if (event.animationName === 'fill') show(now + 1); });
  play.addEventListener('click', () => play.setAttribute('aria-label', deck.classList.toggle('stopped') ? 'Play' : 'Pause'));
  addEventListener('resize', () => jump(now + 2, false));
  new IntersectionObserver(([entry]) => deck.classList.toggle('away', !entry.isIntersecting), { threshold: 0.3 }).observe(track);
  one('.count span', deck).textContent = count;
  one('.controls', deck).hidden = false;
  jump(2, false);
  mark(0);
}

// ---- "What I learned": the round arrow shows the next lesson ----
const lessons = all('.lesson');
if (lessons.length > 1) {
  const again = one('.again');
  let n = 0;
  again.hidden = false;
  again.addEventListener('click', () => { lessons[n].hidden = true; n = (n + 1) % lessons.length; lessons[n].hidden = false; });
}

// ---- passion project: the cards on the picture switch the text beside it ----
const pins = all('.pin');
if (pins.length) {
  const findings = all('.finding');
  let n = 0;
  const turn = i => {
    n = (i + pins.length) % pins.length;
    findings.forEach((finding, k) => finding.hidden = k !== n);
    point(pins, n);
    one('.turn b').textContent = n + 1;
  };
  pins.forEach((pin, k) => pin.addEventListener('click', () => turn(k)));
  one('.turn .next').addEventListener('click', () => turn(n + 1));
  one('.pins').hidden = one('.turn').hidden = false;
  turn(0);
}

// ---- conference: the picture in front of the video goes away when it plays ----
const film = one('.film video');
if (film) {
  const cover = one('.film .cover');
  cover.classList.add('on');
  one('button', cover).addEventListener('click', () => { cover.classList.remove('on'); one('.cinema').classList.add('playing'); film.play(); film.focus(); });
}

// ---- projects: the strip of pictures switches the big one ----
const stage = one('.stage');
if (stage) {
  const panels = all('.panel', stage);
  const thumbs = all('.strip button:not(.next)', stage);
  const line = one('.strip .wrap', stage);
  let n = 0;
  const pick = i => {
    n = (i + panels.length) % panels.length;
    panels.forEach((panel, k) => { panel.classList.toggle('is-now', k === n); panel.inert = k !== n; });
    point(thumbs, n);
    line.scrollTo({ left: thumbs[n].offsetLeft - (line.clientWidth - thumbs[n].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  };
  stage.classList.add('on');
  one('.strip', stage).hidden = false;
  all('img', stage).forEach(img => img.loading = 'eager');
  thumbs.forEach((thumb, k) => thumb.addEventListener('click', () => pick(k)));
  one('.next', stage).addEventListener('click', () => pick(n + 1));
  pick(0);
}

// ---- the marker on the right edge shows which part of the page you are in ----
const parts = all('[data-name]');
if (parts.length > 1) {
  const rail = document.createElement('nav');
  rail.className = 'rail';
  rail.setAttribute('aria-label', 'Parts of this page');
  rail.append(...parts.map(part => {
    const link = document.createElement('a');
    link.href = '#' + part.id;
    link.append(Object.assign(document.createElement('span'), { textContent: part.dataset.name }));
    return link;
  }));
  document.body.append(rail);
  const watch = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) point([...rail.children], parts.indexOf(entry.target));
  }), { rootMargin: '-50% 0px -50% 0px' });
  parts.forEach(part => watch.observe(part));
}
