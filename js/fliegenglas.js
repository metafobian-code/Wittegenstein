/* =====================================================================
   FLIEGENGLAS.exe — lógica
   ---------------------------------------------------------------------
   Secciones:
     0. Utilidades, almacenamiento y control de temporizadores
     1. Fases de la experiencia (1 atrapamiento … 5 salida)
     2. Botella, mosca y glitch (canvas)
     3. Salida, botella de puntos y final
     4. Ventanas, notificaciones y cursores falsos
     5. Cajas (§293): tu caja, comparar, vaciar, preguntas
     6. Chat (Russell / Wittgenstein) con etiquetas de procedencia
     7. Archivo de las Investigaciones
     8. Mesa de trabajo (Zettel): arrastrar, hilos, guardar, restablecer
     9. Sonido
    10. Teclado, eventos, bucle y arranque
   ===================================================================== */
(function () {
'use strict';

/* ===================== 0. Utilidades ===================== */
const D = window.FG;
const $ = id => document.getElementById(id);
const pk = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hhmm = () => new Date().toTimeString().slice(0, 5);
const fmt = s => String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60 | 0).padStart(2, '0');

/* Movimiento reducido: se consulta en vivo */
const RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let reduce = !!(RMQ && RMQ.matches);
if (RMQ && RMQ.addEventListener) RMQ.addEventListener('change', e => { reduce = e.matches; });

/* localStorage puede estar bloqueado: nunca debe romper la página */
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};

/* Intervalos que no corren con la pestaña oculta */
function every(ms, fn) { return setInterval(() => { if (!document.hidden) fn(); }, ms); }

/* Activar un elemento con role="button" por clic o por teclado */
function actBtn(el, fn) {
  el.addEventListener('click', e => { e.stopPropagation(); fn(e); });
  /* Un <button> real ya responde a Enter y Espacio con un clic */
  if (el.tagName !== 'BUTTON') el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
}
/* Construir elementos sin innerHTML para el texto */
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
/* Botón de la barra: ícono + etiqueta (la etiqueta se oculta en pantallas chicas) */
function barLabel(id, icon, label) { const b = $(id); b.textContent = icon; b.appendChild(el('span', 'lbl', ' ' + label)); b.setAttribute('aria-label', label); }
function srSay(t) { const s = $('sr'); s.textContent = ''; setTimeout(() => { s.textContent = t; }, 50); }

/* ===================== 1. Fases ===================== */
const P = { phase: 1, escaped: false, qs: new Set(), rel: 0, zettel: false, final: false };

function setPhase(n) {
  if (n <= P.phase) return;
  P.phase = n;
  const f = $('fase'); f.textContent = '';
  f.appendChild(el('b', null, 'Fase ' + n + '/5')); f.appendChild(el('span', 'lbl', ' · ' + D.FASES[n - 1]));
  srSay('Fase ' + n + ' de 5: ' + D.FASES[n - 1] + '.');
  hudLines = HUDTXT();
  if (n === 2) {
    setTimeout(() => toast(D.TOASTS.fuera), 2200);
    setTimeout(() => { if (!chatOpened) openChat(); }, 6500);
  }
  if (n === 3) {
    setTimeout(() => toast(D.TOASTS.fase3), 600);
    setTimeout(() => { if (!P.zettel) toast(D.TOASTS.fase4); }, 20000);
  }
  if (n === 4) setTimeout(() => { if (!P.final) { toast(D.TOASTS.puntos); setStatus('La botella que queda es de puntos.'); } }, 1500);
}
function evalPhase() {
  let n = P.phase;
  if (P.escaped && n < 2) n = 2;
  if (n >= 2 && P.qs.size >= 1 && n < 3) n = 3;
  if (n >= 3 && P.zettel && P.rel >= 1 && n < 4) n = 4;
  if (n > P.phase) { for (let k = P.phase + 1; k <= n; k++) setPhase(k); }
}

/* ===================== 2. Botella, mosca y glitch ===================== */
const cv = $('cv'), fc = $('fc');
const ctx = cv.getContext ? cv.getContext('2d') : null;
const fctx = fc.getContext ? fc.getContext('2d') : null;
const CANVAS = !!(ctx && fctx);

let W = innerWidth, H = innerHeight, dpr = 1, B = { cx: 0, top: 0, w: 0, h: 0, bottom: 0 }, segs = [], poly = [], cone = [], clip = null;
let intact = true, shards = [], clarity = 0, escapes = 0, reform = 0, glitch = 0, showCone = 0;
let freeze = 0, ghostA = 0, ghostT = 0;
const fly = { x: 0, y: 0, vx: 0, vy: 0, ang: 0, flap: 0 };
const ptr = { x: null, y: null };
const hits = [], traps = [];
let state = 'in', tIn = performance.now(), lastTrap = 0, trapI = 0;
const imgD = new Image(), imgG = new Image();
const chan = {};

/* Perfil de la botella: semiancho en función de la altura (0 arriba, 1 abajo) */
function prof(t) {
  if (t < .1) return .17;
  if (t < .28) { const u = (t - .1) / .18; return .17 + .33 * (1 - Math.cos(u * Math.PI)) / 2; }
  if (t < .88) { const u = (t - .28) / .6; return .5 + .025 * Math.sin(u * Math.PI); }
  const u = (t - .88) / .12; return .5 - .08 * u * u;
}
function layout() {
  dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  if (CANVAS) [cv, fc].forEach(c => { c.width = Math.max(1, W * dpr | 0); c.height = Math.max(1, H * dpr | 0); c.style.width = W + 'px'; c.style.height = H + 'px'; });
  const narrow = W < 900;
  const top = $('marq').offsetHeight + (narrow ? 40 : 56);
  const bot = narrow ? H - $('boxwin').offsetHeight - 34 - 26 : H - $('bar').offsetHeight - 30;
  let bh = Math.max(120, bot - top), bw = bh * .66;
  const maxW = narrow ? W * .86 : W * .42;
  if (bw > maxW) { bw = maxW; bh = bw / .66; }
  const cx = narrow ? W / 2 : 18 + bw * .56;
  const colL = cx + bw * .56 + 26;
  $('boxwin').style.left = narrow ? '' : colL + 'px';
  $('quote').style.left = narrow ? '' : colL + 'px';
  const m = $('mesa'); m.style.left = narrow ? '' : colL + 'px'; m.style.right = narrow ? '' : 'auto';
  B = { cx, top: top + ((bot - top) - bh) / 2, w: bw, h: bh }; B.bottom = B.top + B.h;
  const X = r => B.cx + r * B.w, Y = t => B.top + t * B.h, R = [], L = [], N = 44;
  for (let i = 0; i <= N; i++) { const t = i / N; R.push([X(prof(t)), Y(t)]); L.push([X(-prof(t)), Y(t)]); }
  const fr = [X(.2), Y(1)], fl = [X(-.2), Y(1)], ar = [X(.035), Y(.6)], al = [X(-.035), Y(.6)];
  segs = [];
  for (let i = 0; i < N; i++) { segs.push([...R[i], ...R[i + 1]]); segs.push([...L[i], ...L[i + 1]]); }
  segs.push([...L[0], ...R[0]], [...R[N], ...fr], [...L[N], ...fl], [...fr, ...ar], [...fl, ...al]);
  poly = [...R, fr, ar, al, fl, ...L.slice().reverse()];
  cone = [fr, ar, al, fl];
  if (window.Path2D) { clip = new Path2D(); R.forEach((p, i) => i ? clip.lineTo(...p) : clip.moveTo(...p)); L.slice().reverse().forEach(p => clip.lineTo(...p)); clip.closePath(); }
  $('again').style.top = (B.bottom - 64) + 'px'; $('again').style.left = B.cx + 'px';
  if (intact && !inPoly(fly.x, fly.y, poly)) putInside();
  if (mesa.open) placeAll();
}
function putInside() { fly.x = B.cx + (Math.random() - .5) * B.w * .3; fly.y = B.top + B.h * .25; fly.vx = fly.vy = 0; }
function inPoly(x, y, Pp) { let c = false; for (let i = 0, j = Pp.length - 1; i < Pp.length; j = i++) { const [xi, yi] = Pp[i], [xj, yj] = Pp[j];
  if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function cross(ax, ay, bx, by, cx_, cy, dx, dy) { const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx_); if (!d) return false;
  const u = ((cx_ - ax) * (dy - cy) - (cy - ay) * (dx - cx_)) / d, v = ((cx_ - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1; }
function segDist(px, py, s) { const [x1, y1, x2, y2] = s, dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / l; t = clamp(t, 0, 1); return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy)); }

/* Un paso de la mosca: sigue al puntero, choca con el vidrio, busca la luz */
function step() {
  const n = performance.now(), slow = freeze > 0 ? .15 : 1, jit = reduce ? .5 : 1.6;
  const tx = ptr.x ?? B.cx + Math.sin(n / 900) * B.w * .3, ty = ptr.y ?? B.top + B.h * .35 + Math.cos(n / 700) * B.h * .15;
  let ax = (tx - fly.x) * .012 + (Math.random() - .5) * jit, ay = (ty - fly.y) * .012 + (Math.random() - .5) * jit;
  if (intact && state === 'in') ay -= .2;                          // la luz de arriba la atrae
  fly.vx = (fly.vx * .88 + ax) * slow; fly.vy = (fly.vy * .88 + ay) * slow;
  const sp = Math.hypot(fly.vx, fly.vy); if (sp > 11) { fly.vx *= 11 / sp; fly.vy *= 11 / sp; }
  for (let k = 0; k < 2; k++) {
    const nx = fly.x + fly.vx / 2, ny = fly.y + fly.vy / 2; let hit = null;
    if (intact && !freeze) for (const s of segs) { if (cross(fly.x, fly.y, nx, ny, ...s) || segDist(nx, ny, s) < 3) { hit = s; break; } }
    if (hit) {
      const dx = hit[2] - hit[0], dy = hit[3] - hit[1], l = Math.hypot(dx, dy) || 1, nX = -dy / l, nY = dx / l, dot = fly.vx * nX + fly.vy * nY;
      fly.vx = (fly.vx - 2 * dot * nX) * .55; fly.vy = (fly.vy - 2 * dot * nY) * .55;
      if (Math.abs(dot) > 2.5) {
        hits.push({ x: nx, y: ny, r: 2, a: 1 }); SFX.tic(Math.abs(dot));
        if (!reduce) glitch = Math.max(glitch, Math.min(.5, Math.abs(dot) * .06));
        if (Math.abs(dot) > 3 && n - lastTrap > 1400) {             // la pregunta contra la que choca
          lastTrap = n; traps.push({ x: nx, y: ny, t: D.TRAMPAS[trapI++ % D.TRAMPAS.length], a: 1 });
        }
      }
      break;
    }
    /* Final: cruzar la botella de puntos cuando ya hay hilos en la mesa */
    if (!intact && !reform && !P.final && P.phase >= 4 && P.rel >= 2) {
      for (const s of segs) { if (cross(fly.x, fly.y, nx, ny, ...s)) { finalSeq(); break; } }
    }
    fly.x = nx; fly.y = ny;
  }
  fly.x = clamp(fly.x, 4, W - 4); fly.y = clamp(fly.y, 4, H - 4);
  if (Math.hypot(fly.vx, fly.vy) > .6) fly.ang = Math.atan2(fly.vy, fly.vx);
  fly.flap++; updateState();
}
let hint = 0;
function updateState() {
  if (!intact || freeze) return;
  const s = inPoly(fly.x, fly.y, poly) ? 'in' : inPoly(fly.x, fly.y, cone) ? 'cone' : 'out';
  if (s === state) {
    if (s === 'in') {
      const t = (performance.now() - tIn) / 1000;
      if (t > 20 && hint < 1) { hint = 1; toast(D.TOASTS.hint1); }
      if (t > 42 && hint < 2) { hint = 2; popup(D.HINTPOP); }
    }
    return;
  }
  state = s;
  if (s === 'cone') { setStatus('Estás en el embudo. Sigue bajando.'); srSay('La mosca está en el embudo.'); }
  if (s === 'in') { tIn = performance.now(); setStatus('Otra vez dentro de la botella.'); srSay('La mosca volvió a la botella.'); }
  if (s === 'out') escape();
}

/* Glitch RGB: copias del retrato teñidas por canal */
function tinted(img, color) {
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0); return c;
}
const off = document.createElement('canvas'), offx = off.getContext ? off.getContext('2d') : null;
function makeChans() {
  if (chan.d || !offx || !imgD.naturalWidth || !imgG.naturalWidth) return;
  chan.d = ['#f00', '#0f0', '#00f'].map(c => tinted(imgD, c));
  chan.g = ['#f00', '#0f0', '#00f'].map(c => tinted(imgG, c));
  off.width = imgD.naturalWidth; off.height = imgD.naturalHeight;
}

/* Capa de detección */
const HUDTXT = () => [
  'MOSCA DETECTADA  conf 0.' + (96 + Math.random() * 3 | 0),
  intact ? 'SALIDA: no encontrada' : P.final ? 'SALIDA: —' : '¿Y LA BOTELLA DE PUNTOS?',
  'EN LA BOTELLA: ' + (intact ? fmt((performance.now() - tIn) / 1000) : '--:--'),
  'PREGUNTAS: ' + P.qs.size + '/4 · HILOS: ' + P.rel,
  'FASE ' + P.phase + '/5 · ' + D.FASES[P.phase - 1].toUpperCase(),
];
let hudLines = HUDTXT(), hudTick = 0;
function drawHUD(t) {
  const C = '#00e5ff', M = '#ff2bd6', bx = B.cx - B.w * .56, by = B.top - 14, bw = B.w * 1.12, bh = B.h + 28, L = 30;
  ctx.save(); ctx.lineWidth = 1.5; ctx.strokeStyle = C; ctx.beginPath();
  [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); });
  ctx.stroke();
  if (!reduce) {
    const sy = by + ((t / 18) % bh), gr = ctx.createLinearGradient(0, sy - 40, 0, sy);
    gr.addColorStop(0, 'rgba(0,229,255,0)'); gr.addColorStop(1, 'rgba(0,229,255,.28)');
    ctx.fillStyle = gr; ctx.fillRect(bx, sy - 40, bw, 40); ctx.fillStyle = C; ctx.fillRect(bx, sy, bw, 1.5);
  }
  if (showCone > 0 && intact) { showCone--; ctx.strokeStyle = M; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.beginPath();
    cone.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = 'bold 13px "Courier New",monospace'; ctx.fillStyle = M; ctx.fillText('↓ SALIDA', cone[2][0] - 30, cone[2][1] - 10); }
  if (++hudTick % 30 === 0) hudLines = HUDTXT();
  const fs = W >= 1024 ? 14 : 12; ctx.font = fs + 'px "Courier New",monospace';
  hudLines.forEach((s, i) => { const y = by + 8 + i * (fs + 5), w = ctx.measureText(s).width + 10, x0 = bx + 6;
    ctx.fillStyle = 'rgba(0,0,0,.78)'; ctx.fillRect(x0, y, w, fs + 3); ctx.fillStyle = i === 1 ? M : C; ctx.fillText(s, x0 + 5, y + fs - 1); });
  ctx.restore();
}

/* Dibujo de un cuadro */
function draw(t) {
  step(); makeChans();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  if (B.w < 10) return;
  const g = ctx.createRadialGradient(B.cx, B.top, 0, B.cx, B.top, B.w * .8);
  g.addColorStop(0, 'rgba(255,255,230,.55)'); g.addColorStop(1, 'rgba(255,255,230,0)');
  ctx.fillStyle = g; ctx.fillRect(B.cx - B.w, B.top - B.w * .8, B.w * 2, B.w * 1.6);
  clarity += ((intact ? 0 : 1) - clarity) * (reduce ? 1 : .03);
  const gl = reduce ? 0 : glitch + (Math.random() < .01 ? .5 : 0);
  if (chan.d && clip) {
    const ih = B.h * 1.02, iw = ih * .77, ix = B.cx - iw / 2, iy = B.top - B.h * .01;
    ctx.save(); ctx.clip(clip);
    const sharp = clarity < .5, img = sharp ? imgD : imgG, ch = sharp ? chan.d : chan.g;
    ctx.imageSmoothingEnabled = !sharp;
    if (gl < .05) ctx.drawImage(img, ix, iy, iw, ih);
    else {
      offx.clearRect(0, 0, off.width, off.height); offx.globalCompositeOperation = 'lighter';
      const o = gl * 24;
      offx.drawImage(ch[0], -o * Math.random(), (Math.random() - .5) * o * .3); offx.drawImage(ch[1], 0, 0); offx.drawImage(ch[2], o * Math.random(), (Math.random() - .5) * o * .3);
      offx.globalCompositeOperation = 'source-over';
      ctx.drawImage(off, ix, iy, iw, ih);
    }
    ctx.restore();
    if (gl > .05) {
      const n = 2 + gl * 12 | 0, sx = Math.max(0, (B.cx - B.w * .6)), sw = B.w * 1.2;
      for (let i = 0; i < n; i++) { const y = B.top + Math.random() * B.h, h = 2 + Math.random() * 24 * gl, dx = (Math.random() - .5) * 140 * gl;
        ctx.drawImage(cv, sx * dpr, y * dpr, sw * dpr, h * dpr, sx + dx, y, sw, h); }
      if (Math.random() < gl * .5) { ctx.fillStyle = Math.random() < .5 ? '#75f94c' : '#ff00ff';
        ctx.fillRect(B.cx - B.w * .5 + Math.random() * B.w, B.top + Math.random() * B.h, 10 + Math.random() * 100 * gl, 2 + Math.random() * 8); }
    }
  }
  if (intact) {
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    if (freeze) { ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t / 30; }         // el vidrio se revela como dibujo
    ctx.beginPath(); segs.forEach(s => { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); }); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.beginPath();
    for (let t2 = .32; t2 < .8; t2 += .02) { const x = B.cx - (prof(t2) - .07) * B.w, y = B.top + t2 * B.h; t2 === .32 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    ctx.fillStyle = '#6b5a45'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
    ctx.fillRect(B.cx - B.w * .15, B.top - B.h * .045, B.w * .3, B.h * .05); ctx.strokeRect(B.cx - B.w * .15, B.top - B.h * .045, B.w * .3, B.h * .05);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath();
    [[-.38, -.42], [.38, .42]].forEach(([a, b]) => { ctx.moveTo(B.cx + a * B.w, B.bottom); ctx.lineTo(B.cx + b * B.w, B.bottom + 12); }); ctx.stroke();
    if (freeze && --freeze === 0) shatterNow();
  } else {
    /* La botella de puntos: la imagen que queda después de salir */
    ghostA += (ghostT - ghostA) * (reduce ? 1 : .02);
    if (ghostA > .01 && !reform) {
      ctx.save(); ctx.globalAlpha = ghostA; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.setLineDash([2, 7]);
      ctx.beginPath(); segs.forEach(s => { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); }); ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    shards.forEach(p => {
      if (reform) { p.x *= .9; p.y *= .9; p.r *= .9; } else { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; }
      const [x1, y1, x2, y2] = p.s, mx = (x1 + x2) / 2 + p.x, my = (y1 + y2) / 2 + p.y, hx = (x2 - x1) / 2, hy = (y2 - y1) / 2, c = Math.cos(p.r), s = Math.sin(p.r);
      if (my > H + 60 && !reform) return;
      ctx.beginPath(); ctx.moveTo(mx - hx * c + hy * s, my - hx * s - hy * c); ctx.lineTo(mx + hx * c - hy * s, my + hx * s + hy * c); ctx.stroke();
    });
    if (reform && (!shards.length || (Math.abs(shards[0].y) < 1 && Math.abs(shards[shards.length - 1].y) < 1))) rebottled();
  }
  drawHUD(t || 0);
  glitch *= .93;

  /* Capa superior: impactos, preguntas-trampa, recuadro de rastreo y mosca */
  fctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.clearRect(0, 0, W, H);
  for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; h.r += 1.4; h.a -= .05; if (h.a <= 0) { hits.splice(i, 1); continue; }
    fctx.strokeStyle = `rgba(255,255,255,${h.a})`; fctx.lineWidth = 1.5; fctx.beginPath(); fctx.arc(h.x, h.y, h.r, 0, 7); fctx.stroke(); }
  const tf = W >= 1024 ? 17 : 14; fctx.font = `italic bold ${tf}px "Times New Roman",serif`; fctx.textAlign = 'center';
  for (let i = traps.length - 1; i >= 0; i--) { const q = traps[i]; q.a -= reduce ? .008 : .012; if (!reduce) q.y -= .35; if (q.a <= 0) { traps.splice(i, 1); continue; }
    fctx.globalAlpha = Math.min(1, q.a * 1.4); fctx.lineWidth = 3; fctx.strokeStyle = '#fff'; fctx.strokeText(q.t, q.x, q.y - 14);
    fctx.fillStyle = '#000'; fctx.fillText(q.t, q.x, q.y - 14); fctx.globalAlpha = 1; }
  fctx.textAlign = 'start';
  fctx.strokeStyle = '#ff2bd6'; fctx.lineWidth = 1.2; fctx.strokeRect(fly.x - 16, fly.y - 16, 32, 32);
  fctx.font = 'bold 10px "Courier New",monospace'; fctx.fillStyle = '#ff2bd6'; fctx.fillText('mosca', fly.x - 16, fly.y - 20);
  drawFly();
}
function drawFly() {
  const c = fctx, s = W < 760 ? 1 : 1.4;
  c.save(); c.translate(fly.x, fly.y); c.rotate(fly.ang); c.scale(s, s);
  const f = reduce ? 1 : (fly.flap % 2 ? 1 : .55);
  c.fillStyle = 'rgba(220,235,255,.7)'; c.strokeStyle = '#000'; c.lineWidth = .6;
  c.beginPath(); c.ellipse(-2, -4 * f, 5, 2.4, -.5, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.ellipse(-2, 4 * f, 5, 2.4, .5, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#050505'; c.strokeStyle = '#fff'; c.lineWidth = .8;
  c.beginPath(); c.ellipse(-1, 0, 5.5, 3, 0, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.arc(5, 0, 2.6, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#c0201a'; c.fillRect(5.6, -2.2, 1.6, 1.6); c.fillRect(5.6, .6, 1.6, 1.6);
  c.restore();
}

/* ===================== 3. Salida y final ===================== */
function escape() {
  escapes++; $('esc').textContent = escapes;
  if (reduce) { intact = false; shatterNow(); return; }
  freeze = 46;                                    // un momento suspendido antes de romperse
  setStatus('…'); srSay('La mosca salió por el embudo.');
}
function shatterNow() {
  intact = false; freeze = 0; P.escaped = true; ghostT = P.final ? 0 : .38;
  shards = reduce ? [] : segs.map(s => { const mx = (s[0] + s[2]) / 2; return { s: s.slice(), x: 0, y: 0, r: 0, vx: (mx - B.cx) * .02 + (Math.random() - .5) * 3, vy: -2 - Math.random() * 4, vr: (Math.random() - .5) * .2 }; });
  SFX.shatter(); if (!reduce) glitch = 1.4;
  if (!reduce) { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = .9; requestAnimationFrame(() => { f.style.transition = 'opacity 1.2s'; f.style.opacity = 0; }); }
  revealSeq();
  setTimeout(() => { $('again').hidden = false; }, 7000);
  lockBoxes(false);
  setStatus(escapes === 1 ? 'Saliste. Las cajas se abrieron.' : 'Saliste otra vez.');
  srSay('Saliste de la botella. Las cajas se pueden abrir.');
  hudLines = HUDTXT(); evalPhase();
}
/* Tres tiempos: no hay respuesta; cambió el lugar; la cita */
function revealSeq() {
  const r1 = $('rv1'), r2 = $('rv2'), r3 = $('rv3');
  [r1, r2, r3].forEach(r => { r.classList.remove('on'); r.textContent = ''; });
  if (escapes === 1) {
    r1.textContent = 'No encontraste una respuesta.';
    r2.textContent = 'Cambió el lugar desde donde mirabas.';
    const c = el('span', 'cita'); const o = el('span', null, D.ARCHIVO.find(a => a.n === '309').o); o.lang = 'de';
    c.appendChild(o); c.appendChild(el('br')); c.appendChild(document.createTextNode('¿Cuál es tu objetivo en filosofía? Mostrarle a la mosca la salida del cazamoscas.'));
    c.appendChild(el('br')); c.appendChild(document.createTextNode('▣ cita verificada · Investigaciones §309 · trad. propia'));
    r3.appendChild(c);
  } else {
    r1.textContent = 'Otra vez fuera.';
    r2.textContent = '¿Cambió algo, además del lugar?';
  }
  const d = reduce ? [0, 0, 0] : [0, 1500, 3000];
  [r1, r2, r3].forEach((r, i) => setTimeout(() => r.classList.add('on'), d[i]));
  setTimeout(() => [r1, r2, r3].forEach(r => r.classList.remove('on')), reduce ? 7000 : 9500);
}
function hideReveal() { ['rv1', 'rv2', 'rv3'].forEach(id => $(id).classList.remove('on')); }
function reformBottle() {
  $('again').hidden = true; $('final').hidden = true;
  if (reduce || !shards.length) { rebottled(); return; }
  reform = 1; SFX.win(); setStatus('Los mismos puntos, recorridos otra vez desde otra dirección.');
}
function rebottled() {
  reform = 0; intact = true; state = 'in'; hint = 0; tIn = performance.now(); ghostA = ghostT = 0; shards = [];
  putInside(); SFX.tic(8); if (!reduce) glitch = .8;
  lockBoxes(true); hudLines = HUDTXT(); srSay('La botella está entera otra vez. La mosca está dentro.');
}
actBtn($('againb'), reformBottle);

/* Fase 5: cruzar la botella de puntos. No hay explicación final. */
function finalSeq() {
  P.final = true; ghostT = 0; setPhase(5);
  document.querySelectorAll('.win.pop').forEach(w => w.remove()); autoWins = 0;
  $('marqtxt').textContent = ' ★ fase 5/5 ★ la mosca ya no choca ★ la botella era un dibujo de puntos ★ la pregunta sigue abierta ★ ';
  const fin = $('final'), p1 = $('fin1'), p2 = $('fin2'), p3 = $('fin3');
  p1.textContent = D.FINAL[0]; p2.textContent = D.FINAL[1];
  [p1, p2, p3].forEach(p => p.classList.remove('on'));
  fin.hidden = false; SFX.final();
  const d = reduce ? [0, 0, 0] : [300, 2400, 4600];
  [p1, p2, p3].forEach((p, i) => setTimeout(() => p.classList.add('on'), d[i]));
  setTimeout(() => $('fin-seguir').focus(), reduce ? 0 : 4800);
  setStatus('Fase 5/5. La pregunta sigue abierta.');
}
actBtn($('fin-seguir'), () => { $('final').hidden = true; });
actBtn($('fin-botella'), reformBottle);

function setStatus(s) {
  $('st').textContent = s; clearTimeout(setStatus.t);
  setStatus.t = setTimeout(() => { $('st').textContent = intact ? 'Listo, pero la mosca sigue en la botella.' : P.final ? 'Listo.' : 'Listo. La mosca anda suelta.'; }, 4500);
}

/* ===================== 4. Ventanas, notificaciones, cursores ===================== */
let autoWins = 0;
function placeWin(w) {
  const x0 = W >= 900 ? B.cx + B.w * .56 + 10 : 12;
  w.style.left = (x0 + Math.random() * Math.max(10, W - x0 - 380)) + 'px';
  w.style.top = (40 + Math.random() * Math.max(10, H * .45)) + 'px';
}
/* Ventana genérica de Windows 95 (sin innerHTML para el texto) */
function win95({ title, msg, q, icon = '!', iconStyle, buttons = [], auto = false, focus = false }) {
  const w = el('div', 'win pop'); w.setAttribute('role', 'alertdialog');
  const id = 'w' + Math.random().toString(36).slice(2, 8);
  const t = el('div', 't'); const ts = el('span', null, title); ts.id = id + 't'; t.appendChild(ts);
  const x = el('button', 'x', '×'); x.setAttribute('aria-label', 'Cerrar'); t.appendChild(x); w.appendChild(t);
  w.setAttribute('aria-labelledby', id + 't');
  const c = el('div', 'c'); const ic = el('div', 'ic', icon); ic.setAttribute('aria-hidden', 'true'); if (iconStyle) ic.style.cssText = iconStyle;
  const m = el('div', 'm', msg); if (q) m.appendChild(el('div', 'q', q)); c.appendChild(ic); c.appendChild(m); w.appendChild(c);
  const bs = el('div', 'bs');
  const close = () => { if (!w.isConnected) return; w.remove(); if (auto) autoWins--; };
  buttons.forEach(b => { const bb = el('button', 'b95', b.label); bb.addEventListener('click', e => { e.stopPropagation(); close(); if (b.fn) b.fn(); }); bs.appendChild(bb); });
  w.appendChild(bs); x.addEventListener('click', e => { e.stopPropagation(); close(); });
  w._close = close;
  placeWin(w); document.body.appendChild(w); if (auto) autoWins++;
  SFX.win(); if (!reduce) glitch = Math.max(glitch, .5);
  if (focus) { const f = bs.querySelector('button'); if (f) f.focus(); }
  return w;
}
function popup(msg) {
  if (autoWins >= 3 || P.final) return;
  const [m, q, exit] = msg || pk(D.POPS);
  const buttons = [{ label: 'Aceptar' }];
  if (exit && intact) buttons.push({ label: 'Mostrar salida', fn: () => { showCone = 260; setStatus('La salida es el embudo de abajo.'); SFX.lid(); } });
  win95({ title: 'Fliegenglas.exe', msg: m.replace('%t', fmt((performance.now() - tIn) / 1000)), q, buttons, auto: true });
}

let ti = 0;
function toast(t) {
  const [a, b, s] = t || D.TOASTS.list[ti++ % D.TOASTS.list.length];
  const box = $('toasts'), n = el('button', 'toast');
  const av = el('span', 'av', a); av.setAttribute('aria-hidden', 'true');
  const tx = el('span'); tx.appendChild(el('b', null, b)); tx.appendChild(el('span', null, s));
  n.appendChild(av); n.appendChild(tx);
  n.addEventListener('click', e => { e.stopPropagation(); n.remove();
    if (a === 'B' || a === 'L') openChat(); else if (a === '✂') openMesa(); else if (a === '📁') openArch(); else if (a === '?') { const f = $('preg-l').querySelector('button'); if (f) f.focus(); } });
  box.prepend(n); SFX.toast(); while (box.children.length > 3) box.lastChild.remove();
  setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 500); }, 6500);
}

/* Cursores falsos: otros que miran la botella */
const ARROW = '<svg viewBox="0 0 12 19" width="12" height="19"><path d="M.5 .5v15.6l3.7-3.6 2.4 5.6 2.5-1-2.4-5.5h5.1z" fill="#fff" stroke="#000"/></svg>';
const HAND = '<svg viewBox="0 0 17 22" width="17" height="22"><path d="M5 1.5c1 0 1.6.7 1.6 1.6V10l.3-1.6c1.4-.4 2.3.3 2.4 1.3.9-.6 2.2-.3 2.4.9 1-.6 2.4 0 2.4 1.2V16c0 3-2 5.5-5 5.5H8c-2 0-3.2-1-4.3-2.6L.8 14.3c-.6-1 .7-2.2 1.7-1.4l1 1V3.1c0-.9.5-1.6 1.5-1.6z" fill="#fff" stroke="#000"/></svg>';
const curs = [];
for (let i = 0, n = reduce ? 0 : (innerWidth < 600 ? 8 : 16); i < n; i++) {
  const c = el('div', 'cur'); c.innerHTML = Math.random() < .2 ? HAND : ARROW; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  curs.push({ el: c, x: Math.random() * innerWidth, y: Math.random() * innerHeight, tx: 0, ty: 0, sp: .015 + Math.random() * .035, wait: 0, tap: 0, glass: 0 });
}
function pickCur(c) {
  const r = Math.random();
  if (r < .4 && intact && segs.length) { const s = segs[Math.random() * segs.length | 0]; c.tx = s[0] + (s[0] < B.cx ? -6 : 6); c.ty = s[1]; c.glass = 1; }
  else if (r < .55) { c.tx = fly.x + (Math.random() - .5) * 60; c.ty = fly.y + (Math.random() - .5) * 60; c.glass = 0; }
  else { c.tx = Math.random() * W; c.ty = Math.random() * H; c.glass = 0; }
}
function stepCurs() {
  if (reduce) { curs.forEach(c => { c.el.style.display = 'none'; }); return; }
  curs.forEach(c => {
    if (c.wait > 0) { c.wait--; if (!c.wait) pickCur(c); }
    else { c.x += (c.tx - c.x) * c.sp + (Math.random() - .5); c.y += (c.ty - c.y) * c.sp + (Math.random() - .5);
      if (Math.hypot(c.tx - c.x, c.ty - c.y) < 3) { c.wait = 30 + Math.random() * 120 | 0; if (c.glass && intact) { c.tap = 8; hits.push({ x: c.x, y: c.y, r: 1, a: .7 }); SFX.tic(2); } } }
    const s = c.tap > 0 ? .8 : 1; if (c.tap > 0) c.tap--;
    c.el.style.display = ''; c.el.style.transform = `translate(${c.x}px,${c.y}px) scale(${s})`;
  });
}

/* ===================== 5. Cajas (§293) ===================== */
const OWN = ['A', 'Russell', 'C', 'tú', 'D', 'E', 'F', 'Ludwig'];
const boxesEl = $('boxes');
OWN.forEach(o => {
  const b = el('button', 'box' + (o === 'tú' ? ' me' : '')); b.dataset.o = o;
  b.setAttribute('aria-label', o === 'tú' ? 'Tu caja' : 'Caja de ' + o);
  b.appendChild(el('span', 'l')); b.appendChild(el('span', 'b', 'escarabajo')); b.appendChild(el('span', 'xx')); b.appendChild(el('span', 'o', o));
  boxesEl.appendChild(b);
});
function lockBoxes(lock) {
  boxesEl.classList.toggle('locked', lock);
  boxesEl.querySelectorAll('.box').forEach(b => b.setAttribute('aria-disabled', lock ? 'true' : 'false'));
  if (lock && !$('mine').hidden) closeMine();
}
lockBoxes(true);
boxesEl.addEventListener('click', e => {
  const b = e.target.closest('.box'); if (!b) return; e.stopPropagation();
  if (boxesEl.classList.contains('locked')) { setStatus('La mosca sigue en la botella. Desde ahí no llega a las cajas.'); SFX.tic(5); if (!reduce) glitch = .4; return; }
  const o = b.dataset.o;
  if (o === 'tú') { openMine(b); return; }
  b.classList.remove('shake', 'peek'); void b.offsetWidth; if (!reduce) b.classList.add('shake', 'peek'); SFX.rattle();
  win95({ title: 'Schachteln.exe', msg: 'No puedes mirar en la caja de ' + o + '.', q: D.VISITANTES[o].dice, icon: '×', iconStyle: 'background:#e22;color:#fff', buttons: [{ label: 'Aceptar' }], focus: true });
});

/* Estado de tu caja (la sesión) y memoria entre visitas */
const CAJA_KEY = 'fliegenglas:caja:v1';
const cajaPrev = store.get(CAJA_KEY) || { descs: [] };
const CAJA = { looks: 0, sig: null, changes: 0, empty: false, descs: [], prevShown: false, bug: null };
const COLORES = [['#000', 'negro'], ['#0b5d1e', 'verde oscuro'], ['#4a148c', 'violeta'], ['#5a3a1a', 'pardo']];
function genBug() {
  const legs = Math.random() < .2 ? 4 + (Math.random() * 6 | 0) * 2 : 6;
  const size = Math.random(), col = pk(COLORES);
  return { legs, col: col[0], colName: col[1], bl: 34 + size * 26, bw: 22 + Math.random() * 18, size: size < .33 ? 'pequeño' : size < .66 ? 'mediano' : 'grande',
           spots: Math.random() < .5, seed: Math.random() * 1e9 | 0 };
}
function seeded(s) { return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
function drawBug(b) {
  const c = $('bug'), x = c.getContext && c.getContext('2d'); if (!x) return;
  const w = c.width, h = c.height; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  if (!b) { x.fillStyle = '#555'; x.font = 'italic 15px "Times New Roman",serif'; x.textAlign = 'center'; x.fillText('(vacía)', w / 2, h / 2 + 5); x.textAlign = 'start';
    c.setAttribute('aria-label', 'Tu caja está vacía'); return; }
  const r = seeded(b.seed), cx = w / 2, cy = h / 2 + 6, { bl, bw } = b;
  x.strokeStyle = '#000'; x.lineWidth = 2.2; x.lineCap = 'round';
  for (let i = 0; i < b.legs / 2; i++) { const yy = cy - bl * .35 + i * (bl * .7 / (b.legs / 2 - 1 || 1)), sp = bw * (1.4 + r() * .7);
    [-1, 1].forEach(d => { x.beginPath(); x.moveTo(cx + d * bw * .5, yy); x.lineTo(cx + d * sp * .8, yy - 6 + r() * 12); x.lineTo(cx + d * sp, yy + 8 + r() * 10); x.stroke(); }); }
  [-1, 1].forEach(d => { x.beginPath(); x.moveTo(cx + d * 4, cy - bl - 8); x.quadraticCurveTo(cx + d * 14, cy - bl - 26, cx + d * (22 + r() * 10), cy - bl - 30); x.stroke(); });
  x.fillStyle = b.col;
  x.beginPath(); x.ellipse(cx, cy + bl * .1, bw, bl, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(cx, cy - bl * .95, bw * .62, bl * .32, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(cx, cy - bl * 1.3, bw * .36, bl * .18, 0, 0, 7); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx, cy - bl * .7); x.lineTo(cx, cy + bl * 1.05); x.stroke();
  if (b.spots) { x.fillStyle = '#fff'; for (let i = 0; i < 80; i++) { const a = r() * 7, rr = r(); if (r() < .5) x.fillRect(cx + Math.cos(a) * bw * rr * .9 | 0, cy + bl * .1 + Math.sin(a) * bl * rr * .9 | 0, 2, 2); } }
  try {                                                           // aberración RGB leve
    const img = x.getImageData(0, 0, w, h), d = img.data, o = 3, copy = new Uint8ClampedArray(d);
    for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) { const i = (y * w + xx) * 4; d[i] = copy[(y * w + Math.min(w - 1, xx + o)) * 4]; d[i + 2] = copy[(y * w + Math.max(0, xx - o)) * 4 + 2]; }
    x.putImageData(img, 0, 0);
  } catch (e) { /* sin acceso a píxeles: se queda sin aberración */ }
  c.setAttribute('aria-label', 'Un escarabajo: ' + sig(b));
}
const sig = b => b ? `${b.legs} patas, ${b.colName}, ${b.size}${b.spots ? ', con manchas' : ''}` : 'vacía';
function logCaja(t, cls) { const p = el('p', cls, t); const r = $('registro'); r.appendChild(p); r.scrollTop = r.scrollHeight; }

function openMine(boxBtn) {
  hideReveal(); boxBtn.classList.add('open'); $('mine').hidden = false; SFX.lid();
  if (!CAJA.prevShown && cajaPrev.descs && cajaPrev.descs.length) {
    const last = cajaPrev.descs[cajaPrev.descs.length - 1];
    logCaja(`Visita anterior (${last.f}): anotaste «${last.t}».`); CAJA.prevShown = true;
  }
  if (!CAJA.looks) look(); else drawBug(CAJA.empty ? null : CAJA.bug);
  setStatus('Esta es tu caja. Solo tú puedes verla.');
  $('b-mirar').focus();
}
function closeMine() { $('mine').hidden = true; const b = boxesEl.querySelector('.box.me'); if (b) b.classList.remove('open'); }
actBtn($('mx'), closeMine);

function look() {
  CAJA.looks++;
  if (CAJA.empty) { drawBug(null); logCaja(`Vista ${CAJA.looks}: vacía.`); $('mmsg').textContent = 'Sigue vacía.'; return; }
  const b = genBug(), s = sig(b); CAJA.bug = b; drawBug(b);
  if (CAJA.sig && s !== CAJA.sig) CAJA.changes++;
  logCaja(`Vista ${CAJA.looks}: ${s}.`);
  $('mmsg').textContent = CAJA.looks === 1 ? 'Solo tú puedes verlo. Puedes describirlo.' : (CAJA.sig && s !== CAJA.sig ? 'No es igual que hace un momento.' : 'Parece el mismo.');
  CAJA.sig = s; SFX.blip();
  if (CAJA.changes >= 2) unlockQ('q3');
}
actBtn($('b-mirar'), look);

$('desc').addEventListener('submit', e => {
  e.preventDefault();
  const inp = $('din'), v = inp.value.trim(); if (!v) return;
  inp.value = ''; CAJA.descs.push(v); logCaja(`Anotaste: «${v}».`);
  const prevD = cajaPrev.descs && cajaPrev.descs.length ? cajaPrev.descs[cajaPrev.descs.length - 1].t : null;
  const descs = (cajaPrev.descs || []).concat([{ t: v, f: new Date().toLocaleDateString('es') }]).slice(-12);
  store.set(CAJA_KEY, { descs });
  /* La etiqueta de la caja se reescribe sola: vuelve a decir «escarabajo» */
  const label = boxesEl.querySelector('.box.me .b'), target = 'escarabajo', chars = 'abcdefghijklmnñopqrstuvwxyz█▓▒░';
  let n = 0; label.textContent = v.slice(0, 14);
  const done = () => {
    label.textContent = target; if (!reduce) glitch = .6;
    $('mmsg').textContent = 'Anotado. En la etiqueta de tu caja sigue diciendo «escarabajo».';
    if (CAJA.looks >= 1) unlockQ('q1');
    if (prevD && norm(prevD) !== norm(v)) { logCaja(`La vez anterior anotaste «${prevD}». ¿Es el mismo escarabajo?`); unlockQ('q3'); }
  };
  if (reduce) { done(); return; }
  const iv = setInterval(() => { n++;
    const len = Math.round(v.length + (target.length - v.length) * Math.min(1, n / 14)); let out = '';
    for (let i = 0; i < len; i++) out += (n / 14 > i / len + .1) ? (target[i] || '') : chars[Math.random() * chars.length | 0];
    label.textContent = out.slice(0, 14); SFX.blip();
    if (n >= 18) { clearInterval(iv); done(); } }, 70);
});

/* Panel de juego dentro de tu caja: preguntas de otros, respuestas públicas */
function juego(lines, opts) {
  const j = $('juego'); j.hidden = false; j.textContent = '';
  lines.forEach(l => j.appendChild(el('p', null, l)));
  if (opts && opts.length) { const bs = el('div', 'bs'); opts.forEach(o => { const b = el('button', 'b95', o.label); b.addEventListener('click', e => { e.stopPropagation(); o.fn(); }); bs.appendChild(b); }); j.appendChild(bs);
    setTimeout(() => { const f = bs.querySelector('button'); if (f) f.focus(); }, 30); }
}
actBtn($('b-vaciar'), () => {
  CAJA.empty = !CAJA.empty;
  $('b-vaciar').textContent = CAJA.empty ? 'Llenar la caja' : 'Vaciar la caja';
  if (!CAJA.empty) { look(); $('juego').hidden = true; return; }
  drawBug(null); logCaja('Vaciaste la caja.'); $('mmsg').textContent = 'La caja está vacía.'; SFX.lid();
  setTimeout(() => juego(['D te pregunta: «¿Tienes un escarabajo?»'], [
    { label: 'Sí', fn: () => fin('D: «Yo también. Entonces podemos seguir hablando de escarabajos.»') },
    { label: 'No', fn: () => fin('D: «¿Y qué es lo que no tienes?»') },
    { label: 'No sé', fn: () => fin('D: «Yo tampoco sé qué hay en la mía. Igual decimos «escarabajo».»') },
  ]), reduce ? 0 : 500);
  function fin(r) { juego([r, 'La etiqueta de tu caja sigue diciendo «escarabajo».']); unlockQ('q2'); }
});
actBtn($('b-comp'), () => {
  const lines = ['Lo que dicen los otros visitantes (simulados) de sus escarabajos:'];
  ['A', 'Russell', 'C', 'D', 'E', 'F', 'Ludwig'].forEach(o => lines.push(`${o}: ${D.VISITANTES[o].desc}`));
  lines.push(CAJA.descs.length ? `Tú: ${CAJA.descs[CAJA.descs.length - 1]}` : 'Tú: (todavía no lo describiste)');
  lines.push('¿Tu escarabajo es igual al de A?');
  juego(lines, [
    { label: 'Sí', fn: () => paso2('A: «¿Y en qué lo notas? Tú no has visto el mío.»') },
    { label: 'No', fn: () => paso2('A: «Pero los dos decimos «escarabajo» y nos entendemos cuando lo pedimos.»') },
    { label: 'No puedo saberlo', fn: () => paso2('A: «Yo tampoco. Y sin embargo seguimos usando la palabra.»') },
  ]);
  function paso2(r) {
    juego([r, 'A te pide: «Pásame tu escarabajo.»'], [
      { label: 'Pasarle la caja', fn: () => fin('A recibe la caja sin abrirla: «Gracias. Con eso me basta.»') },
      { label: 'Describírselo', fn: () => fin('A escucha y asiente: «Sí, eso es un escarabajo». No ha visto nada.') },
    ]);
  }
  function fin(r) { juego([r]); unlockQ('q4'); }
});

/* Preguntas: aparecen; no se responden */
function unlockQ(id) {
  if (P.qs.has(id)) return;
  P.qs.add(id);
  const q = D.PREGUNTAS[id], li = el('li', reduce ? '' : 'nueva', q.t + ' ');
  const n = (q.ref.match(/\d+/) || [])[0];
  if (n) { const b = el('button', null, '→ archivo §' + n); b.addEventListener('click', e => { e.stopPropagation(); openArch(n); }); li.appendChild(b); }
  $('preg-l').appendChild(li); $('preg').hidden = false; $('preg-n').textContent = '(' + P.qs.size + '/4)';
  SFX.preg(); if (!reduce) glitch = Math.max(glitch, .5);
  setStatus('Nueva pregunta en preguntas.txt.');
  hudLines = HUDTXT(); evalPhase(); layout();
}

/* ===================== 6. Chat ===================== */
const TAG = { cita: '▣ cita verificada', testimonio: '◆ testimonio', parafrasis: '◇ paráfrasis', ficcion: '○ ficción' };
const msgs = $('msgs');
let chatTok = 0, chatOpened = false, lastWho = '', scriptIdx = 0, scriptRunning = false, lastTopic = null;
const topicCount = {}, chatHist = [];
function addMsg(m) {
  if (m.w !== 'me' && m.w !== 'sys' && m.w !== lastWho) msgs.appendChild(el('div', 'who', D.NAMES[m.w] || ''));
  lastWho = m.w;
  const d = el('div', 'bm ' + m.w + (!reduce && m.w !== 'me' && m.w !== 'sys' && m.k !== 'cita' && Math.random() < .15 ? ' gl' : ''));
  if (m.o) { const o = el('span', 'orig', m.o); o.lang = /[äöüß]|\b(der|die|das|ist|nicht|und|zeigen|kann)\b/i.test(m.o) ? 'de' : 'en'; d.appendChild(o); }
  d.appendChild(document.createTextNode(m.t));
  if (m.k) d.appendChild(el('small', 'tag', TAG[m.k] + (m.ref ? ' · ' + m.ref : '') + (m.o ? ' · trad. propia' : '')));
  msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
}
async function typing(ms, tok) {
  const t = el('div', 'bm typing'); t.innerHTML = '<i></i><i></i><i></i>'; t.setAttribute('aria-label', 'escribiendo');
  msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight; await sleep(reduce ? Math.min(ms, 400) : ms); t.remove(); return tok === chatTok;
}
async function say(m, tok) {
  if (m.w === 'sys') { addMsg(m); return true; }
  if (!await typing(600 + m.t.length * 22 + Math.random() * 400, tok)) return false;
  addMsg(m); SFX.msg(); if (!reduce) glitch = Math.max(glitch, .25); return true;
}
async function runScript() {
  if (scriptRunning) return; scriptRunning = true; const tok = chatTok;
  while (scriptIdx < D.GUION.length) {
    const m = D.GUION[scriptIdx];
    if (m.w === 'typing') { if (!await typing(4200, tok)) break; scriptIdx++; continue; }
    if (!await say(m, tok)) break;
    scriptIdx++; if (tok !== chatTok) break; await sleep(reduce ? 50 : 300);
  }
  if (tok === chatTok) scriptRunning = false;     // si otro guion tomó el relevo, no le quita la bandera
}
function openChat() {
  $('chat').hidden = false; chatOpened = true;
  if (scriptIdx < D.GUION.length) runScript();
  setTimeout(() => $('chin').focus({ preventScroll: true }), 50);
}
function closeChat() { chatTok++; scriptRunning = false; $('chat').hidden = true; }
actBtn($('chx'), closeChat);
actBtn($('b-chat'), () => { $('chat').hidden ? openChat() : closeChat(); });

/* Respuestas sin conexión: tema, seguimiento y época */
const STOP = new Set(['que', 'como', 'cual', 'cuales', 'porque', 'donde', 'cuando', 'quien', 'sobre', 'entre', 'tiene', 'tienen', 'puede', 'pueden', 'esto', 'esta', 'este', 'para',
  'pero', 'sino', 'todo', 'todos', 'usted', 'ustedes', 'ellos', 'crees', 'creen', 'piensas', 'piensan', 'dime', 'acerca', 'alguna', 'algun', 'mucho', 'muchos', 'estan', 'eres', 'hacer',
  'hace', 'sabes', 'saben', 'opinan', 'opinas', 'gusta', 'gustan', 'gustaria']);
function localAnswer(q) {
  const n = ' ' + norm(q).replace(/[¿?¡!.,;:«»"()]/g, ' ').replace(/\s+/g, ' ') + ' ';
  if (/\b(cita|citas|textual|lo dijo|lo dijeron|dijo eso|de verdad dijo|es real|es verdad que dijo|fuente|inventad)/.test(n)) return { meta: true, order: [] };
  const wantsT = /tractatus|joven|primer libro|primera epoca/.test(n);
  const follow = n.trim().length < 32 && /^(por que|porque|como asi|explica|explicame|y eso|y|no entiendo|un ejemplo|ejemplo|entonces|o sea|que quieres decir|por ejemplo)\b/.test(n.trim());
  const score = t => t.k.reduce((s, k) => s + (n.includes(k) ? 1 : 0), 0);
  const hits = D.KB.filter(t => score(t) > 0).sort((a, b) => score(b) - score(a));
  let topic = hits[0] || null, useMas = false;
  if (!topic && follow && lastTopic) { topic = lastTopic; useMas = true; }
  if (topic) {
    if (topic === lastTopic && topicCount[topic.id]) useMas = true;
    lastTopic = topic; topicCount[topic.id] = (topicCount[topic.id] || 0) + 1;
    const Lk = wantsT && topic.L1 ? 'L1' : (topic.L2 ? 'L2' : 'L1');
    const R = useMas && topic.mas && topic.mas.R ? topic.mas.R : (topic.R ? pk(topic.R) : null);
    const L = useMas && topic.mas && topic.mas.L2 && Lk === 'L2' ? topic.mas.L2 : pk(topic[Lk]);
    return order({ R, [Lk]: L }, n, Lk);
  }
  const words = q.toLowerCase().replace(/[¿?¡!.,;:«»"()]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !STOP.has(norm(w)));
  const w = words.length ? words.reverse().sort((a, b) => b.length - a.length)[0] : 'eso';
  const fill = x => ({ ...x, t: x.t.replace('%w', w) });
  return order({ R: fill(D.RESPALDO.R[0]), L2: fill(D.RESPALDO.L2[0]) }, n, 'L2');
}
function order(ans, n, Lk) {
  const toL = /ludwig|wittgenstein/.test(n) && !/russell|bertie|bertrand/.test(n);
  const toR = /russell|bertie|bertrand/.test(n) && !/ludwig|wittgenstein/.test(n);
  ans.order = toL ? [Lk, 'R'] : toR ? ['R', Lk] : (Math.random() < .5 ? ['R', Lk] : [Lk, 'R']);
  return ans;
}
/* Respuestas con Claude (solo cuando la pieza se abre dentro de Claude) */
let samp = null;
(async () => { try { if (window.claude && window.claude.use) samp = await window.claude.use('sample'); } catch (e) { samp = null; } })();
async function askClaude(q) {
  const hist = chatHist.slice(-8).map(([w, t]) => w + ': ' + t).join('\n');
  const prompt = `Eres el guionista de una pieza de net art filosófico. En un chat de grupo están Bertrand Russell (el de «La filosofía del atomismo lógico», 1918: hechos, átomos lógicos, conocimiento directo de datos sensoriales, «esto» como nombre propio lógico, teoría de las descripciones; admitía que un lenguaje lógicamente perfecto sería en buena parte privado del hablante) y Ludwig Wittgenstein. Distingue al Wittgenstein del Tractatus (1921: figura lógica, decir y mostrar, silencio) del de las Investigaciones filosóficas (1953: significado como uso en una gran clase de casos, juegos de lenguaje, parecidos de familia, seguir una regla como práctica, argumento del lenguaje privado §243–315, el escarabajo §293, «no es un algo pero tampoco una nada» §304, la mosca §309). No caricaturices: Russell no es un mentalista ingenuo y Wittgenstein no responde solo con preguntas ni niega que haya experiencias.
Un visitante les escribe. Responde como cada uno, en español, primera persona, máximo dos frases cada uno, sin emojis. No inventes citas textuales: nunca pongas entre comillas palabras atribuidas como si las hubieran escrito. Cada respuesta lleva una etiqueta: "parafrasis" si reformula una idea localizable (y entonces da la referencia breve: obra y parágrafo o conferencia) o "ficcion" si es diálogo inventado inspirado en sus posiciones. Usa la época de Wittgenstein que corresponda a la pregunta (por defecto, las Investigaciones). Si el mensaje es ofensivo o pide algo dañino, den una evasiva breve y filosófica.
Conversación reciente:
${hist || '(ninguna)'}
Mensaje del visitante: ${q}
Devuelve solo JSON válido: {"first":"R" o "L","R":{"t":"...","k":"parafrasis|ficcion","ref":"..."},"L":{"t":"...","k":"parafrasis|ficcion","ref":"...","era":"tractatus|investigaciones"}}`;
  const res = await samp(prompt, { modelTier: 'quick', cache: false });
  const m = (res && res.text || '').match(/\{[\s\S]*\}/); if (!m) return null;
  const j = JSON.parse(m[0]); if (!j.R && !j.L) return null;
  const fix = x => x && x.t ? { t: String(x.t).slice(0, 360), k: x.k === 'parafrasis' ? 'parafrasis' : 'ficcion', ref: x.ref ? String(x.ref).slice(0, 80) : '' } : null;
  const Lk = j.L && j.L.era === 'tractatus' ? 'L1' : 'L2';
  const ans = { R: fix(j.R), [Lk]: fix(j.L) };
  ans.order = j.first === 'L' ? [Lk, 'R'] : ['R', Lk];
  return ans;
}
$('chform').addEventListener('submit', async e => {
  e.preventDefault(); const inp = $('chin'), v = inp.value.trim(); if (!v) return;
  inp.value = ''; const tok = ++chatTok; scriptRunning = false;
  addMsg({ w: 'me', t: v }); SFX.sent(); chatHist.push(['Visitante', v]);
  const t = el('div', 'bm typing'); t.innerHTML = '<i></i><i></i><i></i>'; msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
  let ans = null;
  if (samp) { try { ans = await askClaude(v); } catch (err) { if (err && err.code === 'not_granted') samp = null; } }
  if (!ans) { await sleep(reduce ? 150 : 800); ans = localAnswer(v); }
  t.remove(); if (tok !== chatTok) return;
  if (ans.meta) addMsg({ w: 'sys', t: D.META });
  for (const w of ans.order) {
    const m = ans[w]; if (!m) continue;
    if (!await say({ w, t: m.t, k: m.k, ref: m.ref }, tok)) return;
    chatHist.push([w === 'R' ? 'Russell' : 'Wittgenstein', m.t]); await sleep(300);
  }
  if (tok === chatTok && scriptIdx < D.GUION.length) { await sleep(1500); if (tok === chatTok && !$('chat').hidden) runScript(); }
});

/* ===================== 7. Archivo ===================== */
let archTab = 'privado', archCur = null;
function openArch(n) {
  const e = n ? D.ARCHIVO.find(a => a.n === String(n)) : null;
  if (e) archTab = e.g;
  hideReveal(); $('arch').hidden = false; renderArchList();
  showFicha(e || archCur || D.ARCHIVO.find(a => a.g === archTab));
  const cur = $('arch-l').querySelector('[aria-current="true"]'); if (cur) cur.focus();
}
function closeArch() { $('arch').hidden = true; }
function renderArchList() {
  $('tab-p').setAttribute('aria-selected', archTab === 'privado'); $('tab-o').setAttribute('aria-selected', archTab === 'otros');
  const ul = $('arch-l'); ul.textContent = '';
  D.ARCHIVO.filter(a => a.g === archTab).forEach(a => {
    const li = el('li'), b = el('button', null, '§ ' + a.n + ' · ' + a.titulo); b.dataset.n = a.n;
    if (archCur && archCur.n === a.n) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', e => { e.stopPropagation(); showFicha(a); });
    li.appendChild(b); ul.appendChild(li);
  });
}
function showFicha(a) {
  if (!a) return; archCur = a;
  $('arch-l').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.n === a.n ? 'true' : 'false'));
  const f = $('arch-f'); f.textContent = ''; f.scrollTop = 0;
  f.appendChild(el('h3', null, '§ ' + a.n + ' · ' + a.titulo));
  if (a.o) {
    f.appendChild(el('p', 'et', 'Fragmento · ▣ cita verificada (original alemán)'));
    const o = el('p', 'orig', a.o); o.lang = 'de'; f.appendChild(o);
    f.appendChild(el('p', null, a.t + ' (trad. propia)'));
  }
  f.appendChild(el('p', 'et', '◇ Paráfrasis'));
  f.appendChild(el('p', null, a.p));
  f.appendChild(el('p', 'et', 'Contexto'));
  f.appendChild(el('p', null, a.c));
  f.appendChild(el('p', 'et', 'Pregunta'));
  f.appendChild(el('p', 'preg', a.q));
}
actBtn($('archx'), closeArch);
actBtn($('b-arch'), () => { $('arch').hidden ? openArch() : closeArch(); });
actBtn($('tab-p'), () => { archTab = 'privado'; renderArchList(); showFicha(D.ARCHIVO.find(a => a.g === 'privado')); });
actBtn($('tab-o'), () => { archTab = 'otros'; renderArchList(); showFicha(D.ARCHIVO.find(a => a.g === 'otros')); });
$('arch-l').addEventListener('keydown', e => {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault(); e.stopPropagation();
  const bs = [...$('arch-l').querySelectorAll('button')], i = bs.indexOf(document.activeElement);
  const nx = bs[clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, bs.length - 1)]; if (nx) { nx.focus(); nx.click(); }
});

/* ===================== 8. Mesa de trabajo (Zettel) ===================== */
const MESA_KEY = 'fliegenglas:mesa:v1';
const PIEZAS = [...D.ZETTEL.map(z => ({ ...z, tipo: 'frag' })), ...D.CONCEPTOS.map(c => ({ ...c, tipo: 'conc' }))];
const BYID = Object.fromEntries(PIEZAS.map(p => [p.id, p]));
const mesa = { open: false, pos: {}, links: [] };
(() => { const s = store.get(MESA_KEY); if (s && typeof s === 'object') {
  mesa.open = !!s.open; mesa.pos = s.pos && typeof s.pos === 'object' ? s.pos : {};
  mesa.links = Array.isArray(s.links) ? s.links.filter(l => BYID[l.a] && BYID[l.b] && D.RELACIONES.includes(l.t)) : []; } })();
const zEl = {};                                   // id -> elemento
let hilando = false, selZ = null, built = false, saveT = 0, linkEls = [];

/* Disposición inicial estable: una cuadrícula desordenada a la derecha de la botella,
   para que ninguna pieza quede enterrada bajo otra */
function defaultPos(i) {
  const r = seeded(1000 + i * 7919), x0 = W >= 900 ? B.cx + B.w * .56 + 10 : 6;
  const cw = W >= 1024 ? 212 : W >= 600 ? 172 : 140;
  const cols = Math.max(1, Math.floor((W - x0 - 10) / cw)), rows = Math.ceil(PIEZAS.length / cols);
  const y0 = 44, ch = (H * .86 - y0) / rows;
  const col = i % cols, row = i / cols | 0;
  return { fx: (x0 + col * cw + r() * 14) / W, fy: (y0 + row * ch + r() * 10) / H, r: (r() - .5) * 8, cut: false };
}
function buildMesa() {
  if (built) return; built = true;
  PIEZAS.forEach((p, i) => {
    const z = el('div', 'zettel gone' + (p.tipo === 'conc' ? ' concepto' : '')); z.dataset.id = p.id; z.tabIndex = 0;
    z.setAttribute('role', 'group'); z.setAttribute('aria-roledescription', p.tipo === 'conc' ? 'concepto' : 'papelito');
    z.appendChild(el('b', null, p.n));
    if (p.tipo === 'frag') { z.appendChild(document.createTextNode(p.t)); z.appendChild(el('span', 'k', TAG[p.k])); }
    else z.appendChild(el('span', 'k', 'hilos: 0'));
    if (p.a) { const ir = el('button', 'ir', '↗'); ir.setAttribute('aria-label', 'Abrir § ' + p.a + ' en el archivo'); ir.addEventListener('pointerdown', e => e.stopPropagation());
      ir.addEventListener('click', e => { e.stopPropagation(); openArch(p.a); }); z.appendChild(ir); }
    z.setAttribute('aria-label', p.tipo === 'conc' ? 'Concepto: ' + p.n : p.n + ': ' + p.t);
    document.body.appendChild(z); zEl[p.id] = z; dragZ(z, i);
  });
}
function posOf(id, i) { if (!mesa.pos[id]) mesa.pos[id] = defaultPos(i); return mesa.pos[id]; }
function place(z, p) { z.style.left = (p.fx * W) + 'px'; z.style.top = (p.fy * H) + 'px'; z.style.transform = `rotate(${p.r}deg)`; z.classList.toggle('cut', !!p.cut); }
function placeAll() { PIEZAS.forEach((p, i) => { const z = zEl[p.id]; if (z) place(z, posOf(p.id, i)); }); drawLinks(); }

function openMesa() {
  hideReveal(); buildMesa(); const first = !mesa.open;
  PIEZAS.forEach((p, i) => {
    const z = zEl[p.id], pos = posOf(p.id, i); place(z, pos);
    if (first && !reduce) { z.style.transform = `translateY(-${H}px) rotate(${pos.r}deg)`; setTimeout(() => { z.classList.remove('gone'); z.style.transform = `rotate(${pos.r}deg)`; }, 40 + i * 45); }
    else z.classList.remove('gone');
  });
  mesa.open = true; $('mesa').hidden = false; $('ztb').setAttribute('aria-pressed', 'true'); barLabel('ztb', '✂', 'Recoger');
  P.zettel = true; P.rel = mesa.links.length; drawLinks(); updateCounts(); save(); evalPhase();
  setStatus(mesa.links.length ? 'Tu mesa, como la dejaste.' : 'Una mesa de papelitos. Muévelos; con 🧵 Hilo puedes unirlos.');
  SFX.lid();
}
function closeMesa() {
  setHilo(false);
  PIEZAS.forEach(p => { const z = zEl[p.id]; if (z) z.classList.add('gone'); });
  mesa.open = false; $('mesa').hidden = true; $('ztb').setAttribute('aria-pressed', 'false'); barLabel('ztb', '✂', 'Zettel');
  drawLinks(); save(); SFX.blip();
}
actBtn($('ztb'), () => { mesa.open ? closeMesa() : openMesa(); });
actBtn($('m-rec'), closeMesa);

/* Arrastrar con puntero; doble toque o doble clic recorta; clic en modo hilo selecciona */
function dragZ(z, i) {
  let d = null, moved = 0, lastTap = 0;
  const id = z.dataset.id;
  const end = () => { if (!d) return; const wasMoved = moved > 6; d = null; z.classList.remove('drag');
    if (wasMoved) { save(); zRead(); return; }
    const now = performance.now();
    if (hilando) { pickZ(z); return; }
    if (now - lastTap < 320) { toggleCut(z); lastTap = 0; } else lastTap = now; };
  z.addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    e.stopPropagation(); d = { x: e.clientX - z.offsetLeft, y: e.clientY - z.offsetTop }; moved = 0;
    try { z.setPointerCapture(e.pointerId); } catch (er) { /* sin captura */ }
    z.classList.add('drag'); z.style.zIndex = 38 + (++zTopN); SFX.blip();
  });
  z.addEventListener('pointermove', e => {
    if (!d) return; ptr.x = e.clientX; ptr.y = e.clientY;
    const nx = clamp(e.clientX - d.x, -40, W - 40), ny = clamp(e.clientY - d.y, 26, H - 40);
    moved += Math.abs(nx - z.offsetLeft) + Math.abs(ny - z.offsetTop);
    z.style.left = nx + 'px'; z.style.top = ny + 'px';
    const p = posOf(id, i); p.fx = nx / W; p.fy = ny / H; scheduleLinks();
  });
  z.addEventListener('pointerup', end);
  z.addEventListener('pointercancel', () => { d = null; z.classList.remove('drag'); });
  z.addEventListener('lostpointercapture', () => { if (d) end(); });
  z.addEventListener('keydown', e => {
    const k = e.key, st = e.shiftKey ? 48 : 12, p = posOf(id, i);
    if (k.startsWith('Arrow')) { e.preventDefault(); e.stopPropagation();
      if (k === 'ArrowLeft') p.fx -= st / W; if (k === 'ArrowRight') p.fx += st / W; if (k === 'ArrowUp') p.fy -= st / H; if (k === 'ArrowDown') p.fy += st / H;
      p.fx = clamp(p.fx, -.02, .97); p.fy = clamp(p.fy, .03, .95); place(z, p); scheduleLinks(); save(); }
    else if ((k === 'Enter' || k === ' ') && hilando) { e.preventDefault(); e.stopPropagation(); pickZ(z); }
    else if (k === 'x' || k === 'X') { e.preventDefault(); toggleCut(z); }
  });
}
let zTopN = 0;
function toggleCut(z) {
  const p = mesa.pos[z.dataset.id]; if (!p) return; p.cut = !p.cut; z.classList.toggle('cut', p.cut); SFX.rattle(); save();
  setStatus(p.cut ? 'Recortado. Wittgenstein recortaba sus papelitos y los volvía a ordenar.' : 'Sin recortar.');
}
/* Orden de lectura de los fragmentos: el álbum de quien visita */
function zRead() {
  const vis = D.ZETTEL.map(z => zEl[z.id]).filter(z => z && !z.classList.contains('gone'));
  const order = vis.map(z => ({ z, r: z.getBoundingClientRect() })).sort((a, b) => (Math.round(a.r.top / 120) - Math.round(b.r.top / 120)) || (a.r.left - b.r.left)).map(o => o.z.dataset.id);
  setStatus('Tu álbum: ' + order.map(id => BYID[id].n.replace('§ ', '')).join(' · '));
  if (order.length === D.ZETTEL.length && order.every((id, k) => id === D.ZETTEL[k].id) && !zRead.done) { zRead.done = 1;
    win95({ title: 'Fliegenglas.exe', msg: 'Orden restaurado: es el de la edición publicada.', q: 'Wittgenstein nunca estuvo seguro de ningún orden.', buttons: [{ label: 'Aceptar' }] }); }
}

/* Hilos entre piezas */
function setHilo(on) {
  hilando = on; document.body.classList.toggle('hilando', on);
  $('m-hilo').setAttribute('aria-pressed', on ? 'true' : 'false');
  if (selZ) { selZ.classList.remove('sel'); selZ = null; }
  setStatus(on ? 'Modo hilo: elige un papelito y luego otro.' : 'Modo hilo apagado.');
}
actBtn($('m-hilo'), () => setHilo(!hilando));
function pickZ(z) {
  if (!selZ) { selZ = z; z.classList.add('sel'); setStatus('Ahora elige el segundo papelito.'); SFX.blip(); return; }
  if (selZ === z) { z.classList.remove('sel'); selZ = null; setStatus('Selección cancelada.'); return; }
  relMenu(selZ.dataset.id, z.dataset.id, null);
}
function relMenu(a, b, existing) {
  const m = $('relmenu'), l = $('rel-l'); l.textContent = '';
  $('rel-t').textContent = existing ? 'Hilo: ' + BYID[a].n + ' — ' + BYID[b].n : '¿Qué relación?';
  D.RELACIONES.forEach(t => { const bt = el('button', 'b95', BYID[a].n + ' ' + t + ' ' + BYID[b].n); if (existing && existing.t === t) bt.setAttribute('aria-pressed', 'true');
    bt.addEventListener('click', e => { e.stopPropagation(); addLink(a, b, t); closeRel(); }); l.appendChild(bt); });
  if (existing) { const q = el('button', 'b95', 'Quitar este hilo'); q.addEventListener('click', e => { e.stopPropagation(); removeLink(existing); closeRel(); }); l.appendChild(q); }
  const zb = zEl[b].getBoundingClientRect();
  m.style.left = clamp(zb.left, 8, W - 220) + 'px'; m.style.top = clamp(zb.bottom + 6, 30, H - 260) + 'px';
  m.hidden = false; const f = l.querySelector('button'); if (f) f.focus();
}
function closeRel() { $('relmenu').hidden = true; if (selZ) { selZ.classList.remove('sel'); selZ = null; } }
actBtn($('relx'), closeRel);
function addLink(a, b, t) {
  const ex = mesa.links.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  if (ex) ex.t = t; else mesa.links.push({ a, b, t });
  P.rel = mesa.links.length; drawLinks(); updateCounts(); save(); SFX.lid();
  setStatus('Hilo: ' + BYID[a].n + ' ' + t + ' ' + BYID[b].n + '.');
  hudLines = HUDTXT(); evalPhase();
}
function removeLink(lk) { mesa.links = mesa.links.filter(l => l !== lk); P.rel = mesa.links.length; drawLinks(); updateCounts(); save(); SFX.blip(); setStatus('Hilo quitado.'); }
function updateCounts() {
  D.CONCEPTOS.forEach(c => { const z = zEl[c.id]; if (!z) return; const n = mesa.links.filter(l => l.a === c.id || l.b === c.id).length;
    z.querySelector('.k').textContent = 'hilos: ' + n; z.setAttribute('aria-label', 'Concepto: ' + c.n + ', ' + n + (n === 1 ? ' hilo' : ' hilos')); });
}
let linkRaf = 0;
function scheduleLinks() { if (!linkRaf) linkRaf = requestAnimationFrame(() => { linkRaf = 0; drawLinks(); }); }
function centerOf(id) { const z = zEl[id]; if (!z) return null; const r = z.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
function drawLinks() {
  const svg = $('hilos'); svg.textContent = ''; linkEls.forEach(e => e.remove()); linkEls = [];
  if (!mesa.open) return;
  const NS = 'http://www.w3.org/2000/svg';
  mesa.links.forEach(lk => {
    const a = centerOf(lk.a), b = centerOf(lk.b); if (!a || !b) return;
    const ln = document.createElementNS(NS, 'line'); ln.setAttribute('x1', a[0]); ln.setAttribute('y1', a[1]); ln.setAttribute('x2', b[0]); ln.setAttribute('y2', b[1]); svg.appendChild(ln);
    const lab = el('button', 'etq', lk.t); lab.style.left = ((a[0] + b[0]) / 2) + 'px'; lab.style.top = ((a[1] + b[1]) / 2) + 'px';
    lab.setAttribute('aria-label', 'Hilo: ' + BYID[lk.a].n + ' ' + lk.t + ' ' + BYID[lk.b].n + '. Pulsa para cambiarlo o quitarlo.');
    lab.addEventListener('pointerdown', e => e.stopPropagation());
    lab.addEventListener('click', e => { e.stopPropagation(); relMenu(lk.a, lk.b, lk); });
    lab.addEventListener('keydown', e => { if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeLink(lk); } });
    document.body.appendChild(lab); linkEls.push(lab);
  });
}
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    const ok = store.set(MESA_KEY, { open: mesa.open, pos: mesa.pos, links: mesa.links });
    $('m-st').textContent = ok ? 'Guardado en este navegador · ' + hhmm() : 'No se pudo guardar (el navegador bloquea el almacenamiento).';
  }, 250);
}
actBtn($('m-reset'), () => {
  win95({ title: 'mesa.exe', msg: '¿Restablecer la mesa?', q: 'Los papelitos vuelven a su lugar inicial y se quitan todos los hilos.', icon: '?',
    buttons: [{ label: 'Restablecer', fn: () => { mesa.pos = {}; mesa.links = []; P.rel = 0; zRead.done = 0; setHilo(false); placeAll(); updateCounts(); save(); setStatus('Mesa restablecida.'); } }, { label: 'Cancelar' }], focus: true });
});

/* ===================== 9. Sonido ===================== */
let AC = null, on = false;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } }
  if (AC.state === 'suspended') AC.resume();
}
function tone(fr, st, du, ty = 'sine', vo = .15, fe) { if (!on || !AC || document.hidden) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + st;
  o.type = ty; o.frequency.setValueAtTime(fr, t); if (fe) o.frequency.exponentialRampToValueAtTime(fe, t + du);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vo, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + du);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + du + .05); }
function noise(du, vo, hp = 2000) { if (!on || !AC) return; const n = AC.sampleRate * du | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vo; s.buffer = b; s.connect(f).connect(g).connect(AC.destination); s.start(); }
let lastTic = 0;
const SFX = {
  tic(v) { const n = performance.now(); if (n - lastTic < 60) return; lastTic = n; tone(2600 + Math.random() * 900, 0, .05, 'sine', Math.min(.18, .03 + v * .015)); },
  shatter() { noise(.7, .35, 1800); for (let i = 0; i < 14; i++) tone(2000 + Math.random() * 3000, Math.random() * .6, .08, 'sine', .08); },
  rattle() { [0, .07, .15, .21].forEach(t => tone(85 + Math.random() * 30, t, .05, 'square', .07)); },
  lid() { tone(260, 0, .25, 'triangle', .1, 520); },
  blip() { tone(700 + Math.random() * 900, 0, .03, 'square', .025); },
  toast() { tone(1318.5, 0, .32, 'sine', .14); tone(1760, .1, .5, 'sine', .11); },
  win() { [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, i * .07, .7, 'triangle', .07)); },
  msg() { tone(520, 0, .11, 'sine', .2, 1050); },
  sent() { tone(380, 0, .16, 'sine', .13, 1500); },
  preg() { tone(660, 0, .18, 'triangle', .1); tone(990, .12, .3, 'triangle', .08); },
  final() { [392, 523.3, 659.3].forEach((f, i) => tone(f, i * .5, 1.6, 'sine', .07)); },
};
function toggleSnd() { audio(); on = !on; barLabel('snd', on ? '🔊' : '🔇', 'Sonido'); $('snd').setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) SFX.toast(); }
actBtn($('snd'), toggleSnd);
actBtn($('b-ayuda'), () => { const a = $('ayuda'); a.hidden = !a.hidden; if (!a.hidden) $('ayx').focus(); });
actBtn($('ayx'), () => { $('ayuda').hidden = true; });

/* ===================== 10. Teclado, eventos, bucle, arranque ===================== */
function closeTop() {
  if (!$('relmenu').hidden) { closeRel(); return true; }
  if (selZ) { selZ.classList.remove('sel'); selZ = null; return true; }
  if (!$('final').hidden) { $('final').hidden = true; return true; }
  if (!$('ayuda').hidden) { $('ayuda').hidden = true; return true; }
  if (!$('arch').hidden) { closeArch(); $('b-arch').focus(); return true; }
  if (!$('mine').hidden) { closeMine(); return true; }
  const pops = document.querySelectorAll('.win.pop'); if (pops.length) { pops[pops.length - 1]._close(); return true; }
  if (hilando) { setHilo(false); return true; }
  if (!$('chat').hidden) { closeChat(); $('b-chat').focus(); return true; }
  return false;
}
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (closeTop()) e.preventDefault(); return; }
  const t = e.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || (t.getAttribute && t.getAttribute('role') === 'button') || (t.classList && t.classList.contains('zettel'))) return;
  const k = e.key;
  if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') {
    e.preventDefault();
    if (ptr.x == null) { ptr.x = fly.x; ptr.y = fly.y; }
    const s = e.shiftKey ? 60 : 24;
    if (k === 'ArrowLeft') ptr.x -= s; if (k === 'ArrowRight') ptr.x += s; if (k === 'ArrowUp') ptr.y -= s; if (k === 'ArrowDown') ptr.y += s;
    ptr.x = clamp(ptr.x, 4, W - 4); ptr.y = clamp(ptr.y, 4, H - 4);
  }
});
addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
addEventListener('pointerdown', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
let rsT = 0; addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(layout, 80); });

/* Bucle de animación: se detiene con la pestaña oculta */
let raf = 0;
function frame(t) {
  raf = 0;
  try { if (CANVAS) draw(t); stepCurs(); } catch (err) { if (!frame.warned) { frame.warned = 1; console.warn('FLIEGENGLAS: error de dibujo', err); } }
  raf = requestAnimationFrame(frame);
}
function start() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { stop(); if (AC && AC.state === 'running') AC.suspend(); }
  else { start(); if (AC && on) AC.resume(); }
});
/* Acceso de solo lectura para las pruebas automáticas (pruebas/prueba_humo.py) */
window.FG_DEBUG = { P, mesa, CAJA, get running() { return !!raf; }, get B() { return B; }, get fly() { return fly; }, get intact() { return intact; } };

/* Temporizadores (no corren con la pestaña oculta) */
every(1000, () => { $('clk').textContent = hhmm(); });
every(16000, () => { if (!reduce && Math.random() < .45 && !(document.activeElement && document.activeElement.tagName === 'INPUT')) popup(); });
setTimeout(() => toast(D.TOASTS.russell), 6000);
setTimeout(() => every(13000, () => { if (!P.final) toast(); }), 18000);
let tt = 0; every(900, () => { if (reduce) { document.title = 'FLIEGENGLAS.exe'; return; } tt++; document.title = tt % 2 ? 'FLIEGENGLAS.exe' : 'F̷L̵I̸E̴G̷E̶N̵G̸L̷A̴S̵'; });

/* Arranque */
imgD.onload = imgG.onload = () => layout();
imgD.src = 'dither.png'; imgG.src = 'gris.jpg';
layout(); putInside(); curs.forEach(pickCur);
$('clk').textContent = hhmm();
if (mesa.open) openMesa();
start();
addEventListener('load', layout);
})();
