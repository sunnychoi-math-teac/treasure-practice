/* 공룡나라 들판: 공룡 배치·걷기·날기·눈 깜빡임 (학생 화면·교사 크게 띄우기가 같이 씀)
 * 공룡마다 설정값으로 그림을 한 번만 만들고(<img>), 움직일 때는 transform 만 바꿈.
 * © 2026 경남고등학교 수학과 최선지 선생님 · 공룡나라: 보로노이 비늘 공방 (CC BY-NC 4.0)
 */
(function (root) {
  'use strict';
  const Dino = root.Dino;


  // ───────── 공룡나라 배경: 하늘·화산·언덕·옛 식물·잠자리·거북·알 둥지 (1600×1000, 아래 가운데 기준으로 꽉 채움) ─────────
  function cycad(x, y, s, flip) {
    let f = '';
    [-150, -120, -95, -70, -45, -20, 5, 30].forEach((a, i) => {
      f += '<path d="M0,0 Q' + (70 * Math.cos(a * Math.PI / 180)) + ',' + (70 * Math.sin(a * Math.PI / 180) - 30) + ' ' + (120 * Math.cos(a * Math.PI / 180)) + ',' + (120 * Math.sin(a * Math.PI / 180) + 10) + '" stroke="' + (i % 2 ? '#4E9A4A' : '#3F8A3F') + '" stroke-width="16" stroke-linecap="round" fill="none"/>';
    });
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' +
      '<path d="M-14,0 L-10,-150 L10,-150 L14,0 Z" fill="#8A5A3A"/>' +
      '<path d="M-12,-30 H12 M-11,-60 H11 M-11,-90 H11 M-10,-120 H10" stroke="#6E4529" stroke-width="5"/>' +
      '<g transform="translate(0 -150)">' + f + '</g></g>';
  }
  function horsetail(x, y, s) {
    let g = '';
    [-22, -8, 6, 18, 30].forEach((dx, i) => {
      const h = 90 + (i * 37) % 50;
      g += '<path d="M' + dx + ',0 V-' + h + '" stroke="#5E9E3E" stroke-width="7" stroke-linecap="round"/>';
      for (let k = 18; k < h; k += 20) g += '<path d="M' + (dx - 7) + ',-' + k + ' H' + (dx + 7) + '" stroke="#3F7A2E" stroke-width="3"/>';
      g += '<ellipse cx="' + dx + '" cy="-' + (h + 8) + '" rx="5" ry="11" fill="#8A6A3A"/>';
    });
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + g + '</g>';
  }
  function fern(x, y, s, flip) {
    let g = '';
    [-160, -135, -110, -85, -60, -35].forEach((a, i) => {
      const r = 150 - Math.abs(-97 - a) * 0.5, ex = r * Math.cos(a * Math.PI / 180), ey = r * Math.sin(a * Math.PI / 180);
      g += '<path d="M0,0 Q' + (ex * 0.5) + ',' + (ey * 0.9) + ' ' + ex + ',' + ey + '" stroke="' + (i % 2 ? '#4C8F3C' : '#5FA35A') + '" stroke-width="22" stroke-linecap="round" fill="none"/>';
    });
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' + g + '</g>';
  }
  const dragonfly = (cls) => '<g class="dfly ' + cls + '"><g class="wing">' +
    '<ellipse cx="-14" cy="-10" rx="24" ry="7" transform="rotate(-20 -14 -10)" fill="#E8F7FF" fill-opacity=".85" stroke="#7FB6CC" stroke-width="1.5"/>' +
    '<ellipse cx="14" cy="-10" rx="24" ry="7" transform="rotate(20 14 -10)" fill="#E8F7FF" fill-opacity=".85" stroke="#7FB6CC" stroke-width="1.5"/>' +
    '<ellipse cx="-12" cy="2" rx="20" ry="6" transform="rotate(15 -12 2)" fill="#E8F7FF" fill-opacity=".75" stroke="#7FB6CC" stroke-width="1.5"/>' +
    '<ellipse cx="12" cy="2" rx="20" ry="6" transform="rotate(-15 12 2)" fill="#E8F7FF" fill-opacity=".75" stroke="#7FB6CC" stroke-width="1.5"/></g>' +
    '<path d="M0,-16 V34" stroke="#2C6E8F" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-18" r="5" fill="#2C6E8F"/></g>';
  function scenery() {
    return '<svg class="bg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs><linearGradient id="dlSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE2F0"/><stop offset="1" stop-color="#E6F3E6"/></linearGradient></defs>' +
      '<rect width="1600" height="1000" fill="url(#dlSky)"/>' +
      '<circle cx="260" cy="120" r="58" fill="#FFE08A"/>' +
      '<g fill="#fff" opacity=".85"><ellipse cx="560" cy="90" rx="80" ry="22"/><ellipse cx="620" cy="76" rx="50" ry="22"/><ellipse cx="900" cy="140" rx="90" ry="24"/></g>' +
      '<path d="M0,420 L170,300 L320,380 L470,270 L640,390 L790,330 L930,400 L1600,400 L1600,1000 L0,1000 Z" fill="#B6D3C6"/>' +
      // 화산
      '<path d="M1010,440 L1225,178 Q1260,152 1295,178 L1510,440 Z" fill="#8C6A5A"/>' +
      '<path d="M1262,160 Q1280,165 1295,178 L1510,440 L1390,440 Z" fill="#76574A"/>' +
      '<path d="M1226,180 Q1260,162 1294,180 Q1260,196 1226,180 Z" fill="#F2A03C"/>' +
      '<path d="M1252,188 C1242,232 1266,268 1246,320 C1240,350 1252,380 1246,420 L1260,420 C1266,378 1254,350 1262,318 C1280,266 1256,228 1268,190 Z" fill="#F08A2C"/>' +
      '<path d="M1270,190 C1290,230 1300,260 1330,300 L1338,296 C1312,256 1300,226 1282,190 Z" fill="#F2B13C"/>' +
      '<g class="smoke" fill="#EDEAE6"><circle class="puff p1" cx="1262" cy="140" r="24"/><circle class="puff p2" cx="1286" cy="110" r="30"/><circle class="puff p3" cx="1256" cy="74" r="36"/></g>' +
      // 언덕
      '<path d="M0,380 C200,300 400,320 580,360 C780,400 960,290 1180,300 C1360,308 1490,350 1600,330 L1600,1000 L0,1000 Z" fill="#A9D29B"/>' +
      '<path d="M0,560 C260,520 530,550 800,540 C1070,530 1330,510 1600,550 L1600,1000 L0,1000 Z" fill="#8CC07A"/>' +
      '<path d="M0,800 C300,770 600,790 900,780 C1200,770 1400,760 1600,790 L1600,1000 L0,1000 Z" fill="#7DB56B"/>' +
      // 연못과 거북
      '<ellipse cx="330" cy="650" rx="120" ry="26" fill="#7CC3DA"/><ellipse cx="300" cy="645" rx="60" ry="8" fill="#A8DCEB"/>' +
      '<g transform="translate(410 640)"><ellipse cx="0" cy="0" rx="26" ry="14" fill="#6B8E4E" stroke="#3F5A2C" stroke-width="3"/>' +
      '<path d="M-12,-8 L0,0 L12,-8 M0,0 V12" stroke="#3F5A2C" stroke-width="2" fill="none"/><circle cx="30" cy="-2" r="8" fill="#8DB36A" stroke="#3F5A2C" stroke-width="3"/><circle cx="32" cy="-4" r="1.8" fill="#23302A"/></g>' +
      // 식물
      cycad(70, 400, 1.0, false) + cycad(1540, 370, 1.1, true) + cycad(1010, 330, 0.6, false) +
      horsetail(560, 560, 0.8) + horsetail(1360, 545, 0.9) +
      // 알 둥지
      '<g transform="translate(1180 575)"><ellipse cx="0" cy="8" rx="46" ry="12" fill="#B08B5A"/><path d="M-46,6 Q0,26 46,6" stroke="#8A6A3A" stroke-width="5" fill="none"/>' +
      '<ellipse cx="-16" cy="-6" rx="13" ry="17" fill="#FFF6E5" stroke="#C9B48C" stroke-width="2"/><ellipse cx="12" cy="-8" rx="13" ry="17" fill="#F4F8E2" stroke="#C9B48C" stroke-width="2"/>' +
      '<circle cx="-20" cy="-10" r="2.5" fill="#E9C27C"/><circle cx="8" cy="-14" r="2.5" fill="#9CC37A"/><circle cx="16" cy="-2" r="2" fill="#9CC37A"/></g>' +
      // 앞쪽 고사리
      fern(40, 1000, 1.2, false) + fern(1560, 1000, 1.2, true) +
      // 잠자리
      '<g transform="translate(520 230)">' + dragonfly('f1') + '</g><g transform="translate(1000 300) scale(.8)">' + dragonfly('f2') + '</g>' +
      '</svg>';
  }
  const SCENE_CSS = '.smoke .puff{transform-box:fill-box;transform-origin:center;animation:dlPuff 6s ease-in-out infinite}' +
    '.smoke .p2{animation-delay:-2s}.smoke .p3{animation-delay:-4s}' +
    '@keyframes dlPuff{0%{transform:translateY(20px) scale(.6);opacity:0}25%{opacity:.95}100%{transform:translateY(-60px) scale(1.4);opacity:0}}' +
    '.dfly{animation:dlFly 14s ease-in-out infinite}.dfly.f2{animation-duration:18s;animation-direction:reverse}' +
    '.dfly .wing{transform-box:fill-box;transform-origin:center;animation:dlWing .18s linear infinite alternate}' +
    '@keyframes dlFly{0%{transform:translate(0,0)}25%{transform:translate(160px,-40px)}50%{transform:translate(320px,10px)}75%{transform:translate(140px,50px)}100%{transform:translate(0,0)}}' +
    '@keyframes dlWing{from{transform:scaleY(1)}to{transform:scaleY(.55)}}' +
    '.still .smoke .puff,.still .dfly,.still .dfly .wing{animation-play-state:paused}' +
    '@media (prefers-reduced-motion:reduce){.dfly .wing{animation:none}}';

  // field: position:relative 인 들판 요소. opts.onPick(id) — 공룡을 눌렀을 때
  function mount(field, opts = {}) {
    // 「움직임 줄이기」 기기: 천천히 걷기만(들썩임·날갯짓 없음). 움직이기 켜기/끄기는 기기에 기억
    const gentle = opts.reduce ?? root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let enabled = true;
    try { enabled = root.localStorage.getItem('dino.motion') !== 'off'; } catch (e) { }
    if (opts.scenery !== false) {
      const old = field.querySelector('svg.bg'); if (old) old.remove();
      field.insertAdjacentHTML('afterbegin', scenery());
      if (!document.getElementById('dlSceneCss')) { const st = document.createElement('style'); st.id = 'dlSceneCss'; st.textContent = SCENE_CSS; document.head.appendChild(st); }
    }
    const box = document.createElement('div');
    field.appendChild(box);
    const actors = new Map();
    let items = [], selId = null, loop = 0, lastT = 0, running = false, wanted = false;

    const imgUrl = (sent, id, closed) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Dino.svgString(sent, { uid: 'a' + id + (closed ? 'c' : ''), closed }));

    function layout() {
      const W = field.clientWidth, H = field.clientHeight;
      const L = Dino.layoutLand(items.map(d => ({ id: d.id, kind: d.sent.kind, no: d.order != null ? d.order : String(d.id) })), W, H);
      const seen = new Set();
      L.forEach((pos, z) => {
        const d = items.find(x => x.id === pos.id); seen.add(pos.id);
        let a = actors.get(pos.id);
        if (!a) {
          const el = document.createElement('button');
          el.type = 'button'; el.className = 'dz';
          el.innerHTML = '<img alt=""><span class="tag"></span>';
          el.onclick = () => opts.onPick && opts.onPick(pos.id);
          box.appendChild(el);
          a = { el, img: el.querySelector('img'), tag: el.querySelector('.tag'), x: pos.x, dir: pos.flip ? -1 : 1, pause: 0, blink: 2 + Math.random() * 5, closed: false, phase: Math.random() * 6.28, key: '' };
          actors.set(pos.id, a);
        }
        const key = JSON.stringify(d.sent);
        if (a.key !== key) { a.open = imgUrl(d.sent, pos.id, false); a.shut = imgUrl(d.sent, pos.id, true); a.img.src = a.open; a.closed = false; a.key = key; }
        Object.assign(a, { y: pos.y, w: pos.w, h: pos.h, minX: pos.minX, maxX: pos.maxX, fly: pos.lane === 'sky' });
        a.x = Math.max(a.minX, Math.min(a.maxX, a.x));
        a.el.style.width = pos.w + 'px'; a.el.style.zIndex = 10 + z;
        a.el.classList.toggle('me', !!d.me);
        a.tag.textContent = d.tag || '';
        a.tag.classList.toggle('hidden', !d.tag);
        a.tag.style.fontSize = Math.max(11, Math.min(16, pos.w / 16)) + 'px';
        a.el.setAttribute('aria-label', d.aria || d.tag || '공룡');
        a.el.classList.toggle('sel', selId === pos.id);
        paint(a, performance.now() / 1000);
      });
      for (const [id, a] of actors) if (!seen.has(id)) { a.el.remove(); actors.delete(id); }
    }
    function paint(a, t) {
      let y = a.y, sy = 1;
      const still = !enabled || a === actors.get(selId);
      if (!still && !gentle) {
        if (a.fly) { y = a.y + Math.sin(t * 1.3 + a.phase) * a.h * 0.08; sy = 1 - 0.12 * (0.5 + 0.5 * Math.sin(t * 7 + a.phase)); }
        else if (a.pause <= 0) y = a.y - Math.abs(Math.sin(t * 6 + a.phase)) * a.h * 0.025;
      }
      a.el.style.transform = 'translate(' + a.x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      a.img.style.transform = 'scale(' + (a.dir < 0 ? -1 : 1) + ',' + sy.toFixed(3) + ')';
    }
    function tick(now) {
      const t = now / 1000, dt = Math.min(0.05, lastT ? t - lastT : 0); lastT = t;
      const W = field.clientWidth;
      for (const a of actors.values()) {
        if (a !== actors.get(selId)) {
          const speed = W * 0.011 * (a.fly ? 1.6 : 1) * (a.w / (W * 0.14)) * (gentle ? 0.6 : 1);   // 걷기: 들판 너비의 약 1%/초 (큰 공룡이 조금 빠름)
          if (a.pause > 0) a.pause -= dt;
          else {
            a.x += a.dir * speed * dt;
            if (a.x <= a.minX) { a.x = a.minX; a.dir = 1; } else if (a.x >= a.maxX) { a.x = a.maxX; a.dir = -1; }
            if (Math.random() < dt * 0.12) { if (!a.fly && Math.random() < 0.5) a.pause = 1 + Math.random() * 2; else a.dir *= -1; }
          }
          a.blink -= dt;
          if (a.blink <= 0) {
            a.closed = !a.closed; a.img.src = a.closed ? a.shut : a.open;
            a.blink = a.closed ? 0.16 : 3 + Math.random() * 5;
          }
        }
        paint(a, t);
      }
      loop = requestAnimationFrame(tick);
    }
    field.classList.toggle('still', !enabled);
    const onResize = () => layout();
    root.addEventListener('resize', onResize);

    return {
      set(list) { items = list; layout(); },
      select(id) {
        selId = id;
        for (const [k, a] of actors) {
          a.el.classList.toggle('sel', k === id);
          if (k === id && a.closed) { a.closed = false; a.img.src = a.open; }
        }
      },
      start() { wanted = true; if (running || !enabled) return; running = true; lastT = 0; loop = requestAnimationFrame(tick); },
      stop() { wanted = false; running = false; cancelAnimationFrame(loop); },
      setMotion(on) {
        enabled = !!on; field.classList.toggle('still', !enabled);
        try { root.localStorage.setItem('dino.motion', enabled ? 'on' : 'off'); } catch (e) { }
        if (!enabled) {
          running = false; cancelAnimationFrame(loop);
          for (const a of actors.values()) { if (a.closed) { a.closed = false; a.img.src = a.open; } paint(a, 0); }
        } else if (wanted) { this.start(); }
      },
      get motion() { return enabled; },
      relayout: layout,
      destroy() { this.stop(); root.removeEventListener('resize', onResize); box.remove(); actors.clear(); },
      get count() { return actors.size; }
    };
  }
  root.DinoLand = { mount, scenery };
})(window);
