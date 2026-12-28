(() => {
const KEY = 'eliters-progress-v1';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
// Coordinates are in source-image pixels (1152x864), so they scale with the art.
const REGIONS = {
  accounting: '95,240 200,190 330,170 430,150 520,140 590,175 560,250 480,245 420,330 380,390 300,420 240,400 150,320',
  hr: '560,290 610,230 660,200 780,185 900,190 1040,230 1060,290 960,330 950,420 900,470 820,450 770,420 720,440 680,420 600,370 565,350',
  marketing: '190,540 250,480 300,440 370,470 460,520 480,620 440,660 400,720 370,760 340,740 300,640 210,600',
  pr: '640,600 700,560 750,540 830,520 900,540 1010,560 990,640 940,650 900,700 840,730 780,720 740,660 660,640'
};
const SPOTS = {
  accounting: [[525,290],[375,505],[635,420]], hr: [[625,255],[555,410],[380,330]],
  marketing: [[285,250],[350,440],[735,470]], pr: [[405,345],[655,215],[810,485]]
};

const stage = document.querySelector('.planet-stage');
const planet = el(`<div class="art planet-art"><img src="${ASSETS.planet}" alt="Planet of the Eliters"></div>`);
stage.before(planet);
planet.onclick = () => enterWorldMap();

document.querySelectorAll('.art img').forEach(img => {
  img.draggable = false;
  img.addEventListener('dragstart', event => event.preventDefault());
  img.addEventListener('contextmenu', event => event.preventDefault());
});

const world = el(`<div class="art"><img src="${ASSETS.worldMap}" alt="World map"><svg viewBox="0 0 1152 864">${
  Object.entries(REGIONS).map(([id, p]) => `<polygon class="region" tabindex="0" role="button" data-id="${id}" aria-label="${WORLD_DATA[id].nameEn}" points="${p}" style="--c:${WORLD_DATA[id].primary}"/>`).join('')}</svg></div>`);
document.getElementById('worldSvg').before(world);
world.parentElement.style.cssText = 'aspect-ratio:auto;max-height:none';
world.querySelector('img').draggable = false;
world.querySelector('img').addEventListener('dragstart', event => event.preventDefault());
world.querySelector('img').addEventListener('contextmenu', event => event.preventDefault());

const close = el('<div class="art"><img alt=""></div>');
document.getElementById('closeUpSvg').before(close);
close.parentElement.style.cssText = 'height:auto;min-height:0;aspect-ratio:auto;max-height:none';
close.querySelector('img').draggable = false;
close.querySelector('img').addEventListener('dragstart', event => event.preventDefault());
close.querySelector('img').addEventListener('contextmenu', event => event.preventDefault());
Object.values(ASSETS.continents).forEach(src => setTimeout(() => new Image().src = src, 1500));

const zoom = (node, origin) => still || node.animate(
  [{ opacity: 0, scale: '.72', transformOrigin: origin }, { opacity: 1, scale: '1', transformOrigin: origin }],
  { duration: 750, easing: 'cubic-bezier(.22,1,.36,1)' });

const openBase = window.openContinent;
world.querySelectorAll('.region').forEach(r => {
  const go = () => {
    const b = r.getBBox(), origin = `${(b.x + b.width / 2) / 11.52}% ${(b.y + b.height / 2) / 8.64}%`;
    openBase(r.dataset.id); zoom(close, origin);
  };
  r.onclick = go;
  r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
});

const renderBase = window.renderCloseUp;
window.renderCloseUp = id => {
  renderBase(id);
  const c = WORLD_DATA[id];
  close.querySelector('img').src = ASSETS.continents[id];
  close.querySelectorAll('.spot').forEach(s => s.remove());
  c.landmarks.forEach((lm, i) => {
    const [x, y] = SPOTS[id][i], done = unlocked.has(lm.id);
    const name = lm.nameEn || lm.titleEn || '';
    const b = el(`<button class="spot${done ? ' done' : ''}" style="left:${x / 11.52}%;top:${y / 8.64}%;--c:${c.primary}" aria-label="${name}">${done ? '✓' : i + 1}<span>${name}</span></button>`);
    b.onclick = () => openLandmark(lm.id);
    close.append(b);
  });
};

const switchBase = window.switchView;
window.switchView = id => { switchBase(id); if (id !== 'continentView') zoom(id === 'worldMapView' ? world : planet, '50% 50%'); };

// Persistence
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ done: [...unlocked], time: elapsedSeconds })); } catch {} };
const updateBase = window.updateAllProgressUI;
window.updateAllProgressUI = () => { updateBase(); save(); };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s) { s.done.forEach(x => unlocked.add(x)); elapsedSeconds = s.time || 0; victoryShown = unlocked.size === 12; }
} catch {}
updateAllProgressUI();
addEventListener('pagehide', save);

// One parallax loop for all scenes
if (!still && matchMedia('(pointer: fine)').matches) {
  let tx = 0, ty = 0, x = 0, y = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; });
  (function loop() {
    x += (tx - x) * .07; y += (ty - y) * .07;
    [world, close].forEach(n => n.style.transform = `perspective(1200px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`);
    requestAnimationFrame(loop);
  })();
}
})();
