// Each falling star gets a full turn. No clocks or keyboard handlers run outside the game.
export function starDrop(root, get, save) {
  const tracks = root.querySelector('#tracks'),
    play = root.querySelector('#launch-stars'),
    result = root.querySelector('output');
  const buttons = Array.from({ length: 3 }, (_, i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', ['左', '中央', '右'][i] + 'の列');
    button.onclick = () => move(i);
    tracks.append(button);
    return button;
  });
  const star = document.createElement('span');
  star.textContent = '★';
  star.setAttribute('aria-hidden', 'true');
  let frame = 0,
    start = 0,
    round = 0,
    score = 0,
    position = 1,
    destination = 0;
  const key = 'star-drop-best';
  let best = Number(get(key)) || 0;
  const bestLabel = () => (best ? '　最高 ' + best + ' / 12' : '');
  function move(i) {
    position = Math.min(2, Math.max(0, i));
    buttons.forEach((button, n) =>
      button.setAttribute('aria-pressed', String(n === position)),
    );
  }
  function keydown(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    move(position + (e.key === 'ArrowLeft' ? -1 : 1));
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    star.remove();
    window.removeEventListener('keydown', keydown);
    play.hidden = false;
    play.textContent = 'スタート';
    result.textContent = bestLabel();
    move(1);
  }
  function drop(now) {
    start = now;
    destination = (destination + 1 + Math.floor(Math.random() * 2)) % 3;
    star.style.top = '0%';
    buttons[destination].append(star);
    result.textContent = '★ ' + score + '　　' + (round + 1) + ' / 12';
  }
  function tick(now) {
    const progress = (now - start) / (1370 - round * 55);
    star.style.top = Math.min(progress, 1) * 80 + '%';
    if (progress >= 1) {
      if (position === destination) score++;
      round++;
      if (round === 12) {
        if (score > best) {
          best = score;
          save(key, String(best));
        }
        stop();
        play.textContent = 'もう一度';
        result.textContent = score + ' / 12' + bestLabel();
        return;
      }
      drop(now);
    }
    frame = requestAnimationFrame(tick);
  }
  play.onclick = () => {
    if (frame) return;
    score = round = 0;
    destination = 1;
    move(1);
    play.hidden = true;
    buttons[1].focus({ preventScroll: true });
    window.addEventListener('keydown', keydown);
    drop(performance.now());
    frame = requestAnimationFrame(tick);
  };
  stop();
  return stop;
}
