// Workspace data: one source for the hero, the chips, the gallery and the viewer.
const W = [
  { id: 'atmospheric', name: 'Atmospheric', who: 'The daydreamer', line: 'Rain on the glass. Nowhere to be.',
    what: 'Rain running down the window, a serif hand, the clock, weather, music and the day in columns.' },
  { id: 'hillside', name: 'Hillside', who: 'The nature lover', line: 'Out the door by seven. Back for second breakfast.',
    what: 'A meadow moving in the wind, the weather up front, field notes on the birds, and walks tracked as habits.' },
  { id: 'terminal', name: 'Terminal', who: 'The hacker', line: 'Your mouse can take the day off.',
    what: 'Black and green, a real shell, a man page and the day in monospace.' },
  { id: 'minimal', light: true, name: 'Minimal', who: 'The minimalist', line: 'One note. One clock. Breathe.',
    what: 'Paper, a clock and one note. Nothing else asked for.' },
  { id: 'mission-control', name: 'Mission control', who: 'The maximalist', line: 'Why choose?',
    what: 'Stars drifting behind every card: agenda, tasks, habits, music, weather and a pomodoro.' },
  { id: 'neo-tokyo', name: 'Neo-Tokyo', who: 'The night owl', line: 'Open late.',
    what: "Neon signs humming, the evening's plans, and synthwave on the speakers." },
  { id: 'the-study', name: 'The study', who: 'The scholar', line: 'Footnotes welcome.',
    what: "Antonello's Saint Jerome at his desk, a reading note, the thesis outline and a year ago today." },
  { id: 'the-reader', name: 'The reader', who: 'The bookworm', line: 'Just one more chapter.',
    what: "Alice down the rabbit-hole, Tenniel's White Rabbit, pages read as a habit, and shelves in the half-light." },
  { id: 'studio', name: 'Studio', who: 'The musician', line: 'Hum it before you forget it.',
    what: 'A record turning in a dark room, lyrics in progress, the recorder one key away, and the session on the agenda.' },
  { id: 'the-kitchen', light: true, name: 'The kitchen', who: 'The home cook', line: 'Taste as you go.',
    what: "Something simmering on the stove, tonight's recipe, a timer, the shopping list and the week's dinners." },
  // Light mode only, in the gallery: the hero keeps to the ten above.
  { id: 'the-garden', light: true, hero: false, name: 'The garden', who: 'The gardener', line: 'Plant in spring. Weed forever.',
    what: "Monet's dahlias at Argenteuil, the planting plan, the month ahead, and watering kept as a habit." },
  { id: 'seaside', light: true, hero: false, name: 'Seaside', who: 'The traveller', line: 'Out of office. Mostly.',
    what: "Sorolla's walk along the shore, the day's trip, a packing list, swims as a habit, and music for the train." },
  { id: 'morning-pages', light: true, hero: false, name: 'Morning pages', who: 'The journaler', line: 'Three pages before coffee.',
    what: "Hammershøi's sunlight on a bare floor, the day's pages, a timer, and what you wrote a year ago today." },
  { id: 'the-planner', light: true, hero: false, name: 'The planner', who: 'The organiser', line: 'Every dot in its place.',
    what: "Seurat's Sunday on La Grande Jatte, the day's agenda, tasks, the month on one page and what's coming up." },
];
const big = w => `/_assets/ws-${w.id}.jpg`;
const small = w => `/_assets/ws-${w.id}-small.jpg`;
const clip = w => `/_assets/ws-${w.id}.mp4`;

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, html ? { innerHTML: html } : {});

// A workspace's picture: its clip, large and moving, or its still.
function scene(w, moving) {
  if (moving && !reduce) return el('div', 'scene', `<video src="${clip(w)}" poster="${big(w)}" muted loop playsinline preload="none"></video>`);
  return el('div', 'scene', `<img src="${moving ? big(w) : small(w)}" alt="The ${w.name} workspace" loading="lazy">`);
}
const play = (node, on) => { const v = node.querySelector('video'); if (v) on ? v.play().catch(() => {}) : v.pause(); };

// Hero: crossfade through the workspaces; a chip jumps to one.
const stage = document.getElementById('stage');
const chips = document.getElementById('chips');
const H = W.filter(w => w.hero !== false);
const layers = H.map(w => { const l = el('div', 'layer'); l.dataset.id = w.id; l.append(scene(w, true)); stage.append(l); return l; });
let at = 0, timer;
const show = i => {
  at = (i + H.length) % H.length;
  // Only the one showing plays, so the others don't load until their turn.
  layers.forEach((l, j) => { l.classList.toggle('on', j === at); play(l, j === at); });
  [...chips.children].forEach((c, j) => c.setAttribute('aria-pressed', j === at));
};
H.forEach((w, i) => { const b = el('button', 'chip', w.name); b.onclick = () => { show(i); clearInterval(timer); }; chips.append(b); });
show(0);
if (!reduce) timer = setInterval(() => show(at + 1), 7000);

// Gallery and viewer: a dark set and a light set, with a toggle between them.
const gallery = document.getElementById('gallery');
const viewer = document.getElementById('viewer');
const tone = document.getElementById('tone');
const tile = w => {
  const t = el('button', 'tile');
  // The still, and over it, while pointed at, the clip.
  const still = scene(w);
  t.onmouseenter = () => { if (reduce) return; const s = scene(w, true); s.classList.add('hover-clip'); still.append(s); play(s, true); };
  t.onmouseleave = () => still.querySelector('.hover-clip')?.remove();
  t.append(still, el('span', 'cap', `<b>${w.name}</b><small>${w.who}</small><em>${w.line}</em>`));
  t.onclick = () => {
    const s = scene(w, true);
    viewer.querySelector('.viewer-media').replaceChildren(s);
    play(s, true);
    viewer.querySelector('h3').textContent = w.name;
    viewer.querySelector('.who').textContent = `${w.who}. ${w.line}`;
    viewer.querySelector('.what').textContent = w.what;
    viewer.showModal();
  };
  return t;
};
const sets = [W.filter(w => !w.light).map(tile), W.filter(w => w.light).map(tile)];
sets[0].forEach(t => { t.classList.add('reveal'); gallery.append(t); });

// The toggle: dawn rises behind the page while the tiles turn over, one after another.
let light = false, busy = false;
const turn = (tiles, from, to) => Promise.all(tiles.map((t, i) => t.animate(
  [{ transform: `perspective(1200px) rotateY(${from}deg)`, opacity: from ? 0 : 1 }, { transform: `perspective(1200px) rotateY(${to}deg)`, opacity: to ? 0 : 1 }],
  { duration: 420, delay: i * 70, easing: from ? 'cubic-bezier(0.2, 0.7, 0.2, 1)' : 'cubic-bezier(0.6, 0, 0.8, 0.3)', fill: 'both' }).finished));
tone.onclick = async () => {
  if (busy) return;
  busy = true;
  light = !light;
  tone.setAttribute('aria-pressed', light);
  document.documentElement.classList.toggle('day', light);
  const [out, next] = light ? sets : [sets[1], sets[0]];
  if (!reduce) await turn(out, 0, -90);
  next.forEach(t => t.classList.add('in'));
  gallery.replaceChildren(...next);
  if (!reduce) { await turn(next, 90, 0); next.forEach(t => t.getAnimations().forEach(a => a.cancel())); }
  busy = false;
};
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };

// Workspaces demo: names slide past as the scene changes.
const spaces = document.getElementById('spaces');
['atmospheric', 'hillside', 'neo-tokyo'].forEach((id, i) => {
  const w = W.find(x => x.id === id);
  const s = scene(w);
  s.style.animationDelay = `${i * -4}s`;
  s.append(el('span', 'tag', w.name));
  spaces.append(s);
});

// Sections rise into view once.
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(n => io.observe(n));

// Scroll: one frame loop sets how far things have come into view, which step each story is on, and which words are lit.
{
  const hero = document.querySelector('.hero');
  const stories = [...document.querySelectorAll('.scrolly')];
  // Big text splits into words that light up as the line passes up the screen.
  const texts = [...document.querySelectorAll('.words')].map(p => {
    p.innerHTML = p.textContent.split(/(\s+)/).map(w => /\s/.test(w) ? w : `<span class="w">${w}</span>`).join('');
    return [p, [...p.querySelectorAll('.w')]];
  });
  // The journal: the Planner and the Daily Log, as Atrium draws them with bullet journal markers. Each line says in
  // which steps it shows and its marker in each.
  const journal = [...document.querySelectorAll('#bujo .bj li')];
  const setJournal = step => journal.forEach(li => {
    li.classList.toggle('gone', !li.dataset.in.includes(step));
    const m = li.dataset.m, mark = li.querySelector('.m');
    if (m && mark) {
      const k = m[Math.min(step, m.length - 1)];
      if (mark.dataset.k !== k) { mark.dataset.k = k; mark.classList.remove('flip'); void mark.offsetWidth; mark.classList.add('flip'); }
    }
    const r = li.querySelector('small[data-r]');
    if (r) r.textContent = r.dataset.r.split('|')[step] || '';
    li.classList.toggle('moved', mark?.dataset.k === '>');
  });
  setJournal(reduce ? 2 : 0);
  // The file's lines come in once it's in view.
  const file = document.querySelector('.file');
  const fio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && file.classList.add('in')), { threshold: 0.3 });
  if (file) fio.observe(file);

  // Headings: each word in a mask of its own, rising in turn. Emphasis stays around its words.
  let n = 0;
  const mask = node => [...node.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) return f.append(w);
        const m = el('span', 'mask'); const inner = el('span'); inner.textContent = w; inner.style.setProperty('--i', n++); m.append(inner); f.append(m);
      });
      c.replaceWith(f);
    } else mask(c);
  });
  document.querySelectorAll('.intro h2, .feature h3, .price-card h2').forEach(h => { n = 0; mask(h); });
  // Module cells come in one after another, and a soft light follows the pointer across the grid.
  const grid = document.querySelector('.modules');
  grid?.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i));
  grid?.addEventListener('pointermove', e => grid.querySelectorAll('li').forEach(li => {
    const r = li.getBoundingClientRect();
    li.style.setProperty('--mx', `${e.clientX - r.left}px`); li.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
  grid?.addEventListener('pointerleave', () => grid.querySelectorAll('li').forEach(li => li.style.removeProperty('--mx')));
  const bar = document.querySelector('.topbar');

  const frame = () => {
    const vh = innerHeight;
    bar.classList.toggle('solid', scrollY > vh * 0.6);
    hero.style.setProperty('--out', Math.min(1, Math.max(0, scrollY / (vh * 0.8))).toFixed(3));
    for (const m of document.querySelectorAll('.feature .shot, .feature .demo, .gallery .tile, .price-card')) {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      m.style.setProperty('--in', Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.6))).toFixed(3));
    }
    for (const s of stories) {
      const r = s.getBoundingClientRect();
      const n = +s.dataset.steps;
      const p = Math.min(0.999, Math.max(0, -r.top / (r.height - vh)));
      const step = Math.floor(p * n);
      if (s.dataset.step !== String(step)) {
        s.dataset.step = step;
        s.querySelectorAll('.steps li').forEach((li, i) => li.classList.toggle('on', i === step));
        if (s.id === 'bujo') setJournal(step);
      }
      // The timer counts down through its own step.
      if (s.id === 'flow') s.querySelector('.mins').textContent = step === 0 ? `${String(Math.ceil(25 * (1 - p * n))).padStart(2, '0')}:00` : '00:00';
    }
    for (const [p, ws] of texts) {
      const r = p.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = Math.round(t * ws.length);
      ws.forEach((w, i) => w.classList.toggle('lit', i < lit));
    }
  };
  if (reduce) {
    stories.forEach(s => { s.dataset.step = s.dataset.steps - 1; s.querySelectorAll('.steps li').forEach(li => li.classList.add('on')); });
    texts.forEach(([, ws]) => ws.forEach(w => w.classList.add('lit')));
  } else {
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } }, { passive: true });
    addEventListener('resize', frame);
    frame();
  }
}
