import { icon } from './keepsakes.js';
import { createTitle } from './room-title.js';
import { createDialogue } from './room-dialogue.js';
import { starDrop } from './star-drop.js';
import { createBag } from './room-bag.js';
import { souvenirs } from './room-items.js';
import { PINK, saveColor } from './avatar-theme.js';
const byId = (id) => document.getElementById(id);
const all = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));
const rooms = all('[data-room]');
const stage = byId('stage'),
  reading = byId('reading'),
  pages = byId('pages');
const aliases = {
  about: 'profile',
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
const layout = document.querySelector('.layout');
const titleScreen = byId('title-screen');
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
  if (key === 'chip') byId('hint').textContent = '正面のゲートへ';
  const li = document.querySelector('[data-task="' + key + '"]');
  if (li) {
    li.classList.add('done');
    li.setAttribute('aria-label', li.innerText + ' 完了');
  }
}

const panel = byId('panel');
const voice = byId('pickup-voice');
const dialogue = createDialogue(voice, document.querySelector('.layout'));
const home = byId('lobby');
const bag = createBag(() => localStorage);
const title = createTitle(bag, (destination) => {
  done.clear();
  for (const li of all('[data-task]')) {
    li.classList.remove('done');
    li.removeAttribute('aria-label');
  }
  history.replaceState(null, '', '#' + destination);
  route();
});
const catalog = new Map(souvenirs.map((item) => [item.id, item]));
const locked = (el) => el.dataset.locked === 'true';
let receipt, hintTimer;
let selectedItem;
function hint(text) {
  clearTimeout(hintTimer);
  const el = byId('hint');
  el.textContent = text;
  el.hidden = false;
  hintTimer = setTimeout(() => {
    el.hidden = true;
  }, 5000);
}
// The inventory is the mission log. Old saves, out-of-order finds and
// slot switches need no separate flags or migration.
const chapters = all('[data-chapter]').map((card, index) => {
  const key = card.dataset.chapter;
  const ids = souvenirs
    .map(({ id }) => id)
    .filter((id) => id === key || id.startsWith(key + '-'));
  return { card, ids, number: '0' + (index + 1) };
});
function updateMissions() {
  const profile = bag.has('profile');
  let cleared = 0;
  for (const { card, ids, number } of chapters) {
    const count = ids.filter((id) => bag.has(id)).length;
    const complete = count === ids.length;
    if (complete) cleared++;
    card.classList.toggle('cleared', complete);
    card.querySelector('small').textContent =
      'MISSION ' +
      number +
      '   /   ' +
      (card.dataset.chapter === 'profile'
        ? 'LOBBY'
        : byId(card.dataset.chapter).dataset.room) +
      '　' +
      (complete ? '✓ CLEAR' : count + ' / ' + ids.length);
  }
  byId('mission-link').querySelector('span').textContent =
    cleared + ' / ' + chapters.length;
  for (const gate of all('#lobby .directory a')) {
    const prefix = gate.hash.slice(1) + '-';
    gate.dataset.pending = String(
      souvenirs.some(({ id }) => id.startsWith(prefix) && !bag.has(id)),
    );
  }
  const objective = byId('objective');
  objective.hidden = room !== home || profile || cleared === chapters.length;
  objective.querySelector('small').textContent = 'MISSION 01　›';
  objective.querySelector('strong').textContent = '僕は誰だ？';
}
function updateItems() {
  updateMissions();
  for (const item of souvenirs)
    byId(item.id).dataset.locked = String(!bag.has(item.id));
  for (const note of all('[data-pair]'))
    note.hidden =
      !bag.has(note.dataset.pair) || !bag.has(note.closest('article').id);
  for (const a of all('.links a[href^="#"]'))
    a.hidden = !bag.has(a.hash.slice(1));
  for (const group of all('.links')) {
    const title = group.previousElementSibling;
    if (title?.matches('h4'))
      title.hidden = !group.querySelector('a:not([hidden])');
  }
  const count = bag.count(),
    progress = count + ' / ' + souvenirs.length;
  byId('count').textContent = byId('progress').textContent = progress;
  byId('meter').max = souvenirs.length;
  byId('meter').style.setProperty('--total', souvenirs.length);
  byId('meter').value = count;
  const rate = Math.floor((100 * count) / souvenirs.length) + '%';
  byId('percent').textContent = byId('rate').textContent = rate;
  byId('pause').setAttribute(
    'aria-label',
    'ゲームメニュー　持ち物 ' + progress + '　' + rate,
  );
  byId('memory').querySelector('strong').textContent = bag.has('profile')
    ? '古川 俊太'
    : '？？？';
  byId('save-state').textContent = bag.persistent
    ? 'この端末に自動保存'
    : 'この画面でのみ有効';
}
function renderBag() {
  const complete = bag.count() === souvenirs.length;
  byId('album-complete').hidden = !complete;
  const collected = [],
    missing = [];
  souvenirs.forEach(({ id, name }, i) => {
    const item = byId(id),
      owned = bag.has(id);
    const location =
      id === 'profile'
        ? 'ロビー'
        : item.closest('section').querySelector('h2').textContent;
    const row = document.createElement('li');
    const entry = document.createElement(owned ? 'a' : 'button');
    if (owned) entry.href = '#' + id;
    else entry.disabled = true;
    const serial = document.createElement('small'),
      text = document.createElement('strong'),
      meta = document.createElement('span');
    serial.textContent = String(i + 1).padStart(2, '0');
    text.textContent = owned ? name : '？？？';
    meta.textContent = owned ? item.dataset.tab + '　›' : location;
    entry.append(serial, icon(id), text, meta);
    row.append(entry);
    (owned ? collected : missing).push(row);
  });
  // Group acquired entries at the top without changing their collection numbers.
  byId('items').replaceChildren(...collected, ...missing);
}
function setMode() {
  stage.hidden = readOnly || failed;
  document.body.classList.toggle('reading', stage.hidden);
  byId('reader').hidden = !stage.hidden;
  byId('play').hidden = reading.hidden = failed;
  reading.querySelector('span').textContent = stage.hidden
    ? '3Dモードに戻す'
    : '軽量モード';
  if (stage.hidden) {
    game?.leave();
    panel.close();
    document.querySelector('.layout').append(pages);
  } else panel.append(pages);
  pages.hidden = false;
}
function linkTo(id) {
  if (location.hash === '#' + id) route();
  else location.hash = id;
}
const reward = byId('reward'),
  take = byId('take'),
  choices = byId('prize-options');
let scene;
function closeReward() {
  scene?.stop();
  scene = undefined;
  reward.close();
  take.disabled = false;
}
function award(id, complete) {
  panel.close();
  game?.freeze(true);
  const art = byId('prize-art');
  byId('prize-name').textContent = catalog.get(id).name;
  art.replaceChildren(icon(id));
  scene = stage.hidden ? null : game?.reveal(id);
  art.hidden = !!scene;
  choices.hidden = true;
  reward.className = scene ? 'live' : '';
  reward.showModal();
  take.focus();
  const choose = () => {
    reward.className = 'packed';
    choices.hidden = false;
    take.disabled = true;
    if (!reward.open) reward.showModal();
    byId('examine').focus();
  };
  const packed = () => {
    closeReward();
    if (id === 'profile' || complete) dialogue.play(complete, choose);
    else choose();
  };
  take.onclick = () => {
    take.disabled = true;
    reward.classList.add('packing');
    if (scene) scene.pack(packed);
    else packed();
  };
  byId('examine').onclick = () => {
    closeReward();
    receipt = id;
    linkTo(id);
  };
  byId('keep').onclick = () => {
    closeReward();
    resume();
  };
  reward.oncancel = (event) => {
    event.preventDefault();
    if (choices.hidden) take.click();
    else byId('keep').click();
  };
}
function collect(id) {
  if (bag.collect(id, accent)) {
    const chapter = chapters.find(({ ids }) => ids.includes(id));
    const complete = bag.count() === souvenirs.length;
    const banner = byId('mission-clear');
    banner.href = complete ? '#inventory' : '#missions';
    banner.textContent = complete
      ? '◆　MEMORY COMPLETE　結末を見る →'
      : chapter.ids.every((key) => bag.has(key))
        ? '✓　MISSION ' + chapter.number + ' CLEAR　›'
        : '◆　MEMORY　' + bag.count() + ' / ' + souvenirs.length + '　›';

    updateItems();
    game?.refreshItems();
    award(id, complete);
  }
}
function inspect(index) {
  if (index === -1) {
    collect('profile');
    return;
  }
  if (index === -2) {
    linkTo('lobby');
    return;
  }
  if (room.id === 'tutorial') {
    task('door');
    linkTo('lobby');
    return;
  }
  const item = lists.get(room)[index];
  if (!item) return;
  if (!stage.hidden && locked(item) && game?.operate) {
    const studio = byId('studio');
    byId('receipt').hidden = true;
    game.operate(studio, item, () => {
      if (panel.open && !studio.hidden && locked(item)) collect(item.id);
    });
    show(studio, room.dataset.room);
    return;
  }
  if (item.id && catalog.has(item.id)) collect(item.id);
  else linkTo(item.id || item.hash.slice(1));
}
function dismiss() {
  selectedItem = undefined;
  panel.close();
  byId('theme').open = false;
  game?.freeze(false);
  byId('viewport').focus({ preventScroll: true });
}
function resume() {
  stopBeat();
  stopStars();
  history.replaceState(null, '', '#' + room.id);
  dismiss();
  if (stage.hidden) route();
}
function show(section, title, paused = false) {
  for (const el of rooms) el.hidden = el !== section;
  byId('options').hidden = !paused;
  panel.classList.toggle('player-menu', paused);
  byId('reader').hidden = !stage.hidden || paused;
  if (paused) {
    byId('area').textContent = room.dataset.room;
    for (const tab of all('.commands a')) {
      if (tab.hash === '#' + section.id)
        tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
    byId('menu-body').scrollTop = 0;
  }
  byId('compass').hidden = !stage.hidden || paused || bag.has('profile');
  const back = byId('back-panel');
  back.hidden = paused || stage.hidden;
  const toBag = section.id === 'locked' || !byId('receipt').hidden;
  back.textContent = toBag ? '← 持ち物' : '← メニュー';
  back.onclick = () =>
    linkTo(
      toBag
        ? 'inventory'
        : section.id === 'tutorial' || section.id === 'contact'
          ? 'system'
          : 'menu',
    );
  if (stage.hidden) {
    window.scrollTo(0, 0);
    return;
  }
  game?.freeze(true);
  byId('panel-title').textContent = title;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  (paused
    ? document.querySelector('.commands [aria-current]')
    : byId('close-panel')
  ).focus({ preventScroll: true });
}
function menu() {
  if (!stage.hidden && !panel.open) linkTo('menu');
}
function loadRoom(previousId) {
  if (game && !stage.hidden)
    game.enter(room, lists.get(room), accent, previousId);
}
// In low-power mode each numbered spot still takes a deliberate search.
function searchRoom() {
  byId('search-title').textContent = room.querySelector('h2').textContent;
  byId('spots').replaceChildren(
    ...lists.get(room).map((item, i) => {
      const button = document.createElement('button');
      button.className = 'row';
      const date = item.dataset.date;
      const number = date
        ? date.slice(0, 4) + '.' + date.slice(4)
        : String(i + 1).padStart(2, '0');
      button.textContent = locked(item)
        ? '◆　' + number + '　？？？ を拾う'
        : item.dataset.tab + ' →';
      if (bag.has(item.id)) {
        button.disabled = true;
        button.textContent = number + '　取得済み';
      }
      button.onclick = () => inspect(i);
      return button;
    }),
  );
  show(byId('search'), room.dataset.room);
}
function route() {
  if (reward.open) closeReward();
  if (!voice.hidden) dialogue.stop();
  let key = location.hash.slice(1) || 'title';
  if (key === 'title') {
    selectedItem = undefined;
    if (room) bag.play(room.id, true);
    clearTimeout(hintTimer);
    stopBeat();
    stopStars();
    panel.close();
    game?.leave();
    stage.hidden = layout.hidden = true;
    room = null;
    document.title = 'Shunta Furukawa';
    title.show();
    return;
  }
  const starting = !room;
  if (starting) {
    title.hide();
    layout.hidden = false;
    updateItems();
    applyTheme(bag.color);
    setMode();
  }
  if (legacy.includes(key)) {
    location.replace('/harbor/' + location.hash);
    return;
  }
  if (/^career-\d{4}$/.test(key))
    key =
      all('#career article').find((a) => a.id.startsWith(key))?.id || 'career';
  if (Object.hasOwn(aliases, key)) key = aliases[key];
  if (key === 'tutorial' && stage.hidden) key = 'lobby';
  stopBeat();
  stopStars();
  const target = byId(key);
  const article = target?.matches('article[data-stop]') ? target : null;
  const overlay =
    article ||
    [
      'contact',
      'profile',
      'guide',
      'menu',
      'inventory',
      'missions',
      'system',
    ].includes(key);
  const next = overlay
    ? room || article?.closest('section') || home
    : target?.matches('section[data-src]')
      ? target
      : home;
  const previousId = room?.id;
  const changed = room !== next;
  room = next;
  if (changed && !overlay) bag.play(room.id);
  if (changed) {
    clearTimeout(hintTimer);
    const training = room.id === 'tutorial';
    byId('skip-hud').hidden = !training;
    byId('place').textContent = room.dataset.room;
    const tip = byId('hint');
    tip.hidden = !training;
    if (training)
      tip.textContent = matchMedia('(pointer:coarse)').matches
        ? '左下のスティックでチップを拾おう'
        : 'W A S D  ／  矢印キーでチップを拾おう';
    updateMissions();
    loadRoom(previousId);
    if (starting && !game) launch();
  }
  document.title = room.dataset.room + ' | Shunta Furukawa';
  byId('receipt').hidden = true;
  const fresh = receipt === key;
  receipt = undefined;
  byId('mission-clear').hidden = !fresh || !byId('mission-clear').textContent;
  if (['menu', 'inventory', 'missions', 'system'].includes(key)) {
    const page = key === 'menu' ? byId('inventory') : target;
    if (page.id === 'inventory') renderBag();
    if (page.id !== 'system') byId('theme').open = false;
    show(page, 'MENU', true);
    if (selectedItem && page.id === 'inventory') {
      const entry = all('#items a').find((a) => a.hash === selectedItem.hash);
      if (entry) {
        byId('menu-body').scrollTop = selectedItem.top;
        entry.focus({ preventScroll: true });
        entry.scrollIntoView({ block: 'nearest' });
      }
      selectedItem = undefined;
    }
    return;
  }
  if (key === 'guide') {
    show(byId('tutorial'), 'HOW TO PLAY');
    return;
  }
  if (key === 'contact') {
    show(target, 'CONTACT');
    return;
  }
  if (article || key === 'profile') {
    const item = catalog.get(key);
    if (article?.closest('section').id !== 'playroom' && !bag.has(key)) {
      byId('clue').textContent =
        key === 'profile'
          ? 'ロビーの中央にあるコンパスを調べよう。'
          : article.closest('section').querySelector('h2').textContent +
            'の部屋で、アイテムを探そう。';
      show(byId('locked'), 'LOCKED');
      return;
    }
    if (item) {
      byId('receipt').hidden = false;
      byId('loot').textContent = item.name + (fresh ? ' を手に入れた！' : '');
      byId('record').textContent = fresh
        ? bag.persistent
          ? (key.startsWith('skills-')
              ? 'スキルを取り戻した'
              : '記憶が戻った') + '　·　持ち物に保存しました'
          : '端末に保存できません。今回のみ有効です。'
        : '';
    }
    byId('receipt').querySelector('canvas')?.remove();
    if (item) byId('receipt').prepend(icon(key));
    const section = target.closest('section');
    if (fresh && section === room && !stage.hidden && game?.receipt) {
      byId('record').textContent =
        game.receipt(key) + '　' + byId('record').textContent;
    }
    if (fresh && section.id === 'works' && !stage.hidden) {
      const stops = lists.get(section);
      const count = stops.filter((stop) => !locked(stop)).length;
      byId('record').textContent =
        (count === stops.length
          ? 'ON AIR　放送開始！'
          : '放送準備　' + count + ' / ' + stops.length) +
        '　' +
        byId('record').textContent;
    }
    if (fresh && section.id === 'career') {
      const stops = lists.get(section);
      const total = stops.length;
      const found = stops.filter((stop) => !locked(stop)).length;
      const status =
        found === total
          ? stage.hidden
            ? '全駅の記録を集めました！'
            : '全駅の記録を集めました！ 列車が発車します。'
          : '時の駅　' + found + ' / ' + total;
      byId('record').textContent = status + '　' + byId('record').textContent;
    }
    if (fresh && bag.count() === souvenirs.length)
      byId('record').textContent += '　◆ すべての記憶が戻った！ 持ち物を開こう';
    for (const card of all('article', section)) card.hidden = card !== target;
    show(section, section.dataset.room);
    if (item && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const turn =
        key === 'profile'
          ? 'perspective(750px) rotateY(-87deg)'
          : 'translateY(18px)';
      target.animate(
        [
          { opacity: 0, transform: turn },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 350, easing: 'ease-out' },
      );
    }
    return;
  }
  if (stage.hidden) {
    if (room === home) show(home, 'LOBBY');
    else searchRoom();
  } else dismiss();
}
async function launch() {
  if (loading || failed || readOnly) return;
  if (game) {
    loadRoom();
    return;
  }
  stage.setAttribute('aria-busy', 'true');
  byId('transit').hidden = false;
  byId('transit').querySelector('strong').textContent = room.dataset.room;
  loading = true;
  try {
    const module = await import(stage.dataset.scene);
    game = await module.createStage(byId('viewport'), stage.dataset.model, {
      task,
      inspect,
      hint,
      fail,
    });
    loading = false;
    if (!room) return;
    loadRoom();
    game.freeze(panel.open);
  } catch (e) {
    console.warn(e);
    fail();
  }
}
function fail() {
  failed = true;
  byId('notice').hidden = false;
  byId('notice').textContent = '3Dを表示できないため、軽量モードで開きました。';
  setMode();
  route();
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
  function restore() {
    if (!titleScreen.hidden) {
      title.refresh();
      return;
    }
    bag.refresh();
    updateItems();
    applyTheme(bag.color);
    game?.refreshItems();
    if (panel.open || stage.hidden || !voice.hidden || reward.open) route();
  }
  updateItems();
  applyTheme(bag.color);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) restore();
  });
  window.addEventListener('storage', (e) => {
    if (!e.key || ['shunta-save-slots-v1', 'sf-rooms-color'].includes(e.key))
      restore();
  });
  byId('compass').onclick = () => collect('profile');
  function choose(color) {
    applyTheme(color);
    byId('color-status').textContent =
      bag.persistent && saveColor(color) ? '' : 'この画面だけに反映しました';
  }
  byId('theme-color').onchange = (e) => choose(e.target.value);
  byId('reset-pink').onclick = () => choose(PINK);
  document.addEventListener('click', (e) => {
    if (!theme.contains(e.target)) theme.open = false;
  });
  byId('pause').onclick = menu;
  byId('resume').onclick = resume;
  byId('close-panel').onclick = resume;
  panel.oncancel = (e) => {
    e.preventDefault();
    resume();
  };
  panel.onclick = (e) => {
    if (e.target === panel) resume();
  };
  window.addEventListener('keydown', (e) => {
    if (
      reward.open ||
      e.repeat ||
      !voice.hidden ||
      stage.hidden ||
      panel.open ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey
    )
      return;
    if (e.key === 'Escape') {
      e.preventDefault();
      menu();
    }
    if (e.key.toLowerCase() === 'i') {
      e.preventDefault();
      linkTo('inventory');
    }
  });
  pages.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      e.preventDefault();
      if (a.closest('#items'))
        selectedItem = { hash: a.hash, top: byId('menu-body').scrollTop };
      linkTo(a.hash.slice(1));
    }
  });
  const url = new URL(location.href);
  if (['A', 'B', 'C'].some((k) => url.searchParams.has(k))) {
    location.replace('/harbor/' + url.search + url.hash);
    return;
  }
  for (const r of rooms) lists.set(r, all('[data-stop]', r));
  reading.onclick = byId('play').onclick = () => {
    readOnly = !readOnly;
    save('read', readOnly ? 'yes' : 'no');
    history.replaceState(
      null,
      '',
      '#' + (readOnly && room.id === 'tutorial' ? 'lobby' : room.id),
    );
    setMode();
    route();
    if (!readOnly) launch();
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
  window.addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && room) bag.play(room.id, true);
  });
  route();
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
const stopStars = starDrop(byId('sky-game'), get, save);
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
  if (document.hidden) {
    stopBeat();
    stopStars();
  }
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
