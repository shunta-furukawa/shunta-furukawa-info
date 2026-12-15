// A short, reversible simulation per channel. Only the souvenir is persisted.
export function consoleState(id) {
  switch (id) {
    case 'works-live': {
      let slot = -1;
      return {
        title: '中継を切らずに広告を流そう',
        help: '放送予定を見て、広告を入れる15秒の枠を選ぼう。',
        buttons: ['00:00', '00:15', '00:30'],
        display: () =>
          ['中継', '空き 15秒', '中継'].map((s, i) =>
            i === slot ? '広告' : s,
          ),
        press(i) {
          slot = i;
          return i === 1
            ? '空き枠に広告が入り、中継がつながりました。'
            : '中継が途切れます。空いている枠を選ぼう。';
        },
        done: () => slot === 1,
      };
    }
    case 'works-scale': {
      let a = 8;
      return {
        title: 'アクセスを分散しよう',
        help: 'サーバーはそれぞれ5件まで。9件のアクセスを左右に振り分けよう。',
        buttons: ['← A に移す', 'B に移す →'],
        display: () => ['A　' + a + ' / 5', 'B　' + (9 - a) + ' / 5'],
        press(i) {
          a = Math.max(0, Math.min(9, a + (i ? -1 : 1)));
          return this.done()
            ? '両方のサーバーが処理できる量に収まりました。'
            : (a > 5 ? 'A' : 'B') + ' が処理できる量を超えています。';
        },
        done: () => a <= 5 && 9 - a <= 5,
      };
    }
    case 'works-delivery': {
      const steps = ['構築', '検証', '公開'];
      let n = 0;
      return {
        title: '自動リリースの順番を組もう',
        help: '環境を作ってから動作を確かめ、安全に公開しよう。',
        buttons: ['公開', '構築', '検証'],
        display: () => steps.map((s, i) => (i < n ? s : '0' + (i + 1))),
        press(i) {
          if (this.buttons[i] !== steps[n])
            return '次の工程は「' + steps[n] + '」です。';
          n++;
          return [
            '環境ができました。',
            '検証に合格しました。',
            '動作を確認したバージョンを公開しました。',
          ][n - 1];
        },
        done: () => n === 3,
      };
    }
    case 'works-marketing': {
      const groups = ['スポーツ', '音楽', 'スポーツ'];
      const selected = new Set();
      return {
        title: '試合の案内を届けよう',
        help: 'スポーツの情報を希望した人だけを選ぼう。もう一度押すと選択を外せます。',
        buttons: ['A さん', 'B さん', 'C さん'],
        display: () => groups.map((s, i) => (selected.has(i) ? '✓ ' : '') + s),
        press(i) {
          if (selected.has(i)) selected.delete(i);
          else selected.add(i);
          return this.done()
            ? '希望に合わせて2人に案内を届けました。'
            : selected.has(1)
              ? 'B さんが希望したのは音楽です。'
              : 'スポーツを希望した人がほかにもいます。';
        },
        done: () => selected.size === 2 && !selected.has(1),
      };
    }
    case 'works-mobile': {
      let screen = 0;
      return {
        title: '友達との対戦を始めよう',
        help: 'プレイヤーになって、ホーム画面から友達との対戦まで進もう。',
        get buttons() {
          return [
            ['ひとりで遊ぶ', '通信対戦'],
            ['友達を招待', 'ランダム対戦'],
            ['もどる', '対戦開始'],
            [],
          ][screen];
        },
        display: () => [
          ['ホーム', '通信対戦', '友達が参加しました', '対戦中'][screen],
        ],
        press(i) {
          if (screen === 2 && !i) {
            screen = 1;
            return '対戦相手を選び直そう。';
          }
          if (i !== [1, 0, 1][screen]) return '友達と一緒に遊べる方を選ぼう。';
          screen++;
          return [
            '対戦相手を選ぼう。',
            '準備ができました。',
            '友達との対戦が始まりました。',
          ][screen - 1];
        },
        done: () => screen === 3,
      };
    }
    case 'works-portfolio': {
      let dir = 0;
      const arrows = ['↑', '→', '↓', '←'];
      return {
        title: 'ロビーの視点を合わせよう',
        help: '左にある時計の門が正面に来るようにカメラを回そう。',
        buttons: ['左に90°', '右に90°'],
        display: () => ['視点 ' + arrows[dir], '時計の門 ←'],
        press(i) {
          dir = (dir + (i ? 1 : 3)) % 4;
          return this.done()
            ? '入口から時計の門が見えるようになりました。'
            : '矢印を同じ向きにしよう。';
        },
        done: () => dir === 3,
      };
    }
    default:
      throw new Error('Unknown studio channel ' + id);
  }
}
export function operate(root, item, finish) {
  const state = consoleState(item.id);
  root.replaceChildren();
  function add(parent, tag, content = '') {
    const child = document.createElement(tag);
    child.textContent = content;
    parent.append(child);
    return child;
  }
  add(root, 'small', 'STUDIO 06　 /　 ' + item.dataset.stop);
  add(root, 'h3', state.title);
  add(root, 'p', state.help);
  const screen = add(root, 'div'),
    keys = add(root, 'div'),
    status = add(root, 'p');
  screen.className = 'monitor';
  keys.className = 'switches';
  status.setAttribute('role', 'status');
  status.textContent =
    '操作や数値はゲーム用の例です。クリアすると実際の担当内容を読めます。';
  function draw(focus) {
    screen.replaceChildren();
    keys.replaceChildren();
    for (const text of state.display()) add(screen, 'span', text);
    if (state.done()) {
      const button = add(keys, 'button', '記録を受け取る　→');
      button.onclick = finish;
      button.focus();
      return;
    }
    state.buttons.forEach((text, i) => {
      const button = add(keys, 'button', text);
      button.onclick = () => {
        status.textContent = state.press(i);
        draw(i);
      };
    });
    if (focus !== undefined) keys.children[focus]?.focus();
  }
  draw();
}
