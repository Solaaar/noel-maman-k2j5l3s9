const gift = document.getElementById('gift');
const reveal = document.getElementById('reveal');
const box = document.getElementById('box');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Titres lettre par lettre ----------
// Le texte reste lisible tel quel pour les lecteurs d'écran (aria-label), les lettres sont décoratives.
for (const el of document.querySelectorAll('.split')) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  let i = 0;
  text.split(' ').forEach((word, wi) => {
    if (wi) el.append(' ');
    const w = document.createElement('span');
    w.className = 'w';
    w.setAttribute('aria-hidden', 'true');
    for (const c of word) {
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.style.setProperty('--i', i++);
      ch.textContent = c;
      w.append(ch);
    }
    el.append(w);
  });
}

// Relance les animations CSS d'un bloc (pour « Rejouer l'ouverture »)
function replayAnimations(root) {
  for (const a of root.getAnimations({ subtree: true })) { a.cancel(); a.play(); }
}

// ---------- Ouverture du paquet ----------
function openGift() {
  if (gift.classList.contains('opening')) return;
  gift.classList.add('opening');
  const r = box.getBoundingClientRect();
  reveal.style.setProperty('--oy', `${Math.round(r.top + r.height / 2)}px`);
  setTimeout(() => { gift.classList.add('opened'); burst(); }, reduce ? 0 : 550);
  setTimeout(() => {
    gift.classList.add('leaving');
    reveal.hidden = false;
    reveal.classList.add('wipe');
    replayAnimations(reveal);
    window.scrollTo(0, 0);
    startAuto();
  }, reduce ? 0 : 1500);
  setTimeout(() => {
    gift.hidden = true;
    gift.classList.remove('leaving');
    reveal.classList.remove('wipe');
  }, reduce ? 0 : 2700);
}
box.addEventListener('click', openGift);

document.getElementById('again').addEventListener('click', () => {
  stopAuto(false);
  reveal.hidden = true;
  gift.hidden = false;
  gift.classList.remove('opening', 'opened', 'leaving');
  replayAnimations(gift);
  window.scrollTo(0, 0);
});

if (location.hash === '#ouvert') { gift.hidden = true; reveal.hidden = false; }

// ---------- Carrousel de photos (servies par Decathlon) ----------
const PHOTOS = [
  'p3263462/k$6f3bf209790845e8bc8e073a4fb379c6', 'p3262371/k$e470c57a843d62aae947d65b88f152e5',
  'p2409364/k$e369d1532507c173abf831b0f310d1c9', 'p3262372/k$e2a60ce6cd4bc592667faea44b2fb31f',
  'p3262381/k$e248945c27c53321b02fbcedc0ccc7ad', 'p3263469/k$84f22cad9c6f9ff8b57be0e75def7034',
  'p3263461/k$42b20a36e127deed13748b09b464b2e9', 'p3263470/k$558942451e9d00e4d502753397c15d1c',
  'p3263459/k$b74a6e516bae1ff1073177f43e96ac69', 'p3263468/k$15292680a61fbce3bc7f6e895d6537f0',
  'p3099884/k$71b7164cb5fcba96415381deb720f417', 'p3263463/k$a48578fa1c7e76646b3a0ee7e7135785',
];
const DUREE = 4500; // temps passé sur chaque photo en lecture automatique (ms)
const track = document.getElementById('track');
const bars = document.getElementById('dots');
bars.style.setProperty('--dur', `${DUREE}ms`);
let failed = 0;
const slides = PHOTOS.map((id, i) => {
  const img = new Image();
  img.src = `https://contents.mediadecathlon.com/${id}/picture.jpg?format=auto&f=1200x0`;
  img.alt = `Le tapis de course Domyos T900D, photo ${i + 1} sur ${PHOTOS.length}`;
  img.loading = i < 2 ? 'eager' : 'lazy';
  img.decoding = 'async';
  img.draggable = false;
  img.addEventListener('error', () => {
    img.remove(); dots[i].remove();
    if (++failed === PHOTOS.length) noPhoto();
  });
  track.appendChild(img);
  return img;
});
const dots = PHOTOS.map((_, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', `Photo ${i + 1}`);
  b.addEventListener('click', () => { stopAuto(); goTo(slides[i]); });
  bars.appendChild(b);
  return b;
});
function live() { return slides.filter(s => s.isConnected); }
let target = null; // photo visée pendant un défilement animé (deux clics rapides = deux photos)
function current() {
  const l = live();
  if (target && target.isConnected) return l.indexOf(target);
  return Math.max(0, Math.min(l.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1))));
}
function goTo(img) {
  if (!img) return;
  target = img;
  track.scrollTo({ left: img.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
  sync();
}
function step(n) { const l = live(), i = current(); goTo(l[(i + n + l.length) % l.length]); }
let shown = null;
function sync() {
  const cur = live()[current()];
  if (cur === shown) return;
  shown = cur;
  const k = slides.indexOf(cur);
  dots.forEach((d, i) => {
    d.setAttribute('aria-current', i === k ? 'true' : 'false');
    d.classList.toggle('done', i < k);
  });
  if (timer) { clearTimeout(timer); timer = setTimeout(() => step(1), DUREE); }
}

// Lecture automatique : une photo toutes les 4,5 s, s'arrête dès que maman touche le carrousel
let timer = null;
function startAuto() {
  if (reduce || timer) return;
  bars.classList.remove('manual');
  shown = null;
  timer = setTimeout(() => step(1), DUREE);
  sync();
}
function stopAuto(manual = true) {
  clearTimeout(timer); timer = null;
  if (manual) bars.classList.add('manual');
}

document.getElementById('prev').addEventListener('click', () => { stopAuto(); step(-1); });
document.getElementById('next').addEventListener('click', () => { stopAuto(); step(1); });
track.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); stopAuto(); step(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); stopAuto(); step(1); }
});
track.addEventListener('scroll', () => requestAnimationFrame(() => {
  if (target && Math.abs(track.scrollLeft - target.offsetLeft) < 2) target = null;
  sync();
}), { passive: true });
// Glissé au doigt : on arrête la lecture automatique et on oublie la photo visée par les flèches
track.addEventListener('pointerdown', () => { target = null; stopAuto(); });
track.addEventListener('touchstart', () => { target = null; stopAuto(); }, { passive: true });
sync();
if (!reveal.hidden) startAuto();
if (reduce) bars.classList.add('manual');

// Aucune photo ne charge → on cache le cadre
function noPhoto() {
  document.getElementById('photoWrap').hidden = true;
}

// ---------- Confettis ----------
const cv = document.getElementById('confetti');
const ctx = cv.getContext('2d');
function burst() {
  if (reduce) return;
  const d = window.devicePixelRatio || 1;
  const W = innerWidth, H = innerHeight;
  const r = box.getBoundingClientRect();
  const ox = r.left + r.width / 2, oy = r.top + r.height * .45;
  cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  const colors = ['#f2c14e', '#fbfdfc', '#c8203a', '#1f8f6a', '#d39f2a'];
  const parts = Array.from({ length: 200 }, () => {
    const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 10;
    return { x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 7,
      r: Math.random() * 6, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6,
      c: colors[(Math.random() * colors.length) | 0], spin: (Math.random() - .5) * .3, life: 0 };
  });
  function frame() {
    ctx.clearRect(0, 0, W, H);
    let alive = 0;
    for (const p of parts) {
      p.life++; p.vy += .22; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.spin;
      if (p.y < H + 20 && p.life < 260) alive++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - p.life / 260);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    }
    if (alive) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  }
  requestAnimationFrame(frame);
}
