/**
 * Drifting particle field on a fixed canvas behind the glass controls.
 * Dots drift, wrap at the edges and link to close neighbours.
 * With reduced motion on, one still frame is drawn and nothing moves.
 */
const COUNT = 90;
const LINK = 110;

export function startField(canvas, { reduceMotion = false } = {}) {
  const ctx = canvas.getContext('2d');
  const dots = [];
  let width = 0;
  let height = 0;

  for (let i = 0; i < COUNT; i += 1) {
    dots.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: 0.6 + Math.random() * 1.4
    });
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const pts = dots.map((d) => ({ x: d.x * width, y: d.y * height, r: d.r }));
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          ctx.strokeStyle = `rgba(143, 227, 255, ${0.18 * (1 - d2 / (LINK * LINK))})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = 'rgba(190, 230, 255, 0.8)';
    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    for (const d of dots) {
      d.x += d.vx / Math.max(width, 1);
      d.y += d.vy / Math.max(height, 1);
      if (d.x < 0) d.x = 1;
      if (d.x > 1) d.x = 0;
      if (d.y < 0) d.y = 1;
      if (d.y > 1) d.y = 0;
    }
    draw();
    requestAnimationFrame(step);
  }

  resize();
  window.addEventListener('resize', resize);
  if (!reduceMotion) requestAnimationFrame(step);
}
