import * as THREE from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const gift = document.getElementById('gift');
const reveal = document.getElementById('reveal');
const box = document.getElementById('box');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let viewerStarted = false;

// ---------- Ouverture du paquet ----------
function openGift() {
  if (gift.classList.contains('opening')) return;
  gift.classList.add('opening');
  setTimeout(() => {
    gift.classList.add('opened');
    burst();
  }, reduce ? 0 : 500);
  setTimeout(() => {
    gift.hidden = true;
    reveal.hidden = false;
    window.scrollTo(0, 0);
    startViewer();
  }, reduce ? 0 : 1700);
}
box.addEventListener('click', openGift);

document.getElementById('again').addEventListener('click', () => {
  reveal.hidden = true;
  gift.hidden = false;
  gift.classList.remove('opening', 'opened');
  window.scrollTo(0, 0);
});

if (location.hash === '#ouvert') { gift.hidden = true; reveal.hidden = false; startViewer(); }

// ---------- Carrousel de photos (servies par Decathlon) ----------
const PHOTOS = [
  'p3263462/k$6f3bf209790845e8bc8e073a4fb379c6', 'p3262371/k$e470c57a843d62aae947d65b88f152e5',
  'p2409364/k$e369d1532507c173abf831b0f310d1c9', 'p3262372/k$e2a60ce6cd4bc592667faea44b2fb31f',
  'p3262381/k$e248945c27c53321b02fbcedc0ccc7ad', 'p3263469/k$84f22cad9c6f9ff8b57be0e75def7034',
  'p3263461/k$42b20a36e127deed13748b09b464b2e9', 'p3263470/k$558942451e9d00e4d502753397c15d1c',
  'p3263459/k$b74a6e516bae1ff1073177f43e96ac69', 'p3263468/k$15292680a61fbce3bc7f6e895d6537f0',
  'p3099884/k$71b7164cb5fcba96415381deb720f417', 'p3263463/k$a48578fa1c7e76646b3a0ee7e7135785',
];
const track = document.getElementById('track');
const dotsBox = document.getElementById('dots');
let failed = 0;
const slides = PHOTOS.map((id, i) => {
  const img = new Image();
  img.src = `https://contents.mediadecathlon.com/${id}/picture.jpg?format=auto&f=1200x0`;
  img.alt = `Le tapis de course Domyos T900D, photo ${i + 1} sur ${PHOTOS.length}`;
  img.loading = i ? 'lazy' : 'eager';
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
  b.addEventListener('click', () => goTo(slides[i]));
  dotsBox.appendChild(b);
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
function sync() {
  const cur = live()[current()];
  dots.forEach((d, i) => d.setAttribute('aria-current', slides[i] === cur ? 'true' : 'false'));
}
document.getElementById('prev').addEventListener('click', () => step(-1));
document.getElementById('next').addEventListener('click', () => step(1));
track.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
});
track.addEventListener('scroll', () => requestAnimationFrame(() => {
  if (target && Math.abs(track.scrollLeft - target.offsetLeft) < 2) target = null;
  sync();
}), { passive: true });
// Glissé au doigt : on oublie la photo visée par les flèches
track.addEventListener('pointerdown', () => { target = null; });
track.addEventListener('touchstart', () => { target = null; }, { passive: true });
sync();

// Aucune photo ne charge → on cache le cadre et la maquette prend toute la largeur
function noPhoto() {
  document.getElementById('photoWrap').hidden = true;
  document.querySelector('.duo').classList.add('single');
}

// ---------- Confettis ----------
const cv = document.getElementById('confetti');
const ctx = cv.getContext('2d');
function burst() {
  if (reduce) return;
  const d = window.devicePixelRatio || 1;
  const W = innerWidth, H = innerHeight;
  cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  const colors = ['#f0c04a', '#ffffff', '#1f6b46', '#ff6b6b', '#c99325'];
  const parts = Array.from({ length: 180 }, () => {
    const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
    return { x: W / 2, y: H * .55, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6,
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

// ---------- Maquette 3D ----------
function startViewer() {
  if (viewerStarted) return;
  viewerStarted = true;
  const host = document.getElementById('three');
  const loading = document.getElementById('loading');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 4 / 3, 1, 2000);
  camera.position.set(-230, 170, 230);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xf3c7c7, 1.4));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-150, 300, 200);
  scene.add(sun);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 180; controls.maxDistance = 520;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 1.6;
  controls.target.set(0, 45, 0);
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  new STLLoader().load('tapis.stl', geo => {
    geo.rotateX(-Math.PI / 2);        // Z vers le haut (CAO) → Y vers le haut (three.js)
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: 0x1f6b46, roughness: .55, metalness: .05 });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    loading.remove();
  }, undefined, () => { loading.textContent = 'La maquette n\'a pas pu se charger.'; });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
}
