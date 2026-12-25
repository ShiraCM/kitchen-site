/* Kitchens step by step (kitchens.html).
   One viewer for every kitchen in kitchens-data.js. Five stages, like the Neve Amim kitchen:
   1 a typical standard kitchen for the room (drawn), 2 our design (the standard one is rubbed out and ours is drawn
   line by line), 3 the 3D model (the plan lies on the floor, the cabinets rise, the view comes down to eye level),
   4 the materials (a board cut from the finished photo), 5 the finished kitchen (the photo opens in a circle).
   A kitchen with a `render` gets a sixth stage before the photo: the photorealistic rendering fades in.
   Plan units are centimetres: x runs east, y runs south, z is height. */
import * as THREE from './vendor/three.module.min.js';
import { KITCHENS } from './kitchens-data.js?v=0157df17';

const S = 0.01;                 // cm -> metres
const WALL_T = 12;              // wall thickness drawn outside the room, cm
const INK = '#2e2b27', NEW_INK = '#4E5A33';
const STOPS = [0, 4.6, 9.4, 10.0, 11.3];
const NAMES = ['The original kitchen', 'Our design', '3D model', 'Materials', 'The finished kitchen'];
const SHORT = ['Original', 'Our design', '3D model', 'Materials', 'Photo'];
// a kitchen with a photorealistic rendering gets one more stage before the photo
const R_STOPS = [0, 4.6, 9.4, 10.0, 10.6, 11.9];
const R_NAMES = ['The original kitchen', 'Our design', '3D model', 'Materials', 'The rendering', 'The finished kitchen'];
const R_SHORT = ['Original', 'Our design', '3D model', 'Materials', 'Rendering', 'Photo'];
const STORY_T = -1.4;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const ft = cm => { const inch = Math.round(cm / 2.54); return `${Math.floor(inch / 12)}′ ${inch % 12}″`; };

/* ---------- 2D plan ---------- */

// Each item becomes strokes: [{pts:[[x,y]...], dash?, fill?, text?}]
function rectPts(x, y, w, d) { return [[x, y], [x + w, y], [x + w, y + d], [x, y + d], [x, y]]; }
function circlePts(cx, cy, r, n = 28) { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
function rrectPts(x, y, w, d, r) {
  const p = [], seg = 5;
  const corner = (cx, cy, a0) => { for (let i = 0; i <= seg; i++) { const a = a0 + i / seg * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + d - r, 0); corner(x + r, y + d - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  p.push(p[0]); return p;
}
function burnersOf(it) {
  if (it.rows) return [.29, .71].flatMap(u => it.rows.map(v => [u, v])); // rows: spread apart, to leave room for a label
  if (it.burners === 2) return it.w >= it.d ? [[.27, .5], [.73, .5]] : [[.5, .27], [.5, .73]];
  return [[.28, .28], [.72, .28], [.28, .72], [.72, .72]];
}
// an outdoor space on the "original" plan: hatched, with its name in a clear band across the middle
function terraceStrokes({ x, y, w, d, label }) {
  const s = [], band = 17, mid = y + d / 2;
  for (const [y0, y1] of [[y, mid - band], [mid + band, y + d]]) for (let c = 14; c < w + (y1 - y0); c += 14) {
    const a = Math.max(0, c - (y1 - y0)), b = Math.min(w, c);
    s.push({ pts: [[x + a, y0 + c - a], [x + b, y0 + c - b]], thin: true });
  }
  s.push({ text: label || 'TERRACE', at: [x + w / 2, mid], size: 9 }); return s;
}
function strokesFor(it) {
  const { x, y, w, d } = it, s = [];
  const label = (t, size = 9) => s.push({ text: t, at: [x + w / 2, y + d / 2], size });
  switch (it.t) {
    case 'base': case 'counter': s.push({ pts: it.pts || rectPts(x, y, w, d) }); break;
    case 'terrace': s.push(...terraceStrokes(it)); break;
    case 'label': s.push({ text: it.text, at: [x, y], size: it.size || 7, maxW: it.maxW }); break;
    case 'tub': s.push({ pts: rectPts(x, y, w, d) }, { pts: rrectPts(x + 6, y + 6, w - 12, d - 12, 20) }, { pts: circlePts(x + w / 2, y + 20, 3, 12) }); break;
    case 'toilet': s.push({ pts: rectPts(x, y, w, 18) }, { pts: rrectPts(x + 2, y + 18, w - 4, d - 18, 15) }); break; // tank against the wall behind it (north)
    // a door: hinge [x, y], `to` = the open leaf's direction, `from` = the closed leaf's direction
    case 'door': { const { to, from } = it, at = a => [x + w * (to[0] * Math.cos(a) + from[0] * Math.sin(a)), y + w * (to[1] * Math.cos(a) + from[1] * Math.sin(a))]; s.push({ pts: [[x, y], at(0)] }, { pts: Array.from({ length: 13 }, (_, n) => at(n * Math.PI / 24)), thin: true }); break; }
    case 'dashes': s.push({ pts: it.pts, dash: true }); break;
    case 'freezer': s.push({ pts: rectPts(x, y, w, d) }); label('FREEZER', 7); break;
    case 'upper': case 'hood': s.push({ pts: rectPts(x, y, w, d), dash: true }); break;
    case 'tall': s.push({ pts: rectPts(x, y, w, d) }, { pts: [[x, y], [x + w, y + d]] }, { pts: [[x + w, y], [x, y + d]] }); if (it.label) label(it.label, 7); break;
    case 'ovens': s.push({ pts: rectPts(x, y, w, d) }, { pts: [[x, y], [x + w, y + d]] }, { pts: [[x + w, y], [x, y + d]] }); label(it.label || 'OVENS'); break;
    case 'fridge': s.push({ pts: rectPts(x, y, w, d) }, { pts: [[x, y], [x + w, y + d]] }, { pts: [[x + w, y], [x, y + d]] }); label('FRIDGE'); break;
    case 'range': s.push({ pts: rectPts(x, y, w, d) }); for (const [a, b] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) s.push({ pts: circlePts(x + w * a, y + d * b, Math.min(w, d) * .13) }); break;
    case 'dw': s.push({ pts: rectPts(x + 2, y + 2, w - 4, d - 4), dash: true }); label('DW', 8); break;
    case 'oven': s.push({ pts: rectPts(x + 2, y + 2, w - 4, d - 4), dash: true }); label('OVEN', 8); break;
    case 'sink': s.push({ pts: rrectPts(x, y, w, d, it.r || 6) }, { pts: circlePts(x + w / 2, y + d / 2, 2.5, 12) }); break;
    case 'sinkround': s.push({ pts: circlePts(x + w / 2, y + d / 2, w / 2) }, { pts: circlePts(x + w / 2, y + d / 2, 2.5, 12) }); break;
    case 'cook': s.push({ pts: rectPts(x, y, w, d) }); for (const [a, b] of burnersOf(it)) s.push({ pts: circlePts(x + w * a, y + d * b, Math.min(w, d) * (it.burners === 2 ? .26 : .14)) }); break;
    case 'waterfall': s.push({ pts: rectPts(x, y, w, d) }, { pts: [[x + 6, y + d * .3], [x + w * .4, y + 6], [x + w - 6, y + d * .55]] }, { pts: [[x + 8, y + d - 8], [x + w * .6, y + d * .5]] }); break;
    case 'pillar': case 'block': s.push({ pts: rectPts(x, y, w, d), fill: true }); break;
    case 'stool': s.push({ pts: circlePts(x + w / 2, y + d / 2, w / 2, 18) }); break;
    case 'chair': s.push({ pts: rrectPts(x, y, w, d, 5) }); break;
    case 'table': s.push({ pts: it.r ? rrectPts(x, y, w, d, it.r) : rectPts(x, y, w, d) }); if (it.label) label(it.label, 7); break;
    case 'pendant': s.push({ pts: circlePts(x, y, 12, 18), dash: true }); break;
    default: s.push({ pts: rectPts(x, y, w, d) });
  }
  return s;
}
// "Our design" is drawn like the Neve Amim cabinet maker's plan (img/kitchen-plan-clean.svg): thin ink lines,
// warm fills for cabinets, white appliances, small gray labels, a faint floor grid, sizes in cm.
const CAB = '#f3efe7', TALL = '#e2dacb', APPL = '#ffffff', STONE = '#ddd5c6', LABEL = '#6b6660';
function designStrokes(it) {
  const { x, y, w, d } = it, s = [];
  const label = (t, size = 7, at) => { const rot = d > w * 1.4; s.push({ text: t, at: at || [x + w / 2, y + d / 2], size, rot, maxW: (rot ? d : w) - 6 }); };
  const X = () => s.push({ pts: [[x, y], [x + w, y + d]], thin: true }, { pts: [[x + w, y], [x, y + d]], thin: true });
  switch (it.t) {
    case 'base': case 'counter': case 'table': s.push({ pts: it.pts || rectPts(x, y, w, d), fillC: it.stone ? STONE : CAB }); if (it.label) label(it.label); break;
    case 'upper': case 'hood': s.push({ pts: rectPts(x, y, w, d), dash: true, thin: true }); break;
    case 'under': s.push({ pts: rectPts(x, y, w, d), dash: true, thin: true }); break; // a cabinet under an overhang, drawn only
    case 'tall': s.push({ pts: rectPts(x, y, w, d), fillC: TALL }); if (it.label) label(it.label); break;
    // ovens and fridges stand among the full-height cabinets, so they are drawn as part of them (owner, Dec 24)
    case 'ovens': s.push({ pts: rectPts(x, y, w, d), fillC: TALL }); label(it.label || 'OVENS'); break;
    case 'fridge': s.push({ pts: rectPts(x, y, w, d), fillC: TALL }); label('FRIDGE', 7, it.at); break;
    case 'range': s.push({ pts: rectPts(x, y, w, d), fillC: APPL }); for (const [a, b] of [[.3, .22], [.7, .22], [.3, .78], [.7, .78], ...(it.d > 80 ? [[.5, .5]] : [])]) s.push({ pts: circlePts(x + w * a, y + d * b, Math.min(w, d) * .13), thin: true }); break;
    case 'dw': s.push({ pts: rectPts(x + 2, y + 2, w - 4, d - 4), dash: true, thin: true }); label('DW', 7, it.at); break;
    case 'oven': s.push({ pts: rectPts(x + 2, y + 2, w - 4, d - 4), dash: true, thin: true }); label('OVEN'); break;
    case 'cart': s.push({ pts: rectPts(x, y, w, d), dash: true, thin: true }); label('CART'); break;
    case 'sink': s.push({ pts: rrectPts(x, y, w, d, it.r || 6), fillC: APPL }, { pts: circlePts(x + w / 2, y + d / 2, 2.5, 12), thin: true }); break;
    case 'sinkround': s.push({ pts: circlePts(x + w / 2, y + d / 2, w / 2), fillC: APPL }, { pts: circlePts(x + w / 2, y + d / 2, 2.5, 12), thin: true }); break;
    case 'cook': s.push({ pts: rrectPts(x, y, w, d, 3), fillC: APPL }); for (const [a, b] of burnersOf(it)) s.push({ pts: circlePts(x + w * a, y + d * b, Math.min(w, d) * (it.burners === 2 ? .26 : .14)), thin: true }); break;
    case 'waterfall': s.push({ pts: rectPts(x, y, w, d), fillC: STONE }); label(it.label || 'GRANITE BAR'); break;
    case 'pillar': case 'block': s.push(it.chip ? { pts: rectPts(x, y, w, d), fillC: '#bdb9b1' } : { pts: rectPts(x, y, w, d), fill: true }); break;
    case 'stool': s.push({ pts: it.lowBack ? circlePts(x + w / 2, y + d / 2, w / 2, 28) : rrectPts(x, y, w, d, Math.min(w, d) * .3), fillC: APPL }); break;
    case 'chair': s.push({ pts: rrectPts(x, y, w, d, 5), fillC: APPL }); break;
    case 'pendant': s.push({ pts: circlePts(x, y, 12, 18), dash: true, thin: true }); break;
    case 'seam': s.push({ pts: it.pts, dash: it.dash, thin: it.dash }); break; // a line between two cabinets under one counter, plan only
    case 'label': s.push({ text: it.text, at: [x, y], size: it.big || 7, maxW: it.maxW, bg: it.bg && CAB }); break; // plan only
    case 'toilet': case 'door': s.push(...strokesFor(it).map(q => it.t === 'toilet' ? { ...q, fillC: APPL } : q)); break; // a room beside the kitchen, plan only
    default: s.push({ pts: rectPts(x, y, w, d) });
  }
  return s;
}
const lenOf = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
function planOf(items, design) {
  const order = ['terrace', 'block', 'base', 'counter', 'seam', 'under', 'tall', 'ovens', 'fridge', 'freezer', 'range', 'pillar', 'waterfall', 'sink', 'sinkround', 'cook', 'dw', 'oven', 'cart', 'upper', 'hood', 'table', 'chair', 'stool', 'pendant', 'label'];
  const at = it => it.tuck ? order.indexOf('counter') - .5 : order.indexOf(it.t); // tuck: chairs pushed in under the counter
  const list = items.filter(it => it.plan !== false).slice().sort((a, b) => at(a) - at(b));
  const strokes = list.flatMap(design ? designStrokes : strokesFor).map(s => ({ ...s, len: s.pts ? Math.max(1, lenOf(s.pts)) : 12 }));
  let acc = 0; for (const s of strokes) { s.start = acc; acc += s.len; } return { strokes, total: acc };
}

class Plan {
  constructor(k) {
    this.k = k;
    this.before = planOf(k.before);
    this.after = planOf(k.after, true);
    const W = k.room.w, D = k.room.d;
    // eraser: quick back-and-forth strokes across the room
    this.erasePath = []; const rows = 7;
    for (let r = 0; r <= rows; r++) { const yy = -10 + ((k.beforeD || D) + 20) * r / rows; const L = Math.min(-10, ...k.before.map(i => i.x)), a = r % 2 ? W + 10 : L, b = r % 2 ? L : W + 10; this.erasePath.push([a, yy + (r % 2 ? 8 : -8)], [b, yy]); }
    this.eraseLen = lenOf(this.erasePath);
  }
  // ctx is already transformed to plan cm; px = size of one css px in cm
  walls(ctx, px, before) {
    const { w: W, d: D } = this.k.room;
    ctx.fillStyle = INK;
    // wallsBefore: the walls as they were, when the renovation moved or opened one
    for (const wl of (before && this.k.wallsBefore) || this.k.walls) {
      if (wl.plan === false) continue; // 3D only
      const r = wallRect(wl, W, D);
      // a wall opened above the counter (gap: [from height, to height]): outline only
      if (wl.gap) { ctx.save(); ctx.fillStyle = CAB; ctx.fillRect(r.x, r.y, r.w, r.d); ctx.strokeStyle = INK; ctx.lineWidth = px * .9; ctx.strokeRect(r.x, r.y, r.w, r.d); ctx.restore(); continue; }
      // cut window gaps
      const side = wl.side || wl, wins = (this.k.windows || []).filter(n => n.wall === side);
      if (wl.win) { // a window in a free piece of wall (plan only)
        const [a, b] = wl.win; ctx.fillRect(r.x, r.y, a - r.x, r.d); ctx.fillRect(b, r.y, r.x + r.w - b, r.d);
        ctx.strokeStyle = INK; ctx.lineWidth = px * .9; ctx.beginPath(); ctx.rect(a, r.y, b - a, r.d); ctx.moveTo(a, r.y + r.d / 2); ctx.lineTo(b, r.y + r.d / 2); ctx.stroke(); continue;
      }
      if (!wins.length) { ctx.fillRect(r.x, r.y, r.w, r.d); continue; }
      const horiz = side === 'n' || side === 's';
      let cuts = wins.map(n => [n.from, n.to, n.door, n.open]).sort((a, b) => a[0] - b[0]);
      let pos = horiz ? r.x : r.y; const end = horiz ? r.x + r.w : r.y + r.d;
      for (const [a, b] of cuts) { if (horiz) ctx.fillRect(pos, r.y, a - pos, r.d); else ctx.fillRect(r.x, pos, r.w, a - pos); pos = b; }
      if (horiz) ctx.fillRect(pos, r.y, end - pos, r.d); else ctx.fillRect(r.x, pos, r.w, end - pos);
      ctx.strokeStyle = INK; ctx.lineWidth = px * .9;
      for (const [a, b, door, open] of cuts) {
        ctx.beginPath();
        // an opening above the counter, without a window: outline only
        if (open) { ctx.save(); ctx.fillStyle = CAB; if (horiz) ctx.rect(a, r.y, b - a, r.d); else ctx.rect(r.x, a, r.w, b - a); ctx.fill(); ctx.stroke(); ctx.restore(); continue; }
        if (door) {
          // door leaf and swing, opening into the room
          const L = b - a;
          if (side === 's') { ctx.moveTo(b, r.y); ctx.lineTo(b, r.y - L); ctx.stroke(); ctx.beginPath(); ctx.setLineDash([3 * px, 3 * px]); ctx.arc(b, r.y, L, Math.PI, Math.PI * 1.5); }
          else if (side === 'n') { ctx.moveTo(a, r.y + r.d); ctx.lineTo(a, r.y + r.d + L); ctx.stroke(); ctx.beginPath(); ctx.setLineDash([3 * px, 3 * px]); ctx.arc(a, r.y + r.d, L, 0, Math.PI / 2); }
          else if (side === 'e') { ctx.moveTo(r.x, a); ctx.lineTo(r.x - L, a); ctx.stroke(); ctx.beginPath(); ctx.setLineDash([3 * px, 3 * px]); ctx.arc(r.x, a, L, Math.PI / 2, Math.PI); }
          else { ctx.moveTo(r.x + r.w, a); ctx.lineTo(r.x + r.w + L, a); ctx.stroke(); ctx.beginPath(); ctx.setLineDash([3 * px, 3 * px]); ctx.arc(r.x + r.w, a, L, 0, Math.PI / 2); }
          ctx.stroke(); ctx.setLineDash([]); continue;
        }
        if (horiz) { ctx.moveTo(a, r.y + r.d * .35); ctx.lineTo(b, r.y + r.d * .35); ctx.moveTo(a, r.y + r.d * .65); ctx.lineTo(b, r.y + r.d * .65); ctx.rect(a, r.y, b - a, r.d); }
        else { ctx.moveTo(r.x + r.w * .35, a); ctx.lineTo(r.x + r.w * .35, b); ctx.moveTo(r.x + r.w * .65, a); ctx.lineTo(r.x + r.w * .65, b); ctx.rect(r.x, a, r.w, b - a); }
        ctx.stroke();
      }
    }
  }
  dims(ctx, px, alpha = 1, side = 1) {
    const { w: W, d: D } = this.k.room;
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = LABEL; ctx.fillStyle = '#3a3632'; ctx.lineWidth = px * .8;
    const y0 = -WALL_T - 22, L = this.k.dimLeft, x0 = L ? -WALL_T - 22 : W + WALL_T + 22; // dimLeft: when another room stands on the right
    ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.moveTo(0, y0 - 5); ctx.lineTo(0, y0 + 5); ctx.moveTo(W, y0 - 5); ctx.lineTo(W, y0 + 5);
    ctx.stroke(); ctx.globalAlpha = alpha * side; ctx.beginPath(); // the side size waits for our design when something is drawn in its place before
    ctx.moveTo(x0, 0); ctx.lineTo(x0, D); ctx.moveTo(x0 - 5, 0); ctx.lineTo(x0 + 5, 0); ctx.moveTo(x0 - 5, D); ctx.lineTo(x0 + 5, D);
    // diagonal ticks at the ends, as on the cabinet maker's plan
    const tick = (tx, ty) => { ctx.moveTo(tx - 3.5 * px, ty + 3.5 * px); ctx.lineTo(tx + 3.5 * px, ty - 3.5 * px); };
    tick(x0, 0); tick(x0, D); ctx.stroke();
    ctx.globalAlpha = alpha; ctx.beginPath(); tick(0, y0); tick(W, y0); ctx.stroke();
    ctx.font = `400 ${11 * px}px "Hanken Grotesk", Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(String(W), W / 2, y0 - 4 * px);
    ctx.save(); ctx.globalAlpha = alpha * side; ctx.translate(x0 + (L ? -4 : 4) * px, D / 2); ctx.rotate(L ? -Math.PI / 2 : Math.PI / 2); ctx.textBaseline = 'bottom'; ctx.fillText(String(D), 0, -2 * px); ctx.restore();
    ctx.restore();
  }
  strokes(ctx, px, plan, upto, color, design) {
    const lw = design ? px * 1.05 : px * 1.25;
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const s of plan.strokes) {
      if (s.start >= upto) break;
      const f = clamp((upto - s.start) / s.len);
      if (s.text) {
        ctx.save(); ctx.globalAlpha = f; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (design) { ctx.fillStyle = LABEL; ctx.font = `500 ${s.size * px}px "Hanken Grotesk", Arial, sans-serif`; if ('letterSpacing' in ctx) ctx.letterSpacing = `${.9 * px}px`; }
        else ctx.font = `600 ${s.size * px}px "Hanken Grotesk", Arial, sans-serif`;
        ctx.translate(s.at[0], s.at[1]); if (s.rot) ctx.rotate(-Math.PI / 2);
        // shrink a label that would run past its cabinet (small screens)
        if (s.maxW) { const tw = ctx.measureText(s.text).width; if (tw > s.maxW) { const k = s.maxW / tw; ctx.scale(k, k); } }
        if (s.bg) { const c = ctx.fillStyle, tw = ctx.measureText(s.text).width; ctx.fillStyle = s.bg; ctx.fillRect(-tw / 2 - 2, -6, tw + 4, 12); ctx.fillStyle = c; }
        ctx.fillText(s.text, 0, 0); ctx.restore(); continue;
      }
      if (s.fillC) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = s.fillC; ctx.beginPath(); s.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.fill(); ctx.restore(); }
      ctx.lineWidth = s.thin ? lw * .8 : lw;
      if (s.fill && f >= 1) { ctx.save(); ctx.globalAlpha = .85; ctx.beginPath(); s.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.fill(); ctx.restore(); }
      ctx.setLineDash(s.dash ? [5 * px, 4 * px] : []);
      ctx.beginPath(); let left = f * s.len;
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (let i = 1; i < s.pts.length && left > 0; i++) {
        const [ax, ay] = s.pts[i - 1], [bx, by] = s.pts[i], L = Math.hypot(bx - ax, by - ay);
        if (L <= left) { ctx.lineTo(bx, by); left -= L; } else { ctx.lineTo(ax + (bx - ax) * left / L, ay + (by - ay) * left / L); left = 0; }
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // draw the whole plan state at erase e (0..1) and draw progress a (0..1)
  draw(ctx, px, e, a, opts = {}) {
    // standard kitchen, partly rubbed out
    if (e < 1) {
      const off = this._off || (this._off = document.createElement('canvas'));
      off.width = ctx.canvas.width; off.height = ctx.canvas.height;
      const o = off.getContext('2d'); o.setTransform(ctx.getTransform());
      this.strokes(o, px, this.before, Infinity, INK);
      if (e > 0) {
        o.globalCompositeOperation = 'destination-out'; o.fillStyle = '#000';
        let left = e * this.eraseLen; const R = 26;
        for (let i = 1; i < this.erasePath.length && left > 0; i++) {
          const [ax, ay] = this.erasePath[i - 1], [bx, by] = this.erasePath[i], L = Math.hypot(bx - ax, by - ay), n = Math.ceil(Math.min(L, left) / 6);
          for (let j = 0; j <= n; j++) { const t = Math.min(L, left) * j / n / L; o.beginPath(); o.arc(ax + (bx - ax) * t, ay + (by - ay) * t, R, 0, Math.PI * 2); o.fill(); }
          left -= L;
        }
        o.globalCompositeOperation = 'source-over';
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(off, 0, 0); ctx.restore();
    }
    if (a > 0) {
      // faint 80 cm floor tiles, as on the cabinet maker's plan
      const { w: W, d: D } = this.k.room;
      ctx.save(); ctx.globalAlpha = clamp(a * 3); ctx.strokeStyle = 'rgba(43,41,38,.09)'; ctx.lineWidth = px * .8; ctx.beginPath();
      for (let gx = 80; gx < W; gx += 80) { ctx.moveTo(gx, 0); ctx.lineTo(gx, D); }
      for (let gy = 80; gy < D; gy += 80) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
      ctx.stroke(); ctx.restore();
      this.strokes(ctx, px, this.after, a * this.after.total, opts.color || INK, true);
    }
    this.walls(ctx, px, e < .5);
    // columns: concrete that stays put, never rubbed out or redrawn between the original and our design
    ctx.fillStyle = INK; for (const [x, y, w, d] of this.k.columns || []) ctx.fillRect(x, y, w, d);
  }
}
function wallRect(wl, W, D) {
  const T = WALL_T, side = wl.side || wl;
  // a free piece of wall, e.g. round a corner of the next room: { rect: [x, y, w, d] }
  if (wl.rect) { const [x, y, w, d] = wl.rect; return { x, y, w, d }; }
  let r;
  if (side === 'n') r = { x: -T, y: -T, w: W + 2 * T, d: T };
  else if (side === 's') r = { x: -T, y: D, w: W + 2 * T, d: T };
  else if (side === 'w') r = { x: -T, y: -T, w: T, d: D + 2 * T };
  else r = { x: W, y: -T, w: T, d: D + 2 * T };
  // a wall can stop short: { side: 's', from: 100, to: 362 }
  if (wl.from != null || wl.to != null) {
    const horiz = side === 'n' || side === 's', a = wl.from ?? (horiz ? r.x : r.y), b = wl.to ?? (horiz ? r.x + r.w : r.y + r.d);
    if (horiz) { r.x = a; r.w = b - a; } else { r.y = a; r.d = b - a; }
  }
  return r;
}

/* ---------- textures ---------- */

function canvasTex(w, h, paint, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4; return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function stoneTex(kind, base, vein, vein2) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (kind === 'speckle') {
      for (let i = 0; i < 9000; i++) { g.fillStyle = [vein, vein2, '#ffffff22'][i % 3]; g.globalAlpha = .25 + rnd() * .5; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.4, 1 + rnd() * 2.4); }
      g.globalAlpha = 1; return;
    }
    if (kind === 'plain') { for (let i = 0; i < 2500; i++) { g.fillStyle = vein; g.globalAlpha = .05; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.globalAlpha = 1; return; }
    // veined stone: soft cloudy patches, then wandering veins
    for (let i = 0; i < 40; i++) { const gr = g.createRadialGradient(rnd() * w, rnd() * h, 0, rnd() * w, rnd() * h, 60 + rnd() * 140); gr.addColorStop(0, (i % 2 ? vein2 : vein) + '30'); gr.addColorStop(1, (i % 2 ? vein2 : vein) + '00'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    const lines = kind === 'quartzite' ? 14 : 10;
    for (let i = 0; i < lines; i++) {
      g.strokeStyle = i % 3 ? vein : vein2; g.globalAlpha = .18 + rnd() * .35; g.lineWidth = .6 + rnd() * (kind === 'quartzite' ? 1.8 : 1.1);
      let x = rnd() * w, y = 0, dx = (rnd() - .5) * 14; g.beginPath(); g.moveTo(x, y);
      while (y < h) { dx += (rnd() - .5) * 8; dx *= .85; x += dx; y += 10 + rnd() * 14; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}
function oakTex(base) {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.strokeStyle = i % 2 ? '#8f6b4433' : '#ffffff22'; g.lineWidth = 1 + rnd() * 2; g.beginPath(); let x = rnd() * w; g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) { x += (rnd() - .5) * 5; g.lineTo(x, y); } g.stroke(); }
  });
}
function travertineTex() {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#b89463'; g.fillRect(0, 0, w, h);
    const rowH = 64; const tones = ['#d3b27c', '#c9a46c', '#bf9963', '#d8bc8b', '#c29a5f', '#a88250'];
    for (let r = 0; r < h / rowH; r++) {
      let x = r % 2 ? -64 : 0;
      while (x < w) { const bw = 96 + Math.floor(rnd() * 3) * 32; g.fillStyle = tones[Math.floor(rnd() * tones.length)]; g.fillRect(x + 2, r * rowH + 2, bw - 4, rowH - 4);
        for (let k = 0; k < 40; k++) { g.fillStyle = '#7a5b3540'; g.fillRect(x + rnd() * bw, r * rowH + rnd() * rowH, 2 + rnd() * 8, 1 + rnd() * 2); }
        x += bw; }
    }
  });
}
function mosaicTex() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, w, h);
    const tones = ['#2b2c30', '#55575c', '#8a8c90', '#b7b9bc', '#e6e7e8', '#6f7176'];
    for (let y = 0; y < h; y += 13) { let x = -rnd() * 40; while (x < w) { const bw = 20 + rnd() * 70; g.fillStyle = tones[Math.floor(rnd() * tones.length)]; g.fillRect(x + 1.5, y + 1.5, bw - 3, 10); x += bw; } }
  }, [3, 1.2]);
}
function tileTex(band) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9c9c5'; g.lineWidth = 2;
    for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    if (band) { g.fillStyle = '#8d8d8b'; g.fillRect(0, h * .4, w, h * .12); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? '#b9b9b7' : '#5f5f5d'; g.fillRect(rnd() * w, h * .4 + rnd() * h * .12, 2, 3); } }
  }, [2, 1]);
}
function subwayTex() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#ecebe7'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#cfcdc6'; g.lineWidth = 2;
    for (let r = 0; r < 8; r++) { const y = r * 32; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (r % 2) * 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
  }, [3, 1]);
}

/* ---------- 3D model ---------- */

class Model {
  constructor(k, renderer) {
    this.k = k; this.renderer = renderer;
    const scene = this.scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#fffaf2', '#d6cbbb', 1.4));
    const sun = new THREE.DirectionalLight('#fff4e6', 2.1);
    const W = k.room.w * S, D = k.room.d * S;
    sun.position.set(W * .5 - 2.5, 5.5, D + 2.5); sun.target.position.set(W / 2, 0, D / 2);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: .5, far: 14 });
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = .02;
    scene.add(sun, sun.target);
    const fill = new THREE.DirectionalLight('#e9eef5', .55); fill.position.set(W + 3, 3, -2); scene.add(fill);
    this.rise = []; this.build();
  }
  M(color, extra = {}) { return new THREE.MeshStandardMaterial({ color, roughness: .7, metalness: 0, ...extra }); }
  mats() {
    const c = this.k.colors;
    const tex = c.counterTex ? stoneTex(c.counterTex, c.counter, c.vein || '#555555', c.vein2 || c.vein || '#777777') : null;
    const m = {
      front: this.M(c.front, { roughness: c.frontRough ?? .45 }),
      groove: this.M(c.groove || '#cfc7b4', { roughness: .7 }),
      body: this.M(c.front, { roughness: .6 }),
      counter: this.M(tex ? '#ffffff' : c.counter, { map: tex, roughness: c.counterRough ?? .25 }),
      steel: this.M('#d2d4d5', { metalness: .22, roughness: .3 }),
      darkSteel: this.M('#8d9092', { metalness: .25, roughness: .35 }),
      black: this.M('#151515', { roughness: .25 }),
      glassDark: this.M('#1d1f21', { roughness: .12, metalness: .2 }),
      handle: this.M(c.handle || '#a8aaab', { metalness: .6, roughness: .3 }),
      wall: this.M(c.wall || '#f1efea', { roughness: .95 }),
      toe: this.M(c.toe || '#8a857d', { roughness: .8 }),
      floor: this.M(c.floor || '#d8cfc2', { roughness: .8 }),
      white: this.M('#f4f4f2', { roughness: .5 }),
      windowFrame: this.M(c.windowFrame || '#ecebe8', { roughness: .5 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#dfe9ef', roughness: .05, transmission: .6, transparent: true, opacity: .35 }),
      upper: this.M(c.upper || c.front, { roughness: c.upperRough ?? .45 }),
      upperGlass: this.M(c.upperGlass || '#b9bfc5', { roughness: .1, metalness: .1 }),
      upper2: this.M(c.upper2 || c.front, { roughness: .45 }),
      navy: this.M(c.navy || '#2b3547', { roughness: .5 }),
      gunmetal: this.M('#5b5a58', { metalness: .4, roughness: .35 }),
      stool: this.M(c.stool || '#efe9dd', { roughness: .6 }),
      stoolLeg: this.M(c.stoolLeg || '#3a3a3a', { metalness: .4, roughness: .4 }),
      wood: this.M('#ffffff', { map: oakTex(c.wood || '#c9a57c'), roughness: .6 }),
      waterfall: this.M('#ffffff', { map: stoneTex('quartzite', c.waterfall || '#8b7b5c', c.waterfallVein || '#3e3c30', c.waterfallVein2 || '#c9a46a'), roughness: .18 }),
      pillar: this.M('#ffffff', { map: travertineTex(), roughness: .85 }),
      pendant: this.M(c.pendant || '#f4f1ea', { roughness: .4, side: THREE.DoubleSide, emissive: '#fff1d6', emissiveIntensity: .25 }),
      fridge: c.fridge === 'white' ? this.M('#f2f2f0', { roughness: .3 }) : this.M(c.fridge || '#cdd0d1', { metalness: .22, roughness: .28 }),
    };
    if (c.backsplash === 'mosaic') m.splash = this.M('#ffffff', { map: mosaicTex(), roughness: .2 });
    else if (c.backsplash === 'band') m.splash = this.M('#ffffff', { map: tileTex(true), roughness: .2 });
    else if (c.backsplash === 'subway') m.splash = this.M('#ffffff', { map: subwayTex(), roughness: .3 });
    else if (c.backsplash === 'stone') m.splash = m.counter;
    else if (c.backsplash) m.splash = this.M(c.backsplash, { roughness: .3 });
    return m;
  }
  box(x0, y0, z0, x1, y1, z1, mat, group) {
    const g = new THREE.BoxGeometry(Math.max(.001, (x1 - x0) * S), Math.max(.001, (z1 - z0) * S), Math.max(.001, (y1 - y0) * S));
    const mesh = new THREE.Mesh(g, mat); mesh.position.set((x0 + x1) / 2 * S, (z0 + z1) / 2 * S, (y0 + y1) / 2 * S);
    mesh.castShadow = mesh.receiveShadow = true; (group || this.cur).add(mesh); return mesh;
  }
  cyl(x, y, z0, z1, r, mat, group, seg = 16) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * S, (z1 - z0) * S, seg), mat);
    m.position.set(x * S, (z0 + z1) / 2 * S, y * S); m.castShadow = true; (group || this.cur).add(m); return m;
  }
  // a group that rises from the floor; delay 0..1 orders it in the rise
  group(delay) { const g = new THREE.Group(); this.root.add(g); this.rise.push({ g, delay }); this.cur = g; return g; }
  // front-facing helpers. Fronts sit on the face given by it.f ('n','s','e','w').
  frontRect(it, u0, u1, z0, z1, mat, depth = 1.8, inset = 0) {
    const { x, y, w, d } = it, f = it.f;
    if (f === 's') return this.box(x + u0, y + d - inset, z0, x + u1, y + d - inset + depth, z1, mat);
    if (f === 'n') return this.box(x + u0, y + inset - depth, z0, x + u1, y + inset, z1, mat);
    if (f === 'e') return this.box(x + w - inset, y + u0, z0, x + w - inset + depth, y + u1, z1, mat);
    return this.box(x + inset - depth, y + u0, z0, x + inset, y + u1, z1, mat);
  }
  handleBar(it, u0, u1, z, mat, vertical = false, zlen = 0) {
    if (it.noHandle) return;
    const { x, y, w, d } = it, f = it.f, out = 3.4, t = 1.2;
    if (vertical) {
      const uc = (u0 + u1) / 2;
      if (f === 's') return this.box(x + uc - t / 2, y + d + 1.8, z, x + uc + t / 2, y + d + out, z + zlen, this.m.handle);
      if (f === 'n') return this.box(x + uc - t / 2, y - out, z, x + uc + t / 2, y - 1.8, z + zlen, this.m.handle);
      if (f === 'e') return this.box(x + w + 1.8, y + uc - t / 2, z, x + w + out, y + uc + t / 2, z + zlen, this.m.handle);
      return this.box(x - out, y + uc - t / 2, z, x - 1.8, y + uc + t / 2, z + zlen, this.m.handle);
    }
    if (f === 's') return this.box(x + u0, y + d + 1.8, z, x + u1, y + d + out, z + t, this.m.handle);
    if (f === 'n') return this.box(x + u0, y - out, z, x + u1, y - 1.8, z + t, this.m.handle);
    if (f === 'e') return this.box(x + w + 1.8, y + u0, z, x + w + out, y + u1, z + t, this.m.handle);
    return this.box(x - out, y + u0, z, x - 1.8, y + u1, z + t, this.m.handle);
  }
  // a door or drawer front; colors.frontStyle 'raised' adds the raised centre panel
  door(it, u0, u1, z0, z1, mat) {
    if (this.k.colors.frontStyle === 'shaker') {
      // a flat panel inside a raised frame
      const b = Math.min(6, (z1 - z0) * .28, (u1 - u0) * .2);
      this.frontRect(it, u0, u1, z0, z1, mat, .6);
      this.frontRect(it, u0, u1, z0, z0 + b, mat, 2); this.frontRect(it, u0, u1, z1 - b, z1, mat, 2);
      this.frontRect(it, u0, u0 + b, z0 + b, z1 - b, mat, 2); this.frontRect(it, u1 - b, u1, z0 + b, z1 - b, mat, 2); return;
    }
    this.frontRect(it, u0, u1, z0, z1, mat);
    if (this.k.colors.frontStyle !== 'raised') return;
    const b = Math.min(7, (z1 - z0) * .24, (u1 - u0) * .2);
    this.frontRect(it, u0 + b, u1 - b, z0 + b, z1 - b, this.m.groove, 1.9);
    this.frontRect(it, u0 + b + 1.1, u1 - b - 1.1, z0 + b + 1.1, z1 - b - 1.1, mat, 2.3);
  }
  runLen(it) { return it.f === 's' || it.f === 'n' ? it.w : it.d; }
  // doors / drawers along a run between z0 and z1
  fronts(it, z0, z1, mat, style = 'base') {
    const L = this.runLen(it), n = it.n || Math.max(1, Math.round(L / (style === 'upper' ? 50 : 60))), g = .35;
    const handleStyle = this.k.colors.handles || 'bar';
    for (let i = 0; i < n; i++) {
      const u0 = L * i / n + g, u1 = L * (i + 1) / n - g;
      if (style === 'drawers' || (style === 'base' && this.k.colors.baseStyle === 'drawers')) {
        const hs = [z0, z0 + (z1 - z0) * .4, z0 + (z1 - z0) * .73, z1];
        for (let j = 0; j < 3; j++) { this.door(it, u0, u1, hs[j] + g, hs[j + 1] - g, mat); this.handleBar(it, u0 + (u1 - u0) * .2, u1 - (u1 - u0) * .2, hs[j + 1] - 6); }
      } else if (style === 'base') {
        const zt = z1 - 16;
        this.door(it, u0, u1, zt + g, z1 - g, mat); this.handleBar(it, u0 + (u1 - u0) * .2, u1 - (u1 - u0) * .2, z1 - 7);
        this.door(it, u0, u1, z0 + g, zt - g, mat);
        if (handleStyle === 'vertical') this.handleBar(it, u0, u1, zt - 22, mat, true, 16); else this.handleBar(it, u0 + (u1 - u0) * .2, u1 - (u1 - u0) * .2, zt - 7);
      } else if (style === 'upper' || style === 'upperGlass' || style === 'upper2') {
        this.door(it, u0, u1, z0 + g, z1 - g, mat);
        if (style !== 'upperGlass' && this.k.colors.upperHandles !== 'none') { if ((this.k.colors.upperHandles || handleStyle) === 'vertical') this.handleBar(it, u0, u1, z0 + 6, mat, true, 16); else this.handleBar(it, u0 + (u1 - u0) * .25, u1 - (u1 - u0) * .25, z0 + 5); }
      } else {
        this.door(it, u0, u1, z0 + g, z1 - g, mat);
        if (style === 'door') this.handleBar(it, u0 + (u1 - u0) * .22, u1 - (u1 - u0) * .22, z1 - 6);
      }
    }
  }
  base(it) {
    const { x, y, w, d } = it, inset = 2, m = it.mat ? { ...this.m, front: this.m[it.mat], body: this.m[it.mat] } : this.m; // mat: an island in its own colour
    this.group(.1 + (it.order || 0) * .05);
    // carcass
    let bx0 = x, by0 = y, bx1 = x + w, by1 = y + d;
    if (it.f === 's') by1 -= inset; if (it.f === 'n') by0 += inset; if (it.f === 'e') bx1 -= inset; if (it.f === 'w') bx0 += inset;
    this.box(bx0, by0, 10, bx1, by1, 86, m.body);
    const tk = 6; this.box(bx0 + (it.f === 'w' ? tk : 0), by0 + (it.f === 'n' ? tk : 0), 0, bx1 - (it.f === 'e' ? tk : 0), by1 - (it.f === 's' ? tk : 0), 10, m.toe);
    if (!it.noFronts) this.fronts({ ...it, x: bx0, y: by0, w: bx1 - bx0, d: by1 - by0 }, 10, 86, m.front, it.style || 'base');
    // counter
    if (it.noTop) return;
    const o = it.over || {}; const oh = 2;
    this.box(x - (o.w ?? (it.f === 'w' ? oh : 0)), y - (o.n ?? (it.f === 'n' ? oh : 0)), 86, x + w + (o.e ?? (it.f === 'e' ? oh : 0)), y + d + (o.s ?? (it.f === 's' ? oh : 0)), 90, it.counterMat ? m[it.counterMat] : m.counter);
  }
  tall(it, kind) {
    const { x, y, w, d } = it, H = it.h || 215; let m = this.m;
    this.group(.25 + (it.order || 0) * .05);
    if (kind === 'fridge') {
      const fm = it.white ? m.white : m.fridge; m = { ...m, fridge: fm };
      this.box(x, y, 0, x + w, y + d, it.h || 185, m.fridge);
      const L = this.runLen(it);
      if (it.doors4) {
        for (const [a, b] of [[.5, L / 2 - .3], [L / 2 + .3, L - .5]]) { this.frontRect(it, a, b, 82, (it.h || 185) - 1, m.fridge, 1.8); this.frontRect(it, a, b, 2, 79, m.fridge, 1.8); }
      } else if (it.french) {
        this.frontRect(it, .5, L / 2 - .3, 75, (it.h || 185) - 1, m.fridge, 1.4); this.frontRect(it, L / 2 + .3, L - .5, 75, (it.h || 185) - 1, m.fridge, 1.4);
        this.handleBar(it, L / 2 - 6, L / 2 - 4, 95, m.handle, true, 70); this.handleBar(it, L / 2 + 4, L / 2 + 6, 95, m.handle, true, 70);
        this.frontRect(it, .5, L - .5, 2, 74, m.fridge, 1.4); this.handleBar(it, L * .2, L * .8, 66);
      } else {
        this.frontRect(it, .5, L - .5, 120, (it.h || 185) - 1, m.fridge, 1.2); this.frontRect(it, .5, L - .5, 2, 118, m.fridge, 1.2);
        this.handleBar(it, L - 8, L - 6, 125, m.handle, true, 30); this.handleBar(it, L - 8, L - 6, 70, m.handle, true, 40);
      }
      if ((it.h || 185) < 215 && it.cap !== false) { this.box(x, y, (it.h || 185) + 2, x + w, y + d, 215, m.body); this.frontRect(it, .5, L - .5, (it.h || 185) + 2.5, 214.5, m.front); }
      return;
    }
    this.box(x, y, 0, x + w, y + d, H, m.body);
    const L = this.runLen(it);
    if (kind === 'ovens') {
      const n = it.count || 2; let z = 10;
      this.frontRect(it, .4, L - .4, 0, 10, m.toe);
      const z1st = it.zOvens || 40; // height the lower oven starts at
      if (z1st > 14) { if (this.k.colors.frontStyle === 'shaker') { this.door(it, .4, L - .4, z + .4, z1st, m.front); this.handleBar(it, L * .25, L * .75, z1st - 6); } else this.frontRect(it, .4, L - .4, z + .4, z1st, m.front); } z = z1st;
      for (let i = 0; i < n; i++) { this.frontRect(it, 1.5, L - 1.5, z + 1, z + 58, m.glassDark, 2.2); this.handleBar(it, L * .15, L * .85, z + 44); z += 60; }
      const sp = it.split ? [z, it.split, H] : [z, H]; // split: a flap (microwave) under the top door
      for (let i = 1; i < sp.length; i++) { this.door(it, .4, L - .4, sp[i - 1] + .4, sp[i] - .4, m.front); this.handleBar(it, L * .25, L * .75, sp[i - 1] + 6); }
    } else {
      this.frontRect(it, .4, L - .4, 10, H - .4, m.front); this.handleBar(it, L - 6, L - 4, 90, m.handle, true, 40);
    }
  }
  upper(it) {
    const { x, y, w, d } = it, m = this.m, z0 = it.z0 ?? 150, z1 = it.z1 ?? 220;
    this.group(.55 + (it.order || 0) * .05);
    const mat = it.mat === 'wood' ? m.wood : it.mat === 'glass' ? m.upperGlass : it.mat === 'upper2' ? m.upper2 : m.upper;
    if (it.mat === 'open') {
      // open shelf: wood shell with the inside showing
      const sh = 1.8, ins = it.flush ? [x, y, x + w, y + d] : it.f === 'w' ? [x + 4, y, x + w, y + d] : it.f === 'e' ? [x, y, x + w - 4, y + d] : it.f === 's' ? [x, y, x + w, y + d - 4] : [x, y + 4, x + w, y + d];
      const wd = it.shell === 'white' ? m.white : m.wood;
      this.box(ins[0], ins[1], z0, ins[2], ins[3], z0 + sh, wd); this.box(ins[0], ins[1], z1 - sh, ins[2], ins[3], z1, wd);
      const back = it.f === 'w' ? [x + w - 1, y, x + w, y + d] : it.f === 'e' ? [x, y, x + 1, y + d] : it.f === 's' ? [x, y, x + w, y + 1] : [x, y + d - 1, x + w, y + d];
      this.box(back[0], back[1], z0, back[2], back[3], z1, it.shell === 'white' ? m.white : this.M('#c9a57f', { roughness: .7 }));
      const n = it.n || Math.max(1, Math.round(this.runLen(it) / 40));
      for (let i = 0; i <= n; i++) { const u = this.runLen(it) * i / n; if (it.f === 'w' || it.f === 'e') this.box(ins[0], y + Math.min(d - sh, u), z0, ins[2], y + Math.min(d, u + sh), z1, wd); else this.box(x + Math.min(w - sh, u), ins[1], z0, x + Math.min(w, u + sh), ins[3], z1, wd); }
      return;
    }
    this.box(x, y, z0, x + w, y + d, z1, m.body);
    if (it.noFronts) return;
    this.fronts(it, z0, z1, mat, it.mat === 'glass' ? 'upperGlass' : 'upper');
    if (it.light) { const l = this.frontRect(it, 2, this.runLen(it) - 2, z0 - 1, z0, this.M('#fff7e0', { emissive: '#fff3d0', emissiveIntensity: 1.2 }), d - 4, d - 2); }
  }
  insert(it) {
    const { x, y, w, d } = it, m = this.m;
    this.group(.45);
    if (it.t === 'sink' || it.t === 'sinkround') {
      if (it.t === 'sinkround') { const r = w / 2; const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * S, .004, 32), m.steel); rim.position.set((x + r) * S, 90.25 * S, (y + d / 2) * S); this.cur.add(rim); const bowl = new THREE.Mesh(new THREE.CylinderGeometry((r - 2) * S, (r - 4) * S, .006, 32), m.darkSteel); bowl.position.set((x + r) * S, 90.5 * S, (y + d / 2) * S); this.cur.add(bowl); }
      else if (it.r) {
        // square sink with rounded corners
        const plate = (i, r, z, h, mat) => { const sh = new THREE.Shape(rrectPts(x + i, y + i, w - 2 * i, d - 2 * i, r).map(([a, b]) => new THREE.Vector2(a * S, -b * S))); const p = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h * S, bevelEnabled: false }), mat); p.rotation.x = -Math.PI / 2; p.position.y = z * S; p.receiveShadow = true; this.cur.add(p); };
        plate(0, it.r, 90, .3, m.steel); plate(2, it.r - 2, 90.3, .2, m.darkSteel);
      }
      else { this.box(x, y, 90, x + w, y + d, 90.3, m.steel); this.box(x + 2, y + 2, 90.3, x + w - 2, y + d - 2, 90.5, m.darkSteel); }
      // tap at the back edge (it.tap: which side is back)
      const back = it.tap || 'n'; const cx = x + w / 2, cy = y + d / 2;
      if (it.tapAt) {
        // tap standing at a corner, its spout turned toward the middle of the sink
        const tm = it.tapMat ? m[it.tapMat] : m.steel, [ax, ay] = it.tapAt, an = Math.atan2(cy - ay, cx - ax), L = 23;
        this.cyl(ax, ay, 90, 122, 1.4, tm, this.cur);
        const sp = this.box(-L / 2, -1, 120, L / 2, 1, 122.5, tm);
        sp.rotation.y = -an; sp.position.set((ax + Math.cos(an) * (L / 2 - 1)) * S, sp.position.y, (ay + Math.sin(an) * (L / 2 - 1)) * S);
        return;
      }
      const tx = back === 'e' ? x + w + 4 : back === 'w' ? x - 4 : cx, ty = back === 'n' ? y - 4 : back === 's' ? y + d + 4 : cy;
      this.cyl(tx, ty, 90, 122, 1.4, m.steel, this.cur);
      const spout = this.box(Math.min(tx, cx) - 1, Math.min(ty, cy) - 1, 120, Math.max(tx, cx) + 1, Math.max(ty, cy) + 1, 122.5, m.steel);
      spout.scale.multiplyScalar(1);
    } else if (it.t === 'cook' && it.induction) {
      this.box(x, y, 90, x + w, y + d, 90.5, m.black); // a flush glass cooktop
    } else if (it.t === 'cook') {
      this.box(x, y, 90, x + w, y + d, 90.6, it.glass ? m.black : m.steel);
      for (const [a, b] of burnersOf(it)) {
        const r = Math.min(w, d) * (it.burners === 2 ? .24 : .12); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * S, .006, 6, 20), m.black); ring.rotation.x = Math.PI / 2; ring.position.set((x + w * a) * S, 91.4 * S, (y + d * b) * S); this.cur.add(ring);
        if (!it.glass) { this.box(x + w * a - r * 1.2, y + d * b - .6, 91, x + w * a + r * 1.2, y + d * b + .6, 92, m.black); this.box(x + w * a - .6, y + d * b - r * 1.2, 91, x + w * a + .6, y + d * b + r * 1.2, 92, m.black); }
      }
    } else if (it.t === 'dw' || it.t === 'oven') {
      // replaces the fronts of the base under it
      const f = it.f, L = f === 's' || f === 'n' ? w : d;
      const mat = it.t === 'oven' ? m.glassDark : (it.steel ? m.steel : m.front);
      this.frontRect(it, .4, L - .4, 10.5, 85.5, it.steel || it.t === 'oven' ? m.darkSteel : m.front, 2.2);
      if (it.t === 'oven') { this.frontRect(it, 2, L - 2, 20, 72, mat, 2.6); this.handleBar(it, L * .15, L * .85, 76); }
      else if (it.steel) { this.frontRect(it, .8, L - .8, 11, 85, m.steel, 2.4); this.handleBar(it, L * .2, L * .8, 76); }
      else if (this.k.colors.frontStyle === 'shaker') { this.door(it, .8, L - .8, 11, 85.5, m.front); this.handleBar(it, L * .22, L * .78, 79); }
      else if (it.strip) { this.door(it, .8, L - .8, 11, 73, m.front); this.frontRect(it, .8, L - .8, 73.5, 85.5, m.steel, 2.6); } // cabinet door under a steel control strip
    }
  }
  build() {
    const k = this.k, m = this.m = this.mats();
    this.root = new THREE.Group(); this.scene.add(this.root);
    const W = k.room.w, D = k.room.d, H = k.room.h || 260;
    // walls with window openings
    this.walls = this.group(0);
    for (const wl of k.walls) {
      if (wl.only2d) continue;
      const side = wl.side || wl, r = wallRect(wl, W, D), wins = (k.windows || []).filter(n => n.wall === side).sort((a, b) => a.from - b.from), horiz = side === 'n' || side === 's';
      if (wl.gap) { this.box(r.x, r.y, 0, r.x + r.w, r.y + r.d, wl.gap[0], m.wall); if (wl.gap[1] < H) this.box(r.x, r.y, wl.gap[1], r.x + r.w, r.y + r.d, H, m.wall); continue; }
      let pos = horiz ? r.x : r.y; const end = horiz ? r.x + r.w : r.y + r.d;
      const seg = (a, b, z0, z1) => horiz ? this.box(a, r.y, z0, b, r.y + r.d, z1, m.wall) : this.box(r.x, a, z0, r.x + r.w, b, z1, m.wall);
      for (const n of wins) {
        if (n.door) {
          seg(pos, n.from, 0, H); seg(n.from, n.to, n.head || 210, H);
          const dm = this.M(n.color || '#3b2e26', { roughness: .6 }), hd = n.head || 210;
          if (horiz) { this.box(n.from, r.y - 1, 0, n.from + 5, r.y + r.d + 1, hd, dm); this.box(n.to - 5, r.y - 1, 0, n.to, r.y + r.d + 1, hd, dm); this.box(n.from, r.y - 1, hd - 5, n.to, r.y + r.d + 1, hd, dm); this.box(n.from + 5, r.y + 2, 0, n.to - 5, r.y + 6, hd - 5, dm); }
          else { this.box(r.x - 1, n.from, 0, r.x + r.w + 1, n.from + 5, hd, dm); this.box(r.x - 1, n.to - 5, 0, r.x + r.w + 1, n.to, hd, dm); this.box(r.x - 1, n.from, hd - 5, r.x + r.w + 1, n.to, hd, dm); }
          pos = n.to; continue;
        }
        seg(pos, n.from, 0, H); seg(n.from, n.to, 0, n.sill); seg(n.from, n.to, n.head, H);
        if (n.open) { pos = n.to; continue; } // a pass-through: no frame, no glass
        // frame and glass
        const fr = 5, mid = (horiz ? r.d : r.w) / 2;
        if (horiz) {
          const yy = r.y + mid;
          this.box(n.from, yy - 3, n.sill, n.to, yy + 3, n.sill + fr, m.windowFrame); this.box(n.from, yy - 3, n.head - fr, n.to, yy + 3, n.head, m.windowFrame);
          this.box(n.from, yy - 3, n.sill, n.from + fr, yy + 3, n.head, m.windowFrame); this.box(n.to - fr, yy - 3, n.sill, n.to, yy + 3, n.head, m.windowFrame);
          if (n.split) this.box((n.from + n.to) / 2 - fr / 2, yy - 3, n.sill, (n.from + n.to) / 2 + fr / 2, yy + 3, n.head, m.windowFrame);
          if (n.cross) this.box(n.from, yy - 3, n.cross - fr / 2, n.to, yy + 3, n.cross + fr / 2, m.windowFrame);
          this.box(n.from + fr, yy - .3, n.sill + fr, n.to - fr, yy + .3, n.head - fr, m.glass).castShadow = false;
          this.box(n.from - 2, r.y + r.d, n.sill - 3, n.to + 2, r.y + r.d + 4, n.sill, m.white);
        } else {
          const xx = r.x + mid;
          this.box(xx - 3, n.from, n.sill, xx + 3, n.to, n.sill + fr, m.windowFrame); this.box(xx - 3, n.from, n.head - fr, xx + 3, n.to, n.head, m.windowFrame);
          this.box(xx - 3, n.from, n.sill, xx + 3, n.from + fr, n.head, m.windowFrame); this.box(xx - 3, n.to - fr, n.sill, xx + 3, n.to, n.head, m.windowFrame);
          if (n.split) this.box(xx - 3, (n.from + n.to) / 2 - fr / 2, n.sill, xx + 3, (n.from + n.to) / 2 + fr / 2, n.head, m.windowFrame);
          if (n.cross) this.box(xx - 3, n.from, n.cross - fr / 2, xx + 3, n.to, n.cross + fr / 2, m.windowFrame);
          if (n.stone) { const ix = side === 'e' ? r.x : r.x + r.w; this.box(ix - 4, n.from - 3, n.sill - 3, ix + 4, n.to + 3, n.sill, m.counter); }
          this.box(xx - .3, n.from + fr, n.sill + fr, xx + .3, n.to - fr, n.head - fr, m.glass).castShadow = false;
        }
        pos = n.to;
      }
      seg(pos, end, 0, H);
    }
    // backsplash strips on walls behind runs
    if (m.splash) for (const b of k.splash || []) {
      this.group(.5);
      const wl = b.wall, r = wallRect(wl, W, D);
      const zb = b.bottom || 90;
      if (k.colors.bandZ) {
        // plain tile with one textured band at the same height on every wall
        const [z0, z1] = k.colors.bandZ, L = b.to - b.from, top = b.top || 150, horiz = wl === 'n' || wl === 's';
        const strip = (lo, hi, t, mat) => horiz ? this.box(b.from, wl === 'n' ? 0 : D - t, lo, b.to, wl === 'n' ? t : D, hi, mat) : this.box(wl === 'w' ? 0 : W - t, b.from, lo, wl === 'w' ? t : W, b.to, hi, mat);
        strip(zb, top, .6, this.M('#ffffff', { roughness: .2, map: canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#f2f2f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c9c5'; g.fillRect(0, 0, 3, h); }, [L / 60, 1]) }));
        if (zb < z1 && top >= z1) strip(z0, z1, .9, this.M('#ffffff', { roughness: .35, metalness: .15, map: canvasTex(512, 32, (g, w, h) => { g.fillStyle = '#9b9a97'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? '#c4c3c0' : '#73726f'; g.fillRect(rnd() * w, rnd() * h, 3, 3); } }, [L / 60, 1]) }));
        continue;
      }
      if (wl === 'n') this.box(b.from, 0, 90, b.to, .6, b.top || 150, m.splash);
      if (wl === 's') this.box(b.from, D - .6, 90, b.to, D, b.top || 150, m.splash);
      if (wl === 'w') this.box(0, b.from, 90, .6, b.to, b.top || 150, m.splash);
      if (wl === 'e') this.box(W - .6, b.from, zb, W, b.to, b.top || 150, m.splash);
    }
    for (const it of k.after) {
      if (it.only2d) continue;
      if (it.t === 'base') this.base(it);
      else if (it.t === 'tall') {
        this.tall(it, 'tall');
        if (it.mwSide) { // a microwave set into the side of the cabinet, opening over the counter beside it
          const e = it.x + it.w, y0 = it.y + 6, y1 = it.y + it.d - 4;
          this.box(e, y0, 126, e + 1, y1, 160, m.steel); this.box(e + 1, y0 + 2, 129, e + 1.8, y1 - 13, 157, m.black); this.box(e + 1, y1 - 11, 129, e + 1.8, y1 - 2, 157, m.black);
        }
      }
      else if (it.t === 'ovens') this.tall(it, 'ovens');
      else if (it.t === 'fridge') this.tall(it, 'fridge');
      else if (it.t === 'upper') this.upper(it);
      else if (it.t === 'range') {
        // freestanding range: coloured body, two ovens, steel top with five burners
        this.group(.3); const { x, y, w, d } = it, L = this.runLen(it), rm = this.M(it.color || '#d2d4d5', { roughness: .3 });
        this.box(x, y, 8, x + w, y + d, 88, rm); this.box(x + 4, y + 4, 0, x + w - 4, y + d - 4, 8, m.black); this.box(x, y, 88, x + w, y + d, 90.5, m.steel);
        this.frontRect(it, .5, L - .5, 76, 87, rm, 2); for (let i = 0; i < 6; i++) this.frontRect(it, L * (.12 + i * .15) - 1.8, L * (.12 + i * .15) + 1.8, 79.5, 83.5, m.steel, 4);
        for (const [a, b] of [[12, 42], [45, 74]]) { this.frontRect(it, 1.5, L - 1.5, a, b, rm, 2); this.frontRect(it, L * .16, L * .84, a + 5, b - 9, m.glassDark, 2.4); this.handleBar(it, L * .1, L * .9, b - 5); }
        for (const [a, b] of [[.25, .2], [.75, .2], [.5, .5], [.25, .8], [.75, .8]]) { const cx = x + w * a, cy = y + d * b, q = 7; const ring = new THREE.Mesh(new THREE.TorusGeometry(5 * S, .006, 6, 20), m.black); ring.rotation.x = Math.PI / 2; ring.position.set(cx * S, 91.6 * S, cy * S); this.cur.add(ring); this.box(cx - q, cy - .6, 91, cx + q, cy + .6, 92.4, m.black); this.box(cx - .6, cy - q, 91, cx + .6, cy + q, 92.4, m.black); }
      }
      else if (it.t === 'hood' && it.style === 'chimney') {
        // steel chimney hood: a sloped canopy (stacked boxes) and a flue to the ceiling
        this.group(.6); const z0 = it.z0 || 160, cx = it.x + it.w / 2;
        this.box(it.x, it.y, z0, it.x + it.w, it.y + it.d, z0 + 4, m.steel);
        for (let i = 1; i <= 6; i++) { const f = 1 - i / 7, hw = (it.w / 2) * (.35 + .65 * f), dd = 26 + (it.d - 26) * f; this.box(cx - hw, it.y, z0 + 4 + (i - 1) * 4, cx + hw, it.y + dd, z0 + 4 + i * 4, m.steel); }
        this.box(cx - 13, it.y, z0 + 28, cx + 13, it.y + 24, H, m.steel);
      }
      else if (it.t === 'hood') { this.group(.6); this.box(it.x, it.y, it.z0 || 150, it.x + it.w, it.y + it.d, it.z1 || H, it.mat === 'steel' ? m.steel : m.white); }
      else if (['sink', 'sinkround', 'cook', 'dw', 'oven'].includes(it.t)) this.insert(it);
      else if (it.t === 'waterfall') {
        this.group(.4);
        const { x, y, w, d } = it, t = 4;
        const top = 90 + (it.raise || 0);
        this.box(x, y, top - 4, x + w, y + d, top, m.waterfall);
        if (it.end === 's') this.box(x, y + d - t, 0, x + w, y + d, top, m.waterfall);
        if (it.end === 'n') this.box(x, y, 0, x + w, y + t, top, m.waterfall);
        if (it.end === 'w') this.box(x, y, 0, x + t, y + d, top, m.waterfall);
        if (it.end === 'e') this.box(x + w - t, y, 0, x + w, y + d, top, m.waterfall);
        if (it.side === 'w') this.box(x, y, 0, x + 3, y + d, 86, m.white);
      }
      else if (it.t === 'slab') {
        // one continuous worktop, cut to the outline in pts
        this.group(.3); const sh = new THREE.Shape(it.pts.map(([a, b]) => new THREE.Vector2(a * S, -b * S)));
        const top = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 4 * S, bevelEnabled: false }), m.counter);
        top.rotation.x = -Math.PI / 2; top.position.y = 86 * S; top.castShadow = top.receiveShadow = true; this.cur.add(top);
      }
      else if (it.t === 'counter' && !it.only2d) { this.group(.3); this.box(it.x, it.y, 86, it.x + it.w, it.y + it.d, 90, m.counter); }
      else if (it.t === 'cart') {
        // a cart on wheels under the counter: two drawers with round knobs
        this.group(.35); const { x, y, w, d } = it, L = this.runLen(it), h = it.h || 78, mid = 11 + (h - 14) * .52;
        this.box(x, y, 10, x + w, y + d, h - 2.5, m.front); this.box(x - .5, y - .5, h - 2.5, x + w + 2, y + d + .5, h, m.front);
        this.frontRect(it, .6, L - .6, 11, mid - .4, m.front); this.frontRect(it, .6, L - .6, mid + .4, h - 3.2, m.front);
        for (const z of [(11 + mid) / 2, (mid + h - 3) / 2]) for (const u of [.25, .75]) this.frontRect(it, L * u - 1.5, L * u + 1.5, z - 1.5, z + 1.5, m.handle, 4.6);
        for (const a of [6, w - 6]) for (const b of [7, d - 7]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(4 * S, 4 * S, 2.6 * S, 20), m.black); wh.rotation.x = Math.PI / 2; wh.position.set((x + a) * S, 4 * S, (y + b) * S); this.cur.add(wh); this.box(x + a - 1.2, y + b - 2, 6, x + a + 1.2, y + b + 2, 10, m.darkSteel); }
      }
      else if (it.t === 'panel') { this.group(.15); this.box(it.x, it.y, 0, it.x + it.w, it.y + it.d, it.h || 90, it.mat ? m[it.mat] : m.front); }
      else if (it.t === 'block') { this.group(0); this.box(it.x, it.y, 0, it.x + it.w, it.y + it.d, H, m.wall); }
      else if (it.t === 'pillar' && it.chip) {
        // small split-face stones, gray
        this.group(.2); const tones = ['#96938d', '#a3a09a', '#8a8781', '#adaaa4', '#7e7b76', '#9c9993'];
        const paint = shade => (g, w, h) => {
          g.fillStyle = shade ? '#333' : '#7f7b74'; g.fillRect(0, 0, w, h); seed = 11;
          for (let y = 0; y < h; y += 16) { let x = -rnd() * 12; while (x < w) { const bw = 10 + rnd() * 16, t = Math.floor(rnd() * 6), v = 90 + rnd() * 165 | 0; g.fillStyle = shade ? `rgb(${v},${v},${v})` : tones[t]; g.fillRect(x + .8, y + .8, bw - 1.6, 14.4); if (!shade) { g.fillStyle = '#ffffff30'; g.fillRect(x + 1, y + 1, bw - 2, 3); g.fillStyle = '#0000002e'; g.fillRect(x + 1, y + 11, bw - 2, 4); } x += bw; } }
        };
        const side = L => { const rep = [L / 38, H / 38], map = canvasTex(256, 256, paint(false), rep), bump = canvasTex(256, 256, paint(true), rep); bump.colorSpace = THREE.NoColorSpace; return this.M('#ffffff', { map, bumpMap: bump, bumpScale: 3, roughness: .95 }); };
        const a = side(it.d), b = side(it.w), p = this.box(it.x, it.y, it.z0 || 0, it.x + it.w, it.y + it.d, H, a); p.material = [a, a, b, b, b, b];
      }
      else if (it.t === 'pillar') {
        // stone cladding: courses of 12 cm, two or three stones a side, each its own shade
        this.group(.2); this.box(it.x + 1, it.y + 1, 0, it.x + it.w - 1, it.y + it.d - 1, H, this.M('#6f5a41', { roughness: .95 }));
        const st = ['#d3b283', '#c6a06b', '#dcc199', '#bd9561', '#cfae7f'].map(c => this.M(c, { roughness: .95 }));
        for (let z = 0, i = 0; z < H - 1; z += 12, i++) {
          const cut = i % 2 ? .36 : .62, zt = Math.min(H, z + 11.4);
          for (const [a, b, q] of [[0, cut, 0], [cut, 1, 1]]) {
            const g = .3, mat = j => st[(i * 3 + q * 2 + j) % 5];
            this.box(it.x + it.w * a + g, it.y + it.d - 1, z, it.x + it.w * b - g, it.y + it.d, zt, mat(0)); this.box(it.x + it.w * a + g, it.y, z, it.x + it.w * b - g, it.y + 1, zt, mat(1));
            this.box(it.x + it.w - 1, it.y + it.d * a + g, z, it.x + it.w, it.y + it.d * b - g, zt, mat(2)); this.box(it.x, it.y + it.d * a + g, z, it.x + 1, it.y + it.d * b - g, zt, mat(3));
          }
        }
      }
      else if (it.t === 'shelf') { this.group(.8); this.box(it.x, it.y, it.z, it.x + it.w, it.y + it.d, it.z + 3, m.wood); }
      else if (it.t === 'frame') { this.group(.8); this.box(it.x, it.y, it.z, it.x + it.w, it.y + 2, it.z + it.h, m.black); this.box(it.x + 2.5, it.y + 2, it.z + 2.5, it.x + it.w - 2.5, it.y + 2.3, it.z + it.h - 2.5, this.M('#a9a7a3', { roughness: .8 })); }
      else if (it.t === 'stool' && it.lowBack) {
        // a round upholstered stool with a low curved back (away from the counter, south) on thin black legs
        this.group(.9); const cx = it.x + it.w / 2, cy = it.y + it.d / 2, r = it.w / 2, sh = it.h || 62, q = r * .62;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.cyl(cx + a * q, cy + b * q, 0, sh, .9, m.black);
        const add = (g, mat, z) => { const o = new THREE.Mesh(g, mat); o.position.set(cx * S, z * S, cy * S); o.castShadow = true; this.cur.add(o); return o; };
        add(new THREE.TorusGeometry(q * 1.414 * S, .8 * S, 8, 40), m.black, 22).rotation.x = Math.PI / 2;
        add(new THREE.CylinderGeometry(r * S, r * .94 * S, 6 * S, 40), m.stool, sh + 3);
        const bm = m.stool.clone(); bm.side = THREE.DoubleSide;
        add(new THREE.CylinderGeometry(r * 1.02 * S, r * S, 20 * S, 40, 1, true, -Math.PI * .45, Math.PI * .9), bm, sh + 15);
        add(new THREE.CylinderGeometry(r * .9 * S, r * .9 * S, 20 * S, 40, 1, true, -Math.PI * .45, Math.PI * .9), bm, sh + 15);
        const lip = add(new THREE.RingGeometry(r * .9 * S, r * 1.02 * S, 40, 1, Math.PI * 1.05, Math.PI * .9), bm, sh + 25); lip.rotation.x = -Math.PI / 2;
      }
      else if (it.t === 'stool') {
        this.group(.75); const cx = it.x + it.w / 2, cy = it.y + it.d / 2, r = it.w / 2, sh = it.h || 65;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.cyl(cx + a * r * .55, cy + b * r * .55, 0, sh, .9, m.stoolLeg);
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * .9 * S, .05, 24), m.stool); seat.position.set(cx * S, (sh + 2.5) * S, cy * S); seat.castShadow = true; this.cur.add(seat);
      }
      else if (it.t === 'chair') {
        this.group(.75); const { x, y, w, d } = it, sh = it.h || 45, bt = sh + (it.bh || 43); // seat and back heights
        for (const [a, b] of [[x + 3, y + 3], [x + w - 3, y + 3], [x + w - 3, y + d - 3], [x + 3, y + d - 3]]) this.cyl(a, b, 0, sh, 1.3, m.stoolLeg);
        this.box(x, y, sh - 1, x + w, y + d, sh + 3, m.stool);
        const bs = it.back || 'n';
        if (bs === 'n') this.box(x, y, sh + 3, x + w, y + 3, bt, m.stool); if (bs === 's') this.box(x, y + d - 3, sh + 3, x + w, y + d, bt, m.stool);
        if (bs === 'w') this.box(x, y, sh + 3, x + 3, y + d, bt, m.stool); if (bs === 'e') this.box(x + w - 3, y, sh + 3, x + w, y + d, bt, m.stool);
      }
      else if (it.t === 'table') {
        this.group(.7); const { x, y, w, d } = it;
        for (const [a, b] of [[x + 5, y + 5], [x + w - 5, y + 5], [x + w - 5, y + d - 5], [x + 5, y + d - 5]]) this.box(a - 2.5, b - 2.5, 0, a + 2.5, b + 2.5, 73, m.wood);
        this.box(x, y, 73, x + w, y + d, 76, m.wood);
      }
      else if (it.t === 'pendant') {
        this.group(.85); const z = it.z || 195;
        this.cyl(it.x, it.y, z + (it.style === 'cylinder' ? 22 : 18), H, .15, m.stoolLeg);
        if (it.style === 'cylinder') {
          // black cylinder with a wood top
          this.cyl(it.x, it.y, z, z + 16, 6.5, this.M('#1c1c1c', { roughness: .45 }), this.cur, 24);
          this.cyl(it.x, it.y, z + 16, z + 22, 6.5, m.wood, this.cur, 24);
          const glow = new THREE.Mesh(new THREE.CircleGeometry(5.5 * S, 20), this.M('#fff5dc', { emissive: '#fff1cf', emissiveIntensity: 1.4 })); glow.rotation.x = Math.PI / 2; glow.position.set(it.x * S, (z - .1) * S, it.y * S); this.cur.add(glow);
        } else {
          const shade = new THREE.Mesh(new THREE.SphereGeometry((it.r || 13) * S, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.pendant); shade.position.set(it.x * S, z * S, it.y * S); this.cur.add(shade);
        }
      }
    }
    // floor: the plan drawing, then the floor colour fades in as the view comes down
    const pad = k.pad || WALL_T; // pad: how far the plan on the floor reaches past the room
    const fw = (W + 2 * pad) * S, fd = (D + 2 * pad) * S;
    this.planTexCanvas = document.createElement('canvas');
    const ppcm = 3; this.planTexCanvas.width = Math.round((W + 2 * pad) * ppcm); this.planTexCanvas.height = Math.round((D + 2 * pad) * ppcm);
    const pctx = this.planTexCanvas.getContext('2d'); pctx.fillStyle = '#f7f4ed'; pctx.fillRect(0, 0, 1e4, 1e4);
    pctx.setTransform(ppcm, 0, 0, ppcm, pad * ppcm, pad * ppcm);
    const plan = new Plan(k); plan.draw(pctx, 1 / ppcm * 1.4, 1, 1);
    const planTex = new THREE.CanvasTexture(this.planTexCanvas); planTex.colorSpace = THREE.SRGBColorSpace; planTex.anisotropy = 8;
    this.planFloor = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), new THREE.MeshBasicMaterial({ map: planTex, transparent: true, toneMapped: false }));
    this.planFloor.rotation.x = -Math.PI / 2; this.planFloor.position.set((W / 2) * S, .001, (D / 2) * S); this.scene.add(this.planFloor);
    const floorMat = this.M(k.colors.floor || '#d8cfc2', { roughness: .75, transparent: true, opacity: 0 });
    if (k.colors.floorTex === 'wood') { floorMat.map = oakTex(k.colors.floor); floorMat.color.set('#ffffff'); floorMat.map.repeat.set(3, 1.5); }
    if (k.colors.floorTex === 'marble') {
      floorMat.map = canvasTex(512, 1024, (g, w, h) => {
        g.fillStyle = k.colors.floor; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 18; i++) { g.strokeStyle = i % 2 ? '#ffffff26' : '#7d7a7426'; g.lineWidth = 1 + rnd() * 5; g.beginPath(); let x = rnd() * w * 1.4 - w * .2, y = 0; g.moveTo(x, y); while (y < h) { x += 20 + rnd() * 30; y += 40 + rnd() * 50; g.lineTo(x, y); } g.stroke(); }
        g.strokeStyle = '#00000022'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
      }, [(W + 400) / 60, (D + 400) / 120]);
      floorMat.color.set('#ffffff'); floorMat.roughness = .25;
    }
    if (k.colors.floorTex === 'tile') { floorMat.map = canvasTex(256, 256, (g, w, h) => { g.fillStyle = k.colors.floor; g.fillRect(0, 0, w, h); g.strokeStyle = '#00000018'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, [6, 6]); floorMat.color.set('#ffffff'); }
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(W * S + 4, D * S + 4), floorMat);
    this.floor.rotation.x = -Math.PI / 2; this.floor.position.set(W / 2 * S, .002, D / 2 * S); this.floor.receiveShadow = true; this.scene.add(this.floor);
    this.floorMat = floorMat;
    // rise order
    const n = this.rise.length;
    this.rise.forEach((r, i) => { r.delay = clamp(r.delay * .85 + (i / n) * .15); r.g.scale.y = .0001; });
  }
  setRise(t) {
    for (const r of this.rise) { const v = ease(clamp((t - r.delay * .55) / .45)); r.g.scale.y = Math.max(.0001, v); r.g.visible = v > .001; }
  }
  setFloor(t) { this.floorMat.opacity = t; this.planFloor.material.opacity = 1 - t * .95; }
  dispose() { this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = [].concat(o.material); ms.forEach(mm => { if (mm.map) mm.map.dispose(); mm.dispose(); }); } }); }
}

/* ---------- the viewer ---------- */

function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

class Viewer {
  constructor(box) {
    this.box = box;
    this.view = box.querySelector('.kx-view');
    this.planCanvas = box.querySelector('.kx-plan');
    this.board = box.querySelector('.kx-board');
    this.photo = box.querySelector('.kx-photo');
    this.render = box.querySelector('.kx-render');
    this.people = box.querySelector('.kx-people');
    this.stepsBox = box.querySelector('.kx-steps');
    this.descsBox = document.querySelector('.kx-descs');
    this.tagStep = box.querySelector('.k3d-tag-step');
    this.tagName = box.querySelector('.k3d-tag-project');
    this.prev = box.querySelector('.kx-prev'); this.next = box.querySelector('.kx-next');
    this.gl = webglOK();
    if (this.gl) {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.15;
      this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.domElement.className = 'kx-3d'; this.renderer.domElement.setAttribute('aria-hidden', 'true');
      this.planCanvas.after(this.renderer.domElement);
      this.camera = new THREE.PerspectiveCamera(34, 2, .05, 60);
    }
    this.time = 0; this.target = null; this.cur = 0;
    this.prev?.addEventListener('click', () => this.go(this.cur - 1));
    this.next?.addEventListener('click', () => this.go(this.k.people && this.cur === this.stops.length - 1 ? 0 : this.cur + 1));
    new ResizeObserver(() => this.size()).observe(this.view);
    addEventListener('resize', () => this.layoutBoard());
    this.loop = this.loop.bind(this);
  }
  load(k) {
    clearTimeout(this.wait); this.k = k; this.plan = new Plan(k);
    if (this.model) this.model.dispose();
    this.model = this.gl ? new Model(k, this.renderer) : null;
    this.photo.onload = this.render.onload = () => this.frame(this.time);
    this.photo.src = k.photo.src; this.photo.alt = k.photo.alt;
    this.photo.style.objectPosition = k.photo.pos || '50% 50%';
    // a wide people picture shares the rendering's view: where they are trimmed, keep the floor, not the top cabinets
    this.people.style.objectPosition = this.render.style.objectPosition = k.people && k.people.wide ? '50% 92%' : '50% 50%';
    this.photo.classList.toggle('kx-whole', k.photo.fit === 'contain'); this.fill();
    this.tagName.textContent = k.name;
    // stages: five, or six when there is a rendering
    this.stops = (k.render ? R_STOPS : STOPS).slice(); this.names = (k.render ? R_NAMES : NAMES).slice();
    this.photoT = this.stops.at(-1);
    if (k.originalName) this.names[0] = k.originalName;
    // last stage: the finished kitchen with the people it was made for. The page opens on it, and "See the process" goes to stage 1.
    // (Times before 0 fade the people out into the original plan.)
    this.people.removeAttribute('src'); this.people.alt = '';
    if (k.people) {
      this.stops.push(this.photoT + 1.4); this.names.push(k.people.name || 'Their story');
      this.people.fetchPriority = 'high'; this.people.onload = () => this.frame(this.time);
      this.people.src = k.people.src; this.people.alt = k.people.alt;
    }
    if (k.render) { this.render.src = k.render.src; this.render.alt = k.render.alt; } else this.render.removeAttribute('src');
    this.sbtns = [...(k.render ? R_SHORT : SHORT), ...(k.people ? [k.people.name || 'Their story'] : [])].map((t, i) => {
      const b = document.createElement('button'); b.type = 'button';
      const n = document.createElement('span'); n.textContent = i + 1; b.append(n, ' ' + t);
      b.addEventListener('click', () => this.go(i)); return b;
    });
    this.stepsBox.replaceChildren(...this.sbtns);
    // descriptions
    this.descs = k.text.map((t, i) => { const p = document.createElement('p'); p.textContent = t; p.hidden = i > 0; return p; });
    this.descsBox.replaceChildren(...this.descs);
    // materials board, cut from the finished photos
    this.board.innerHTML = '';
    const grid = document.createElement('div'); grid.className = 'kx-board-grid';
    if (k.boardImage) {
      // the owner's own materials board, shown whole
      grid.className = 'kx-board-one';
      const im = document.createElement('img'); im.src = k.boardImage.src; im.alt = k.boardImage.alt; im.width = k.boardImage.w; im.height = k.boardImage.h; im.decoding = 'async';
      grid.append(im);
    } else k.board.forEach((t, i) => {
      const tile = document.createElement('figure'); tile.className = 'kx-tile kx-t' + i;
      tile.style.backgroundImage = `url("${t.src || k.photo.src}")`;
      tile.dataset.crop = JSON.stringify([t.x, t.y, t.w, t.h, t.iw || k.photo.w, t.ih || k.photo.h]);
      const cap = document.createElement('figcaption'); cap.textContent = t.label; tile.append(cap); grid.append(tile);
    });
    const dots = document.createElement('div'); dots.className = 'kx-dots';
    k.dots.forEach(([c, l]) => { const s = document.createElement('span'); s.innerHTML = `<i style="background:${c}"></i>`; s.append(l); dots.append(s); });
    this.board.append(grid, dots);
    this.compare(k.compare);
    const open = k.people ? this.stops.length - 1 : 0;
    this.size(); this.jump(this.stops[open]); this.mark(open);
  }
  // before and after photos of the same view, one sliding over the other
  compare(c) {
    this.cmp?.remove(); this.cmp = null; if (!c) return;
    const el = (t, cl, txt) => { const e = document.createElement(t); if (cl) e.className = cl; if (txt) e.textContent = txt; return e; };
    const pic = (o, cl) => { const i = el('img', cl); i.src = o.src; i.alt = o.alt; i.width = c.w; i.height = c.h; i.draggable = false; return i; };
    const box = el('section', 'ba'), stage = el('div', 'ba-stage'), range = el('input', 'ba-range'), bar = el('span', 'ba-bar');
    box.setAttribute('aria-label', 'Before and after');
    range.type = 'range'; range.min = 0; range.max = 100; range.value = 50; range.setAttribute('aria-label', 'How much of the before photo shows');
    bar.setAttribute('aria-hidden', 'true'); bar.append(el('i', '', '\u2194'));
    stage.append(pic(c.after), pic(c.before, 'ba-before'), el('span', 'ba-tag ba-l', 'Before'), el('span', 'ba-tag ba-r', 'After'), range, bar);
    box.append(el('h2', 'ba-h', 'Before and after'), stage, el('p', 'ba-text', c.text));
    window.baSlider?.(stage); this.box.after(box); this.cmp = box; // the sliding is in site.js
  }
  layoutBoard() {
    for (const tile of this.board.querySelectorAll('.kx-tile')) {
      const [x, y, w, h, iw, ih] = JSON.parse(tile.dataset.crop), tw = tile.clientWidth, th = tile.clientHeight;
      if (!tw || !th) continue;
      const s = Math.max(tw / w, th / h);
      tile.style.backgroundSize = `${iw * s}px ${ih * s}px`;
      tile.style.backgroundPosition = `${-(x * s - (tw - w * s) / 2)}px ${-(y * s - (th - h * s) / 2)}px`;
    }
  }
  size() {
    const r = this.view.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio, 2);
    this.planCanvas.width = Math.round(r.width * dpr); this.planCanvas.height = Math.round(r.height * dpr);
    this.vw = r.width; this.vh = r.height; this.dpr = dpr;
    if (this.renderer) { this.renderer.setSize(r.width, r.height, false); this.camera.aspect = r.width / r.height; this.camera.updateProjectionMatrix(); }
    this.fill(); this.layoutBoard(); this.frame(this.time);
  }
  // side-by-side layout: a picture fills the frame when that trims at most 31% of it, otherwise it is shown whole
  fill() {
    const k = this.k; if (!k || !this.vw) return;
    for (const [img, p] of [[this.photo, k.photo], [this.render, k.render], [this.people, k.people]]) {
      const q = p ? (p.w / p.h) / (this.vw / this.vh) : 0;
      img.classList.toggle('kx-fill', Math.min(q, 1 / q) >= .69);
    }
  }
  // plan-to-screen fit shared by the drawing and the 3D top view
  fit() {
    const k = this.k, W = k.room.w, D = k.room.d, m = WALL_T + 62;
    const bw = W + 2 * m, bh = D + 2 * (k.marginY ? WALL_T + k.marginY : m), s = Math.min(this.vw / bw, this.vh / bh);
    return { s, ox: (this.vw - W * s) / 2, oy: (this.vh - D * s) / 2, bw, bh };
  }
  drawPlan(e, a) {
    const c = this.planCanvas.getContext('2d'), f = this.fit();
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.planCanvas.width, this.planCanvas.height);
    c.setTransform(f.s * this.dpr, 0, 0, f.s * this.dpr, f.ox * this.dpr, f.oy * this.dpr);
    const px = 1 / f.s;
    this.plan.draw(c, px, e, a);
    this.plan.dims(c, px, 1, this.k.sideDimLater ? a : 1);
  }
  camTo(t) {
    const k = this.k, W = k.room.w * S, D = k.room.d * S, f = this.fit();
    const fov = this.camera.fov * Math.PI / 180, hView = this.vh / f.s * S;
    const dist = hView / 2 / Math.tan(fov / 2);
    const top = { pos: new THREE.Vector3(W / 2, dist, D / 2 + .0001), look: new THREE.Vector3(W / 2, 0, D / 2), up: new THREE.Vector3(0, 0, -1) };
    const e = k.eye, eye = { pos: new THREE.Vector3(e.pos[0] * S, e.pos[2] * S, e.pos[1] * S), look: new THREE.Vector3(e.look[0] * S, e.look[2] * S, e.look[1] * S), up: new THREE.Vector3(0, 1, 0) };
    // arc: rise a little and swing round before settling at eye level
    const p = top.pos.clone().lerp(eye.pos, t); p.y += Math.sin(t * Math.PI) * .6;
    this.camera.position.copy(p);
    this.camera.up.copy(top.up.clone().lerp(eye.up, ease(clamp(t * 1.6))).normalize());
    this.camera.lookAt(top.look.clone().lerp(eye.look, t));
    this.camera.fov = 34 + ((k.eye.fov || 50) - 34) * t; this.camera.updateProjectionMatrix();
  }
  frame(T) {
    if (!this.k || !this.vw) return;
    const e = clamp((T - .05) / 1.5), a = clamp((T - 1.6) / 3);
    const glOn = this.model ? clamp((T - 4.6) / .5) : 0;
    this.planCanvas.style.opacity = this.model ? 1 - glOn : (T >= 4.6 ? 1 : 1);
    if (glOn < 1) this.drawPlan(e, a);
    if (this.model) {
      this.renderer.domElement.style.opacity = glOn * (1 - clamp((T - 9.4) / .6));
      const rise = clamp((T - 4.9) / 2), cam = ease(clamp((T - 6.6) / 2.6));
      this.model.setRise(rise); this.model.setFloor(clamp((T - 7.4) / 1.6)); this.camTo(cam);
      if (glOn > 0) this.renderer.render(this.model.scene, this.camera);
    }
    const bIn = clamp((T - 9.4) / .6), bOut = clamp((T - 10.0) / .45);
    this.board.style.opacity = bIn * (1 - bOut); this.board.style.visibility = bIn * (1 - bOut) > 0 ? 'visible' : 'hidden';
    const rIn = this.k.render ? clamp((T - 10.0) / .6) : 0;
    const r = clamp((T - (this.k.render ? 10.6 : 10.0)) / 1.3);
    const rOn = r >= 1 ? 0 : rIn;
    this.render.style.opacity = rOn; this.render.style.visibility = rOn > 0 ? 'visible' : 'hidden';
    this.photo.style.clipPath = r >= 1 ? 'none' : `circle(${ease(r) * 75}% at 50% 55%)`;
    this.photo.style.visibility = r > 0 && this.photo.complete ? 'visible' : 'hidden';
    // wide: the people picture has the rendering's view, so the photo gives way to the empty room first, then the family appears
    const pT = this.k.people ? clamp((T - this.photoT) / 1.4) : 0, wide = this.k.people && this.k.people.wide;
    const story = this.k.people && T < 0 ? ease(clamp(T / STORY_T)) : 0;
    const pIn = story ? (this.people.complete ? story : 0) : !this.people.complete ? 0 : wide ? ease(clamp((pT - .4) / .6)) : ease(pT);
    this.photo.style.opacity = wide ? 1 - ease(clamp(pT / .45)) : 1;
    if (wide && pT > 0) { this.render.style.opacity = 1; this.render.style.visibility = 'visible'; }
    this.people.style.opacity = pIn; this.people.style.visibility = pIn > 0 ? 'visible' : 'hidden';
    if (!this.model) this.planCanvas.style.opacity = 1 - clamp((T - 9.4) / .6);
    if (story) this.planCanvas.style.opacity = 1 - story;
  }
  jump(T) { this.time = T; this.target = null; this.frame(T); }
  // the finished photo stands alone for 5 seconds, then the family appears in it: on to "Their story"
  family() {
    clearTimeout(this.wait);
    if (this.k.people && this.time === this.photoT) this.wait = setTimeout(() => this.go(this.stops.length - 1), 5000);
  }
  go(i) {
    const st = this.stops; clearTimeout(this.wait);
    i = Math.max(0, Math.min(st.length - 1, i));
    // from the story to the start: the family fades into the original plan
    if (!reduce && i === 0 && this.k.people && this.cur === st.length - 1) { this.time = STORY_T; this.target = 0; this.last = performance.now(); requestAnimationFrame(this.loop); this.mark(0); return; }
    if (reduce || i === 0 || i !== this.cur + 1) this.jump(st[i]);
    else { this.time = st[i - 1]; this.target = st[i]; this.last = performance.now(); requestAnimationFrame(this.loop); }
    this.mark(i); if (this.target == null) this.family();
  }
  loop(now) {
    if (this.target == null) return;
    const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
    this.time = Math.min(this.target, this.time + dt);
    this.frame(this.time);
    if (this.time >= this.target) { this.target = null; this.family(); return; }
    requestAnimationFrame(this.loop);
  }
  mark(i) {
    this.cur = i;
    this.sbtns.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
    this.descs.forEach((d, k) => { d.hidden = k !== i; });
    if (this.prev) this.prev.disabled = i === 0;
    if (this.next) {
      const end = i === this.stops.length - 1;
      this.next.disabled = end && !this.k.people; this.next.textContent = end && this.k.people ? 'See the process →' : 'Next stage →';
    }
    const n = document.createElement('b'); n.textContent = `${i + 1}/${this.stops.length}`; this.tagStep.replaceChildren(n, ' ' + this.names[i]);
  }
}

/* ---------- page ---------- */
const box = document.querySelector('.kxx');
if (box) {
  const viewer = new Viewer(box);
  const picks = [...document.querySelectorAll('.kx-pick button')];
  const choose = (id, push) => {
    const k = KITCHENS.find(q => q.id === id) || KITCHENS[0];
    picks.forEach(p => p.setAttribute('aria-pressed', p.dataset.k === k.id ? 'true' : 'false'));
    viewer.load(k);
    if (push) history.replaceState(null, '', '#' + k.id);
  };
  picks.forEach(p => p.addEventListener('click', () => choose(p.dataset.k, true)));
  addEventListener('hashchange', () => choose(location.hash.slice(1)));
  document.fonts?.ready.then(() => viewer.frame(viewer.time));
  choose(location.hash.slice(1));
  // testing: kitchens.html?t=7.5#peninsula shows that moment
  const qt = new URLSearchParams(location.search).get('t');
  if (qt != null) { const T = +qt; viewer.mark(Math.max(0, viewer.stops.filter(s => s <= T).length - 1)); viewer.jump(T); setTimeout(() => viewer.frame(T), 300); }
  // from the stories page: kitchens.html?stage=story#peninsula opens on the story, with the picture in view
  if (new URLSearchParams(location.search).get('stage') === 'story') {
    const top = () => scrollTo({ top: box.getBoundingClientRect().top + scrollY - (innerWidth > 860 ? 94 : 84), behavior: 'instant' });
    // keep the picture in place while the page settles, until the visitor does something
    top();
    const ro = new ResizeObserver(top); ro.observe(document.body);
    let done = false;
    const stop = () => { done = true; ro.disconnect(); };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, stop, { once: true, passive: true }));
    setTimeout(() => { if (!done) top(); stop(); }, 1500);
  }
  box.classList.add('k3d-live');
  window.__kx = viewer;
}
