import { PINK, currentColor, saveColor } from './avatar-theme.js';
const byId = (id) => document.getElementById(id);
const all = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));
const rooms = all('[data-room]');
const stage = byId('stage'),
  reading = byId('reading'),
  pages = byId('pages');
const aliases = {
  profile: 'lobby',
  about: 'lobby',
  map: 'lobby',
  contents: 'lobby',
  signal: 'lobby',
  top: 'lobby',
  work: 'works',
  reliability: 'works',
  connect: 'feed',
  next: 'feed',
  help: 'tutorial',
};
const legacy = [
  'inventory',
  'ending',
  'settings',
  'philosophy',
  'experience',
  'context',
  'connection',
  'knowledge',
];
const get = (k) => {
  try {
    return localStorage.getItem('sf-rooms-' + k);
  } catch {
    return null;
  }
};
function save(k, value) {
  try {
    localStorage.setItem('sf-rooms-' + k, value);
  } catch {}
}
const start = get('visited') ? 'lobby' : 'tutorial';
let room,
  game,
  loading = false,
  readOnly = get('read') === 'yes',
  failed = false;
const done = new Set();
const lists = new Map();
function task(key) {
  if (room?.id !== 'tutorial' || !key || done.has(key)) return;
  done.add(key);
  const li = document.querySelector('[data-task="' + key + '"]');
  if (li) {
    li.classList.add('done');
    li.setAttribute('aria-label', li.innerText + ' 完了');
  }
}
function setMode() {
  stage.hidden = readOnly || failed;
  if (stage.hidden && document.body.classList.contains('wide'))
    byId('expand').click();
  document.body.classList.toggle('reading', stage.hidden);
  reading.textContent = readOnly ? '3Dで遊ぶ' : '読むモード';
  reading.hidden = failed;
  game?.pause(stage.hidden);
}
function linkTo(id) {
  if (location.hash === '#' + id) route();
  else location.hash = id;
}
function inspect(index) {
  if (
    document.body.classList.contains('wide') &&
    room.id !== 'lobby' &&
    room.id !== 'tutorial'
  )
    byId('expand').click();
  if (room.id === 'tutorial') {
    task('door');
    linkTo('lobby');
    return;
  }
  const item = lists.get(room)[index];
  if (!item) return;
  if (room.id === 'contact') {
    item.focus();
    item.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (item.id) linkTo(item.id);
  else item.click();
}
function route() {
  let key = location.hash.slice(1) || start;
  if (legacy.includes(key)) {
    location.replace('/harbor/' + location.hash);
    return;
  }
  if (/^career-\d{4}$/.test(key))
    key =
      all('#career article').find((a) => a.id.startsWith(key))?.id || 'career';
  if (key === 'tutorial' && (failed || readOnly)) {
    location.replace('#lobby');
    return;
  }
  const target = byId(Object.hasOwn(aliases, key) ? aliases[key] : key);
  const next = target?.closest('[data-room]') || byId('lobby');
  if (next.id !== 'tutorial') save('visited', 'yes');
  if (next !== room || target?.id !== 'playroom-beat') stopBeat();
  const changed = room !== next;
  room = next;
  const training = room.id === 'tutorial';
  byId('guide').href = training ? '#lobby' : '#tutorial';
  byId('guide').textContent = training ? 'ロビーへ →' : '操作ガイド';
  for (const el of rooms) el.hidden = el !== room;
  const cards = lists.get(room);
  const selected = Math.max(0, cards.indexOf(target));
  cards.forEach((item, i) => {
    if (item.id) item.hidden = i !== selected;
  });
  all('.tabs a', room).forEach((a, i) =>
    a.setAttribute('aria-current', String(i === selected)),
  );
  all('.rail a,.mast a').forEach((a) =>
    a.setAttribute('aria-current', String(a.hash === '#' + room.id)),
  );
  document.querySelector('.back').hidden = ['tutorial', 'lobby'].includes(
    room.id,
  );
  byId('place').textContent = room.dataset.room;
  document.title =
    room.querySelector('h1,h2').textContent + ' | Shunta Furukawa';
  if (changed)
    game?.enter(
      room.id,
      cards.map((x) => x.dataset.stop),
      accent,
    );
  if (target?.matches('article')) game?.focus(selected);
  if (!changed || location.hash) {
    const heading =
      room.querySelector('article:not([hidden]) h3,h1') ||
      room.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  pages.scrollTop = 0;
  window.scrollTo(0, 0);
  if (target?.matches('article') && matchMedia('(max-width:850px)').matches) {
    room.querySelector('.tabs')?.scrollIntoView({ block: 'start' });
  }
}
async function launch() {
  if (game || loading || failed || readOnly) return;
  loading = true;
  try {
    const module = await import(stage.dataset.scene);
    game = await module.createStage(byId('viewport'), stage.dataset.model, {
      task,
      inspect,
      fail,
    });
    game.enter(
      room.id,
      lists.get(room).map((c) => c.dataset.stop),
      accent,
    );
    const index = lists
      .get(room)
      .findIndex((a) => a.id === location.hash.slice(1));
    if (index >= 0) game.focus(index);
    setMode();
  } catch (e) {
    console.warn(e);
    fail();
  }
}
function fail() {
  failed = true;
  byId('notice').hidden = false;
  byId('notice').textContent = '3Dを表示できないため、読むモードで開きました。';
  setMode();
  if (room.id === 'tutorial') location.replace('#lobby');
}
let accent;
function applyTheme(color) {
  if (color === accent) return;
  accent = color;
  byId('theme-color').value = color;
  const [r, g, b] = color
    .slice(1)
    .match(/../g)
    .map((v) => {
      const s = parseInt(v, 16) / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  document.documentElement.style.setProperty('--accent', color);
  document.documentElement.style.setProperty(
    '--ink',
    luma > 0.18 ? '#09090d' : 'white',
  );
  document.documentElement.style.setProperty(
    '--label',
    luma < 0.19 ? 'color-mix(in srgb,var(--accent) 55%,white)' : color,
  );
  game?.setColor(color);
}
function init() {
  const theme = byId('theme');
  theme.hidden = false;
  const restore = () => applyTheme(currentColor());
  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', restore);
  function choose(color) {
    applyTheme(color);
    byId('color-status').textContent = saveColor(color)
      ? ''
      : 'この画面だけに反映しました';
  }
  byId('theme-color').onchange = (e) => choose(e.target.value);
  byId('reset-pink').onclick = () => choose(PINK);
  document.addEventListener('pointerdown', (e) => {
    if (!theme.contains(e.target)) theme.open = false;
  });
  const expand = byId('expand');
  function wide(active) {
    document.body.classList.toggle('wide', active);
    expand.setAttribute('aria-pressed', String(active));
    expand.textContent = active ? '本文を表示' : '広く見る';
  }
  expand.onclick = () => wide(!document.body.classList.contains('wide'));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      wide(false);
      theme.open = false;
    }
  });
  window.addEventListener('hashchange', () => wide(false));
  const url = new URL(location.href);
  if (['A', 'B', 'C'].some((k) => url.searchParams.has(k))) {
    location.replace('/harbor/' + url.search + url.hash);
    return;
  }
  for (const r of rooms) {
    const entries = all('[data-stop]', r);
    lists.set(r, entries);
    if (!entries[0]?.dataset.tab) continue;
    const tabs = document.createElement('nav');
    tabs.className = 'tabs';
    tabs.setAttribute(
      'aria-label',
      r.querySelector('h2').textContent + 'の項目',
    );
    for (const item of entries) {
      const a = document.createElement('a');
      a.href = '#' + item.id;
      a.textContent = item.dataset.tab;
      tabs.append(a);
    }
    entries[0].before(tabs);
  }
  reading.onclick = () => {
    readOnly = !readOnly;
    save('read', readOnly ? 'yes' : 'no');
    setMode();
    if (readOnly && room.id === 'tutorial') linkTo('lobby');
    launch();
  };
  byId('timeline').hidden = false;
  byId('timeline').onclick = () => {
    byId('timeline').hidden = true;
    const link = byId('feed-x').querySelector('a').cloneNode(true);
    link.className = 'twitter-timeline';
    link.dataset.height = '430';
    link.dataset.theme = 'dark';
    const script = document.createElement('script');
    script.src = 'https://platform.twitter.com/widgets.js';
    script.async = true;
    byId('tweets').append(link, script);
  };
  byId('beat').hidden = false;
  document.body.classList.add('enhanced');
  if (!location.hash)
    history.replaceState(null, '', '#' + (readOnly ? 'lobby' : start));
  window.addEventListener('hashchange', route);
  route();
  setMode();
  launch();
}
// Single clock for note positions and scoring. Starting audio requires a tap.
const hit = byId('hit'),
  lane = byId('lane'),
  score = byId('score');
let raf = 0,
  begin = 0,
  notes = [],
  points = 0,
  audio;
function stopBeat() {
  cancelAnimationFrame(raf);
  raf = 0;
  lane.replaceChildren();
  hit.textContent = 'スタート';
  score.textContent = '';
}
function tick(now) {
  for (const n of notes) {
    const delta = n.at - now;
    n.el.style.left = 24 + delta / 16 + '%';
    if (delta <= 0 && !n.played) {
      n.played = true;
      if (audio?.state === 'running') {
        const tone = audio.createOscillator(),
          gain = audio.createGain();
        gain.gain.setValueAtTime(0.09, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          audio.currentTime + 0.11,
        );
        tone.frequency.value = n.idx % 4 === 0 ? 880 : 540;
        tone.connect(gain).connect(audio.destination);
        tone.start();
        tone.stop(audio.currentTime + 0.12);
      }
    }
  }
  if (now > begin + 11 * 600 + 320) {
    stopBeat();
    score.textContent = points + ' / 12　もう一度遊べます';
    return;
  }
  raf = requestAnimationFrame(tick);
}
hit.onclick = () => {
  const now = performance.now();
  if (!raf) {
    try {
      audio ??= new AudioContext();
      audio.resume().catch(() => {});
    } catch {}
    begin = now + 1100;
    points = 0;
    notes = Array.from({ length: 12 }, (_, idx) => ({
      idx,
      at: begin + 600 * idx,
      el: lane.appendChild(document.createElement('i')),
    }));
    hit.textContent = 'タップ！';
    score.textContent = '0 / 12';
    tick(now);
    return;
  }
  const n = notes.find((n) => !n.hit && Math.abs(n.at - now) <= 145);
  if (n) {
    n.hit = true;
    n.el.hidden = true;
    points++;
  }
  score.textContent = (n ? 'HIT！' : 'もう少し！') + '　' + points + ' / 12';
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopBeat();
});
window.addEventListener(
  'keydown',
  (e) => {
    if (e.key === ' ' && raf && !e.target.closest?.('a,button,summary,input')) {
      e.preventDefault();
      if (!e.repeat) hit.click();
    }
  },
  true,
);
init();
