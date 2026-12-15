// Fictional stations on a twelve-step dial. No social network request is made here.
export const channels = { 'feed-x': 4, 'feed-zenn': 9, 'feed-github': 7 };
export function operate(root, item, finish) {
  const target = channels[item.id];
  root.replaceChildren();
  function add(parent, tag, text = '') {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }
  add(root, 'small', '星空通信局　 /　 ' + item.dataset.stop);
  add(root, 'h3', '周波数を合わせよう');
  add(root, 'p', 'ダイヤルを動かして、白い針を目標のチャンネルに合わせよう。');
  const tuner = add(root, 'div');
  tuner.className = 'tuner';
  add(tuner, 'strong', '目標　CH ' + String(target).padStart(2, '0'));
  const meter = add(tuner, 'div');
  meter.className = 'scale';
  meter.setAttribute('aria-hidden', 'true');
  for (let i = 1; i <= 12; i++) {
    const tick = add(meter, 'i');
    if (i === target) tick.className = 'goal';
  }
  const dial = add(tuner, 'input');
  dial.type = 'range';
  dial.min = 1;
  dial.max = 12;
  dial.value = 1;
  dial.setAttribute('aria-label', '受信チャンネル');
  const status = add(tuner, 'div');
  status.setAttribute('role', 'status');
  const buttons = add(root, 'div');
  buttons.className = 'switches';
  const minus = add(buttons, 'button', '− 1'),
    receive = add(buttons, 'button', '受信する'),
    plus = add(buttons, 'button', '＋ 1');
  function update() {
    const n = dial.valueAsNumber;
    Array.from(meter.children, (el, i) =>
      el.classList.toggle('needle', i + 1 === n),
    );
    status.textContent =
      'CH ' +
      String(n).padStart(2, '0') +
      '　' +
      (n === target ? '受信できます' : n < target ? '右へ →' : '← 左へ');
    minus.disabled = n === 1;
    plus.disabled = n === 12;
    receive.disabled = n !== target;
  }
  minus.onclick = () => {
    dial.stepDown();
    update();
  };
  plus.onclick = () => {
    dial.stepUp();
    update();
  };
  dial.oninput = update;
  receive.onclick = () => {
    if (dial.valueAsNumber === target) finish();
  };
  update();
}
