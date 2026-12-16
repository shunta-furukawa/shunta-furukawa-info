// Paths in atlas pixels, keyed by permanent save ID. Keep cutouts tight so
// adjacent props never appear on a transparent billboard or in a silhouette.
const outlines = {
  'career-200906':
    'M384 222L430 48L487 49Q505 10 529 29L568 28L562 56L636 69L638 108L603 245Z',
  'career-200912':
    'M760 165L843 40Q849 21 889 27L974 42Q997 45 988 76L919 232Q911 255 878 247L774 202Q754 193 760 165',
  'career-201309': 'M59 434L88 282L263 268L287 293L268 452L247 469L66 454Z',
  'career-201510': 'M419 445L446 322L612 269L626 295L613 393L579 452L446 466Z',
  'career-201811':
    'M724 428L753 402Q753 270 859 270Q944 271 947 372L924 436Q893 484 834 455L799 410L771 427L768 451L732 462Z M790 392L814 382L836 387L887 321Q827 294 790 392',
  'works-live': 'M48 608L76 529L306 505L327 613L297 656L68 678Z',
  'works-scale':
    'M378 667Q435 600 445 540L455 510L590 471Q633 472 626 550L589 554L555 676Z',
  'works-delivery':
    'M697 607L782 577L777 553L924 497L979 539L970 590L837 653L818 628L726 668Z',
  'works-marketing':
    'M39 834L85 715L141 723L154 694L284 707L245 856L207 870L104 877L107 848Z',
  'works-mobile':
    'M385 805L436 733L580 705L628 739L630 782L572 856L465 874L386 858Z',
  'works-portfolio':
    'M703 873L738 707Q764 675 814 721L981 697L960 842L969 878Z',
  'skills-backend':
    'M54 1013L92 972L93 936L120 909L163 914Q234 862 246 938L292 948L296 1069L221 1085L183 1060L182 968L148 1011L115 1013L64 1051Z',
  'skills-frontend':
    'M379 1037L387 938L428 942L431 916L476 919L479 894L639 904L624 1030L597 1024L594 1052L566 1045L566 1081L388 1051Z',
  'skills-pm':
    'M733 1045L741 931L821 919L831 901L851 901L870 888L889 897L926 891L977 915L951 1075L772 1080Z',
  'skills-design':
    'M56 1238L106 1126Q122 1093 153 1098L289 1166L288 1190L301 1259L63 1270Z',
  'skills-other': 'M388 1146L528 1094L637 1108L631 1247L492 1273L391 1263Z',
  'skills-language':
    'M720 1203L796 1121L893 1099L977 1185L970 1252L879 1260L879 1289L849 1281L848 1255L795 1264Z',
  'feed-x':
    'M85 1481L124 1294L146 1275L167 1279L165 1329L182 1327L188 1307L214 1311L218 1372L185 1499L145 1516Z',
  'feed-zenn':
    'M337 1497L407 1345Q449 1299 522 1335L615 1314L644 1328L670 1504L502 1507L468 1520L353 1511Z',
  'feed-github': 'M722 1364L768 1364Q864 1257 958 1365L944 1512L716 1502Z',
};
export function portrait() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f6ff';
  g.fillRect(0, 0, 640, 400);
  g.fillStyle = '#22212e';
  g.fillRect(35, 50, 243, 286);
  const img = document.querySelector('.portrait img');
  if (img.naturalWidth) g.drawImage(img, 35, 71, 243, 243);
  g.font = '900 39px sans-serif';
  g.fillText('SHUNTA', 304, 157);
  g.fillText('FURUKAWA', 304, 204);
  g.fillStyle = 'white';
  g.fillRect(273, 8, 94, 24);
  g.fillStyle = '#151522';
  g.fillRect(278, 10, 84, 19);
  for (let x = 305; x < 597; x += 11) g.fillRect(x, 275, 3 + (x % 7), 60);
  g.fillStyle = getComputedStyle(document.documentElement)
    .getPropertyValue('--accent')
    .trim();
  for (let x = 493; x < 599; x += 38) {
    g.beginPath();
    g.moveTo(x, 89);
    g.lineTo(x + 21, 50);
    g.lineTo(x + 49, 50);
    g.lineTo(x + 28, 89);
    g.fill();
  }
  g.fillRect(305, 228, 288, 6);
  return c;
}
export function icon(id) {
  const c = document.createElement('canvas');
  c.width = c.height = 320;
  c.setAttribute('aria-hidden', 'true');
  const g = c.getContext('2d');
  if (id === 'profile') {
    g.translate(160, 160);
    g.rotate(-0.09);
    g.fillStyle = '#9793a6';
    g.beginPath();
    g.roundRect(-146, -72, 292, 193, 15);
    g.fill();
    g.save();
    g.beginPath();
    g.roundRect(-146, -75, 292, 182, 14);
    g.clip();
    g.drawImage(portrait(), -146, -75, 292, 182);
    g.restore();
    g.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent')
      .trim();
    g.beginPath();
    g.roundRect(-16, -127, 32, 61, 9);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(0, -98, 6, 0, 7);
    g.fill();
    return c;
  }
  const path = outlines[id],
    atlas = document.getElementById('item-atlas');
  const draw = () => {
    const pairs = path.match(/\d+ \d+/g).map((p) => p.split(' ').map(Number));
    const xs = pairs.map((p) => p[0]),
      ys = pairs.map((p) => p[1]);
    const x = Math.min(...xs),
      y = Math.min(...ys),
      w = Math.max(...xs) - x,
      h = Math.max(...ys) - y;
    const scale = 296 / Math.max(w, h);
    g.translate(160, 160);
    g.scale(scale, scale);
    g.translate(-x - w / 2, -y - h / 2);
    g.clip(new Path2D(path), 'evenodd');
    g.drawImage(atlas, x, y, w, h, x, y, w, h);
  };
  if (atlas.naturalWidth) draw();
  else atlas.addEventListener('load', draw, { once: true });
  return c;
}
