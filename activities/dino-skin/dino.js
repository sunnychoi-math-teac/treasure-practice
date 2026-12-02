/* 공룡나라: 보로노이 비늘 공방 — 계산·그리기 (학생 화면·공룡나라·교사 현황판이 같이 씀)
 * 그림판 좌표는 600×400. 씨앗 = [x, y, '#색'].
 * © 2026 경남고등학교 수학과 최선지 선생님 · 공룡나라: 보로노이 비늘 공방 (CC BY-NC 4.0)
 */
(function (root) {
  'use strict';
  const W = 600, H = 400;
  const MIN_GAP = 16, MAX_SEEDS = 150, MIN_SEND = 3;
  const INK = '#23302A';
  const PAINT = ['#D9453B', '#E9822C', '#F2C230', '#8BC34A', '#3F9B5B', '#4FB3E0', '#3B6FC4', '#7E57C2', '#E46A9B', '#8A5A3A'];
  const PAINT_NAMES = ['빨강', '주황', '노랑', '연두', '초록', '하늘', '파랑', '보라', '분홍', '갈색'];
  const GAPS = ['#23302A', '#5A3E2B', '#1E3A5F', '#F4EBD9', '#FFFFFF', '#8A8F8C'];

  // ───────── 공룡 모양: {e:[cx,cy,rx,ry]} 타원, {r:[x,y,w,h,rad]} 둥근 사각형, {d:'M…'} 경로(M L H V C Q Z, 절대 좌표) ─────────
  const E = (cx, cy, rx, ry) => ({ e: [cx, cy, rx, ry] });
  const R = (x, y, w, h, r) => ({ r: [x, y, w, h, r] });
  const P = (d) => ({ d });
  function plates() {
    const out = [], cx = 290, cy = 245, rx = 165, ry = 78;
    [[150, 46], [196, 62], [244, 74], [292, 76], [340, 66], [386, 50]].forEach(([x, h]) => {
      const xc = x + 21, top = Math.round(cy - ry * Math.sqrt(Math.max(0, 1 - ((xc - cx) / rx) ** 2)) + 14);
      out.push(P('M' + x + ',' + top + ' L' + (x + 21) + ',' + (top - h) + ' L' + (x + 42) + ',' + top + ' Z'));
    });
    return out;
  }
  const KINDS = {
    neck: { label: '목긴이', desc: '목이 길쭉한 공룡', eye: [516, 80], parts: [E(290, 225, 150, 82), P('M370,190 C405,150 430,100 455,78 C470,64 500,56 528,60 C552,64 556,88 536,98 C515,108 492,110 478,122 C455,145 445,190 440,240 L380,250 Z'), P('M175,200 C120,210 70,240 18,300 C30,304 90,280 190,262 Z'), R(190, 260, 42, 110, 14), R(250, 272, 42, 100, 14), R(330, 272, 42, 100, 14), R(388, 260, 42, 110, 14)] },
    horn: { label: '뿔뿔이', desc: '뿔과 목도리가 있는 공룡', eye: [492, 202], parts: [E(270, 235, 160, 92), E(428, 172, 72, 80), P('M455,180 L520,108 L480,196 Z'), P('M498,176 L552,116 L512,194 Z'), P('M538,206 L590,186 L546,230 Z'), E(480, 218, 74, 48), P('M125,215 C80,225 40,248 12,278 C55,280 95,268 135,262 Z'), R(165, 280, 48, 92, 16), R(230, 290, 48, 82, 16), R(320, 290, 48, 82, 16), R(382, 280, 48, 92, 16)] },
    spike: { label: '삐죽이', desc: '등에 판이 솟은 공룡', eye: [538, 266], parts: [E(290, 245, 165, 78)].concat(plates(), [P('M430,228 C470,224 502,238 530,248 C562,258 572,280 548,291 C520,299 480,291 440,286 Z'), P('M135,235 C90,240 50,250 15,262 C50,272 95,272 140,268 Z'), P('M28,258 L8,222 L46,254 Z'), P('M58,262 L44,226 L74,258 Z'), R(185, 282, 44, 94, 14), R(245, 290, 44, 86, 14), R(330, 290, 44, 86, 14), R(385, 282, 44, 94, 14)]) },
    stomp: { label: '쿵쿵이', desc: '두 발로 걷는 공룡', eye: [500, 96], parts: [P('M120,250 C150,180 230,140 320,150 C390,158 420,200 410,250 C400,300 340,320 270,315 C210,310 160,290 120,250 Z'), P('M140,230 C100,225 50,215 10,190 C40,240 90,270 150,280 Z'), P('M350,170 C360,110 400,60 470,55 C530,52 575,75 580,105 C585,135 560,150 520,155 L470,160 C450,190 420,215 395,230 Z'), P('M462,160 L556,156 C560,172 540,186 505,186 L452,182 Z'), P('M388,214 C410,220 426,236 422,252 L408,252 C406,242 398,234 382,232 Z'), R(228, 276, 52, 100, 16), R(310, 276, 52, 100, 16), E(258, 376, 42, 14), E(340, 376, 42, 14)] },
    wing: { label: '날개 공룡', desc: '하늘을 나는 익룡', fly: true, eye: [458, 188], parts: [P('M300,196 C250,140 170,92 30,66 C80,118 130,168 160,214 C200,228 255,230 300,228 Z'), P('M318,192 C360,140 425,96 548,58 C506,112 452,164 412,212 C380,222 345,222 318,222 Z'), E(305, 212, 74, 34), P('M352,198 C385,176 420,170 468,176 L568,192 L470,206 C438,212 400,218 360,228 Z'), P('M418,180 L372,116 L446,176 Z'), P('M238,206 L178,222 L238,226 Z'), R(282, 236, 12, 46, 5), R(312, 236, 12, 46, 5)] }
  };
  KINDS.neck.fly = KINDS.horn.fly = KINDS.spike.fly = KINDS.stomp.fly = false;

  function partD(p) {
    if (p.d) return p.d;
    if (p.e) { const [cx, cy, rx, ry] = p.e; return 'M' + (cx - rx) + ',' + cy + ' A' + rx + ',' + ry + ' 0 1,0 ' + (cx + rx) + ',' + cy + ' A' + rx + ',' + ry + ' 0 1,0 ' + (cx - rx) + ',' + cy + ' Z'; }
    const [x, y, w, h, r] = p.r;
    return 'M' + (x + r) + ',' + y + ' H' + (x + w - r) + ' Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + ' V' + (y + h - r) + ' Q' + (x + w) + ',' + (y + h) + ' ' + (x + w - r) + ',' + (y + h) + ' H' + (x + r) + ' Q' + x + ',' + (y + h) + ' ' + x + ',' + (y + h - r) + ' V' + (y + r) + ' Q' + x + ',' + y + ' ' + (x + r) + ',' + y + ' Z';
  }
  // 경로를 꺾은선으로 펴기(몸 안 판정용)
  function partPoly(p) {
    if (p.e) { const [cx, cy, rx, ry] = p.e, out = []; for (let k = 0; k < 48; k++) { const t = k / 48 * 2 * Math.PI; out.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return out; }
    const tok = partD(p).match(/[MLHVCQZ]|-?[\d.]+/g), out = [];
    let i = 0, cur = [0, 0], cmd = '';
    const num = () => +tok[i++];
    while (i < tok.length) {
      if (/[MLHVCQZ]/.test(tok[i])) cmd = tok[i++];
      if (cmd === 'Z') continue;
      if (cmd === 'M' || cmd === 'L') { cur = [num(), num()]; out.push(cur); }
      else if (cmd === 'H') { cur = [num(), cur[1]]; out.push(cur); }
      else if (cmd === 'V') { cur = [cur[0], num()]; out.push(cur); }
      else if (cmd === 'C' || cmd === 'Q') {
        const pts = cmd === 'C' ? [cur, [num(), num()], [num(), num()], [num(), num()]] : [cur, [num(), num()], [num(), num()]];
        for (let k = 1; k <= 8; k++) {
          const t = k / 8, u = 1 - t;
          const b = cmd === 'C' ? [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] : [u * u, 2 * u * t, t * t];
          out.push([b.reduce((s, w, j) => s + w * pts[j][0], 0), b.reduce((s, w, j) => s + w * pts[j][1], 0)]);
        }
        cur = pts[pts.length - 1];
      }
    }
    return out;
  }
  const POLY_CACHE = {};
  function bodyPolys(kind) { return POLY_CACHE[kind] || (POLY_CACHE[kind] = (KINDS[kind] || KINDS.neck).parts.map(partPoly)); }
  function inPoly(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function insideBody(kind, x, y) { return bodyPolys(kind).some(p => inPoly(p, x, y)); }

  function canPlace(kind, seeds, x, y, skip) {
    if (!insideBody(kind, x, y)) return { ok: false, code: 'outside' };
    if (seeds.length >= MAX_SEEDS) return { ok: false, code: 'full' };
    if (seeds.some((s, i) => i !== skip && Math.hypot(s[0] - x, s[1] - y) < MIN_GAP)) return { ok: false, code: 'near' };
    return { ok: true };
  }

  // ───────── 보로노이: 그림판 사각형을 이웃 씨앗들의 수직이등분선으로 차례로 자름 ─────────
  function clipHalf(poly, a, b) {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1];
    const f = (p) => (p[0] - mx) * nx + (p[1] - my) * ny, out = [];
    for (let k = 0; k < poly.length; k++) {
      const A = poly[k], B = poly[(k + 1) % poly.length], fa = f(A), fb = f(B);
      if (fa <= 0) out.push(A);
      if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { const t = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
    }
    return out;
  }
  function voronoi(seeds) {
    const cells = [], pairs = [], pad = 40;
    seeds.forEach((a, i) => {
      let poly = [[-pad, -pad], [W + pad, -pad], [W + pad, H + pad], [-pad, H + pad]];
      const order = [];
      seeds.forEach((b, j) => { if (j !== i) order.push({ j, d: (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 }); });
      order.sort((u, v) => u.d - v.d || u.j - v.j);
      const used = [];
      for (const o of order) {
        if (o.d < 1e-6) { if (o.j < i) { poly = []; break; } continue; }   // 같은 자리: 앞 씨앗이 차지
        let R2 = 0; for (const p of poly) R2 = Math.max(R2, (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2);
        if (o.d > 4 * R2) break;
        poly = clipHalf(poly, a, seeds[o.j]); used.push(o.j);
        if (poly.length < 3) break;
      }
      if (poly.length < 3) return;
      for (const j of used) {
        if (j < i) continue;
        const b = seeds[j], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], L = Math.hypot(nx, ny);
        let on = 0; for (const p of poly) if (Math.abs(((p[0] - mx) * nx + (p[1] - my) * ny) / L) < 0.01) on++;
        if (on >= 2) pairs.push([i, j]);
      }
      cells.push({ i, poly });
    });
    return { cells, pairs };
  }

  // ───────── 색·모양 ─────────
  const safeColor = (c) => (typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c)) ? c : '#8A8F8C';
  function shade(hex, k) {
    const v = parseInt(safeColor(hex).slice(1), 16);
    return '#' + [16, 8, 0].map(s => Math.max(0, Math.min(255, Math.round(((v >> s) & 255) * k))).toString(16).padStart(2, '0')).join('');
  }
  // 비늘을 무게중심 쪽으로 줄여 틈을 만듦
  function cellPolys(seeds, gap) {
    const { cells } = voronoi(seeds);
    return cells.map(c => {
      const n = c.poly.length; let cx = 0, cy = 0;
      c.poly.forEach(p => { cx += p[0]; cy += p[1]; }); cx /= n; cy /= n;
      let ra = 0; c.poly.forEach(p => { ra += Math.hypot(p[0] - cx, p[1] - cy); }); ra /= n;
      const s = Math.max(0.15, 1 - (+gap || 0) / Math.max(ra, 1));
      const pts = c.poly.map(p => (cx + (p[0] - cx) * s).toFixed(1) + ',' + (cy + (p[1] - cy) * s).toFixed(1)).join(' ');
      const color = safeColor(seeds[c.i][2]);
      return { i: c.i, pts, color, dark: shade(color, 0.55) };
    });
  }

  // 독립 SVG 문자열(공룡나라·현황판 그림용). d = {kind, seeds, gap, gapColor, ext}
  function svgString(d, opt = {}) {
    const K = KINDS[d.kind] || KINDS.neck, uid = String(opt.uid || 'd').replace(/[^\w-]/g, '');
    const parts = K.parts.map(partD);
    const seeds = (Array.isArray(d.seeds) ? d.seeds : []).filter(s => Array.isArray(s) && isFinite(s[0]) && isFinite(s[1])).slice(0, MAX_SEEDS).map(s => [+s[0], +s[1], s[2]]);
    const cells = cellPolys(seeds, d.gap), ext = Math.max(0, Math.min(8, +d.ext || 0));
    const gc = safeColor(d.gapColor);
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="' + (opt.width || 600) + '" height="' + (opt.height || 400) + '">';
    s += '<defs><clipPath id="c' + uid + '">' + parts.map(p => '<path d="' + p + '"/>').join('') + '</clipPath></defs>';
    if (opt.shadow !== false) s += '<ellipse cx="300" cy="390" rx="220" ry="9" fill="#23302A" fill-opacity=".14"/>';
    s += '<g fill="' + INK + '" stroke="' + INK + '" stroke-width="10" stroke-linejoin="round">' + parts.map(p => '<path d="' + p + '"/>').join('') + '</g>';
    s += '<g fill="' + gc + '">' + parts.map(p => '<path d="' + p + '"/>').join('') + '</g>';
    s += '<g clip-path="url(#c' + uid + ')">';
    if (ext > 0) s += '<g transform="translate(0 ' + ext + ')">' + cells.map(c => '<polygon points="' + c.pts + '" fill="' + c.dark + '"/>').join('') + '</g>';
    s += cells.map(c => '<polygon class="cell" points="' + c.pts + '" fill="' + c.color + '"/>').join('');
    s += '</g>';
    if (opt.eye !== false) s += eyeSvg(d.kind, opt.closed);
    return s + '</svg>';
  }
  function eyeSvg(kind, closed) {
    const [x, y] = (KINDS[kind] || KINDS.neck).eye;
    if (closed) return '<path d="M' + (x - 11) + ',' + y + ' Q' + x + ',' + (y + 7) + ' ' + (x + 11) + ',' + y + '" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
    return '<circle cx="' + x + '" cy="' + y + '" r="12" fill="#FFFFFF" stroke="' + INK + '" stroke-width="4"/><circle cx="' + (x + 3) + '" cy="' + y + '" r="5.5" fill="' + INK + '"/>';
  }

  // ───────── 씨앗 20개로 시작 ─────────
  function hash(str) { let h = 2166136261; str = String(str); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function rng(seed) { let s = (Math.floor(seed * 4294967296) >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function twentySeeds(kind, seedNum, n = 20) {
    const r = rng(hash(kind + ':' + seedNum)), polys = bodyPolys(kind), out = [];
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    polys.flat().forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    for (let want = 48; want >= MIN_GAP && out.length < n; want -= 4) {
      for (let t = 0; t < 4000 && out.length < n; t++) {
        const x = Math.round((x0 + r() * (x1 - x0)) * 10) / 10, y = Math.round((y0 + r() * (y1 - y0)) * 10) / 10;
        if (!insideBody(kind, x, y)) continue;
        if (out.some(s => Math.hypot(s[0] - x, s[1] - y) < want)) continue;
        out.push([x, y, PAINT[Math.floor(r() * PAINT.length)]]);
      }
    }
    return out;
  }

  // ───────── 이름 가리기(탈출 순위 land_fe_rank와 같은 규칙) ─────────
  function maskName(name) {
    const a = Array.from(String(name || ''));
    if (a.length <= 1) return a.join('');
    if (a.length === 2) return a[0] + '*';
    return a[0] + '*'.repeat(a.length - 2) + a[a.length - 1];
  }

  // ───────── 공룡나라 배치: 하늘 / 멀리 / 가운데 / 가까이 ─────────
  const LANES = { sky: 0.6, far: 0.55, mid: 0.75, near: 1.0 };
  const FOOT = { far: 0.50, mid: 0.71, near: 0.97 };
  const GROUND_CYCLE = ['far', 'mid', 'near', 'far', 'mid'];
  function layoutLand(list, w, h) {
    const n = list.length, shrink = n > 32 ? Math.sqrt(32 / n) : 1, bw = w * 0.18 * shrink;
    const sorted = list.slice().sort((a, b) => String(a.no).localeCompare(String(b.no)) || (a.id > b.id ? 1 : -1));
    let g = 0;
    const lanes = sorted.map(item => (KINDS[item.kind] || {}).fly ? 'sky' : GROUND_CYCLE[g++ % GROUND_CYCLE.length]);
    const total = {}, slot = {};
    lanes.forEach(l => { total[l] = (total[l] || 0) + 1; });
    return sorted.map((item, idx) => {
      const lane = lanes[idx], fly = lane === 'sky', k = slot[lane] = (slot[lane] || 0) + 1;
      const wd = bw * LANES[lane] * (0.85 + 0.3 * hash(item.id + 's')), ht = wd * 2 / 3;
      let y = fly ? h * 0.03 + hash(item.id + 'y') * Math.max(0, h * 0.30 - ht) : h * FOOT[lane] - ht;
      y = Math.max(0, Math.min(h - ht, y));
      const maxX = Math.max(0, w - wd);
      const x = Math.max(0, Math.min(maxX, ((k - 0.5 + (hash(item.id + 'x') - 0.5) * 0.6) / total[lane]) * w - wd / 2));
      return { id: item.id, lane, x, y, w: wd, h: ht, flip: hash(item.id + 'f') < 0.5, minX: 0, maxX };
    }).sort((a, b) => (a.y + a.h) - (b.y + b.h));
  }

  const Dino = { W, H, MIN_GAP, MAX_SEEDS, MIN_SEND, INK, PAINT, PAINT_NAMES, GAPS, KINDS, partD, insideBody, canPlace, voronoi, cellPolys, svgString, eyeSvg, twentySeeds, maskName, layoutLand, hash, safeColor };
  if (typeof module !== 'undefined' && module.exports) module.exports = Dino; else root.Dino = Dino;
})(typeof window !== 'undefined' ? window : globalThis);
