/* Estate Lux: contour-map drawing.
   Their posts show land as a contour map (the Baabdat poster). This draws that look live on a <canvas>, so it is
   sharp on every screen and needs no image files. Each seed gives a different piece of terrain, always the same
   for the same seed.
     <canvas data-topo="41" data-topo-style="poster">   a land poster: paper, contours, a red road
     <canvas data-topo="12" data-topo-style="live">     the home hero: contours that slowly drift, in a loop
     <canvas data-topo="64" data-topo-style="soft">     a still, faint background
     <canvas data-topo="27" data-topo-style="dark">     white contours for the blue band
   EL_TOPO.scan(root) picks up any new canvases; they redraw themselves when their size changes. */
window.EL_TOPO = (function () {
  const STYLES = {
    poster: { bg: "#fcfcfa", line: "rgba(52,62,74,0.2)", index: "rgba(52,62,74,0.4)", w: 0.7, unit: 150, cell: 5, roads: true },
    live: { bg: null, line: "rgba(96,110,126,0.26)", index: "rgba(11,74,156,0.3)", w: 0.8, unit: 300, cell: 11 },
    soft: { bg: null, line: "rgba(96,110,126,0.17)", index: "rgba(96,110,126,0.3)", w: 0.8, unit: 260, cell: 9 },
    dark: { bg: null, line: "rgba(255,255,255,0.1)", index: "rgba(255,255,255,0.2)", w: 0.8, unit: 280, cell: 9 }
  };
  const LEVELS = 15;
  const still = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rng(seed) {
    let a = (seed * 2654435761) >>> 0 || 1;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const smooth = (t) => t * t * (3 - 2 * t);

  /* A height field on a (cols+1) x (rows+1) grid: three octaves of smoothed value noise, scaled to 0..1 */
  function field(seed, cols, rows, wx, wy) {
    const r = rng(seed), out = new Float32Array((cols + 1) * (rows + 1));
    let amp = 1, freq = 1;
    for (let o = 0; o < 3; o++) {
      const lw = Math.ceil(wx * freq) + 2, lh = Math.ceil(wy * freq) + 2, lat = new Float32Array(lw * lh);
      for (let i = 0; i < lat.length; i++) lat[i] = r();
      for (let y = 0; y <= rows; y++) {
        const fy = (y / rows) * wy * freq, y0 = Math.floor(fy), ty = smooth(fy - y0);
        for (let x = 0; x <= cols; x++) {
          const fx = (x / cols) * wx * freq, x0 = Math.floor(fx), tx = smooth(fx - x0);
          const a = lat[y0 * lw + x0], b = lat[y0 * lw + x0 + 1], c = lat[(y0 + 1) * lw + x0], d = lat[(y0 + 1) * lw + x0 + 1];
          out[y * (cols + 1) + x] += amp * (a + (b - a) * tx + (c - a + (a - b + d - c) * tx) * ty);
        }
      }
      amp *= 0.5; freq *= 2;
    }
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < out.length; i++) { if (out[i] < lo) lo = out[i]; if (out[i] > hi) hi = out[i]; }
    for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
    return out;
  }

  /* Marching squares: one stroked path per contour level */
  function contours(ctx, f, cols, rows, cw, ch, st) {
    const W = cols + 1;
    ctx.lineWidth = st.w; ctx.lineCap = "round";
    for (let k = 1; k < LEVELS; k++) {
      const L = k / LEVELS;
      ctx.beginPath();
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * W + x, a = f[i], b = f[i + 1], c = f[i + W + 1], d = f[i + W];
          const m = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
          if (m === 0 || m === 15) continue;
          const px = x * cw, py = y * ch;
          const tx = px + ((L - a) / (b - a)) * cw, rx = px + cw, ry = py + ((L - b) / (c - b)) * ch;
          const bx = px + ((L - d) / (c - d)) * cw, by = py + ch, ly = py + ((L - a) / (d - a)) * ch;
          switch (m) {
            case 1: case 14: ctx.moveTo(px, ly); ctx.lineTo(bx, by); break;
            case 2: case 13: ctx.moveTo(bx, by); ctx.lineTo(rx, ry); break;
            case 3: case 12: ctx.moveTo(px, ly); ctx.lineTo(rx, ry); break;
            case 4: case 11: ctx.moveTo(tx, py); ctx.lineTo(rx, ry); break;
            case 6: case 9: ctx.moveTo(tx, py); ctx.lineTo(bx, by); break;
            case 7: case 8: ctx.moveTo(px, ly); ctx.lineTo(tx, py); break;
            case 5: ctx.moveTo(px, ly); ctx.lineTo(tx, py); ctx.moveTo(bx, by); ctx.lineTo(rx, ry); break;
            case 10: ctx.moveTo(px, ly); ctx.lineTo(bx, by); ctx.moveTo(tx, py); ctx.lineTo(rx, ry); break;
          }
        }
      }
      ctx.strokeStyle = k % 5 === 0 ? st.index : st.line;
      ctx.stroke();
    }
  }

  /* Roads on a poster: one in red that stops part of the way, one thin and grey right across */
  function roads(ctx, seed, w, h) {
    const r = rng(seed + 977);
    const wind = (y0, amp, phase, from, to, steps) => {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = from + ((to - from) * i) / steps;
        pts.push([t * w, (y0 + amp * Math.sin(t * 5.2 + phase) + amp * 0.45 * Math.sin(t * 13.7 + phase * 2.1) + amp * 0.2 * Math.sin(t * 29 + phase)) * h]);
      }
      return pts;
    };
    const draw = (pts) => {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      ctx.stroke();
    };
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const y1 = 0.3 + r() * 0.2, p1 = r() * 6.28, y2 = 0.42 + r() * 0.25, p2 = r() * 6.28, stop = 0.42 + r() * 0.22;
    ctx.strokeStyle = "rgba(52,62,74,0.55)"; ctx.lineWidth = 0.9;
    draw(wind(y2, 0.07, p2, 0, 1, 42));
    ctx.strokeStyle = "rgba(52,62,74,0.4)"; ctx.lineWidth = 0.7;
    draw(wind(y1, 0.06, p1, stop, 1, 28));
    ctx.strokeStyle = "#b5371f"; ctx.lineWidth = 1.7;
    draw(wind(y1, 0.06, p1, 0, stop, 28));
  }

  const cache = new Map();
  function grid(canvas, st) {
    const box = canvas.getBoundingClientRect(), w = Math.round(box.width), h = Math.round(box.height);
    if (w < 8 || h < 8) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const cols = Math.max(12, Math.round(w / st.cell)), rows = Math.max(12, Math.round(h / st.cell));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, cols, rows, wx: w / st.unit, wy: h / st.unit };
  }
  function get(seed, g) {
    const key = seed + ":" + g.cols + ":" + g.rows;
    if (!cache.has(key)) { if (cache.size > 40) cache.clear(); cache.set(key, field(seed, g.cols, g.rows, g.wx, g.wy)); }
    return cache.get(key);
  }
  function paint(g, f, st, seed) {
    if (st.bg) { g.ctx.fillStyle = st.bg; g.ctx.fillRect(0, 0, g.w, g.h); } else g.ctx.clearRect(0, 0, g.w, g.h);
    contours(g.ctx, f, g.cols, g.rows, g.w / g.cols, g.h / g.rows, st);
    if (st.roads) roads(g.ctx, seed, g.w, g.h);
  }
  function draw(canvas) {
    const st = STYLES[canvas.dataset.topoStyle] || STYLES.soft, seed = +canvas.dataset.topo || 1;
    const g = grid(canvas, st); if (!g) return;
    paint(g, get(seed, g), st, seed);
  }

  /* The hero: two height fields blended round a circle, so the land drifts and returns to where it began */
  const lives = new Map();
  function live(canvas) {
    const st = STYLES.live, seed = +canvas.dataset.topo || 1;
    const state = { on: false, raf: 0, last: 0 };
    lives.set(canvas, state);
    const frame = (now) => {
      state.raf = 0;
      if (!state.on || document.hidden) return;
      state.raf = requestAnimationFrame(frame);
      if (now - state.last < 40) return;
      state.last = now;
      const g = grid(canvas, st); if (!g) return;
      const a = get(seed, g), b = get(seed + 500, g);
      if (!state.mix || state.mix.length !== a.length) state.mix = new Float32Array(a.length);
      const t = now / 9000, ca = 0.5 + 0.5 * Math.cos(t), sa = 0.5 + 0.5 * Math.sin(t), m = state.mix, n = ca + sa + 0.6;
      for (let i = 0; i < m.length; i++) m[i] = (a[i] * ca + b[i] * sa + 0.3) / n;
      paint(g, m, st, seed);
    };
    const start = () => { if (!state.raf) state.raf = requestAnimationFrame(frame); };
    if (still() || !("IntersectionObserver" in window)) { state.on = false; draw(canvas); return; }
    new IntersectionObserver((en) => { state.on = en[0].isIntersecting; if (state.on) start(); }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (state.on && !document.hidden) start(); });
  }

  const seen = new WeakSet();
  const ro = "ResizeObserver" in window ? new ResizeObserver((en) => en.forEach((e) => { if (!lives.has(e.target) || still()) draw(e.target); })) : null;
  function scan(root) {
    (root || document).querySelectorAll("canvas[data-topo]").forEach((c) => {
      if (seen.has(c)) return; seen.add(c);
      if (c.dataset.topoStyle === "live") live(c);
      if (ro) ro.observe(c); else draw(c);
    });
  }
  if (!ro) window.addEventListener("resize", () => document.querySelectorAll("canvas[data-topo]").forEach(draw));
  return { scan, draw };
})();
