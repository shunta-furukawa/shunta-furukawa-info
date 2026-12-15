import { souvenirs } from './room-items.js';

const byId = (id) => document.getElementById(id);
const date = new Intl.DateTimeFormat('ja-JP', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const labels = {
  new: ['NEW GAME', '空きファイルを選択'],
  load: ['CONTINUE', 'セーブを読み込む'],
  reset: ['RESET', 'リセットするファイルを選択'],
};
export function createTitle(bag, begin) {
  const screen = byId('title-screen');
  const files = byId('files');
  const list = byId('file-list');
  const note = byId('file-note');
  const back = byId('files-back');
  const erase = byId('erase-file');
  const status = byId('title-status');
  let mode, pending;
  const slots = [0, 1, 2];
  function refresh(message = '') {
    bag.refresh();
    const used = slots.filter((i) => bag.file(i)).length;
    byId('title-load').disabled = !used;
    byId('title-reset').disabled = !used || !bag.persistent;
    byId('title-new').disabled = used === slots.length;
    status.textContent = !bag.persistent
      ? '端末に保存できないため、今回のみのプレイです。'
      : message ||
        (used === slots.length
          ? '空きがありません。新しく始めるには1枠リセットしてください。'
          : '');
  }
  function choose(key, message = '') {
    mode = key;
    pending = null;
    erase.hidden = true;
    back.textContent = '戻る';
    byId('files-mode').textContent = labels[key][0];
    byId('files-heading').textContent = labels[key][1];
    note.textContent =
      message ||
      (key === 'reset'
        ? '選択後に確認画面が開きます。'
        : 'この端末に自動保存されます。');
    if (!bag.persistent) note.textContent = 'この画面でのみ有効です。';
    list.replaceChildren();
    for (const i of slots) {
      const file = bag.file(i);
      const row = document.createElement('button');
      row.disabled = key === 'new' ? !!file : !file;
      const label = document.createElement('strong');
      label.textContent = 'FILE 0' + (i + 1);
      const info = document.createElement('span');
      const time = document.createElement('small');
      if (file) {
        info.textContent =
          byId(file.room).dataset.room +
          '　◆ ' +
          file.count +
          ' / ' +
          souvenirs.length;
        time.textContent =
          '最終プレイ　' +
          (file.played ? date.format(file.played) : '記録なし');
      } else info.textContent = '空きファイル';
      row.append(label, info, time);
      row.onclick = () => {
        bag.refresh();
        if (bag.file(i)?.version !== file?.version) {
          choose(key, 'データが更新されました。もう一度選択してください。');
          return;
        }
        if (key === 'reset') {
          pending = { i, version: file.version };
          byId('files-heading').textContent =
            'FILE 0' + (i + 1) + ' をリセット？';
          list.replaceChildren(row);
          row.disabled = true;
          note.textContent =
            'この枠の記憶と進行を消去します。元に戻せません。ほかの枠と旧ハーバーの進行は残ります。';
          back.textContent = 'キャンセル';
          erase.hidden = false;
          back.focus();
          return;
        }
        files.close();
        bag.select(i);
        begin(file?.room || 'tutorial');
      };
      list.append(row);
    }
    if (!files.open) files.showModal();
    (list.querySelector('button:enabled') || back).focus();
  }
  for (const key of Object.keys(labels)) {
    byId('title-' + key).onclick = () => {
      refresh();
      choose(key);
    };
  }
  back.onclick = () => (pending ? choose(mode) : files.close());
  erase.onclick = () => {
    if (!pending) return;
    const { i, version } = pending;
    pending = null;
    const ok = bag.reset(i, version);
    files.close();
    refresh(
      ok
        ? 'FILE 0' + (i + 1) + ' をリセットしました。'
        : 'リセットできませんでした。保存状態を確認してください。',
    );
    byId('title-new').focus();
  };
  return {
    show() {
      screen.hidden = false;
      refresh();
    },
    hide() {
      files.close();
      screen.hidden = true;
    },
    refresh,
  };
}
