// Neige douce en arrière-plan
(function () {
  const cv = document.getElementById('snow');
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, flakes = [], seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function size() {
    const d = window.devicePixelRatio || 1;
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    flakes = Array.from({ length: Math.round(W * H / 8000) }, () => ({
      x: rnd() * W, y: rnd() * H, r: 1 + rnd() * 2.8, v: .3 + rnd() * .9, w: rnd() * 6
    }));
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const f of flakes) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
  }
  function tick(t) {
    for (const f of flakes) {
      f.y += f.v; f.x += Math.sin(t / 1400 + f.w) * .3;
      if (f.y > H + 4) { f.y = -4; f.x = rnd() * W; }
    }
    draw(); requestAnimationFrame(tick);
  }
  addEventListener('resize', size);
  size();
  if (!reduce) requestAnimationFrame(tick);
})();
