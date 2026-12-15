// A pickup has already been saved when this scene starts. Navigation can
// cancel the scene without replaying it or rolling back the inventory.
export function createDialogue(button, layout) {
  const speaker = button.querySelector('.speaker');
  const line = button.querySelector('.line');
  const cue = button.querySelector('.cue');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, pages, index, finish;

  function stop() {
    clearTimeout(timer);
    button.hidden = true;
    layout.inert = false;
    finish = null;
    line.textContent = '';
    button.removeAttribute('aria-label');
  }

  function reveal() {
    clearTimeout(timer);
    line.textContent = pages[index][1];
    button.classList.add('ready');
  }

  function write() {
    const [name, text] = pages[index];
    speaker.textContent = name;
    cue.textContent = index === pages.length - 1 ? 'OPEN' : 'NEXT';
    button.classList.remove('ready');
    button.setAttribute('aria-label', name + '。' + text + '　タップで進む');
    if (motion.matches) return reveal();
    const letters = Array.from(text);
    let i = 0;
    function tick() {
      line.textContent = letters.slice(0, ++i).join('');
      if (i === letters.length) return reveal();
      timer = setTimeout(tick, /[、。…]/.test(letters[i - 1]) ? 180 : 62);
    }
    tick();
  }

  function advance(skip = false) {
    if (!finish) return;
    if (!skip && !button.classList.contains('ready')) return reveal();
    if (!skip && ++index < pages.length) return write();
    const open = finish;
    stop();
    open();
  }
  button.onclick = () => advance();
  button.onkeydown = (e) => {
    if (!['Enter', ' ', 'Escape', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) advance(e.key === 'Escape');
  };
  return {
    stop,
    play(complete, open) {
      pages = complete
        ? [
            ['古川 俊太', 'そうだ。これが僕だ。'],
            ['古川 俊太', '全部、思い出した。'],
          ]
        : [
            ['？？？', '「古川俊太」……'],
            ['古川 俊太', 'そうだ、僕の名前だ。'],
          ];
      index = 0;
      finish = open;
      layout.inert = true;
      button.hidden = false;
      write();
      button.focus({ preventScroll: true });
    },
  };
}
