/* 공룡나라 들판: 공룡 배치·걷기·날기·눈 깜빡임 (학생 화면·교사 크게 띄우기가 같이 씀)
 * 공룡마다 설정값으로 그림을 한 번만 만들고(<img>), 움직일 때는 transform 만 바꿈.
 * © 2026 경남고등학교 수학과 최선지 선생님 · 공룡나라: 보로노이 비늘 공방 (CC BY-NC 4.0)
 */
(function (root) {
  'use strict';
  const Dino = root.Dino;

  // field: position:relative 인 들판 요소. opts.onPick(id) — 공룡을 눌렀을 때
  function mount(field, opts = {}) {
    // 「움직임 줄이기」 기기: 천천히 걷기만(들썩임·날갯짓 없음). 움직이기 켜기/끄기는 기기에 기억
    const gentle = opts.reduce ?? root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let enabled = true;
    try { enabled = root.localStorage.getItem('dino.motion') !== 'off'; } catch (e) { }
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
        enabled = !!on;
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
  root.DinoLand = { mount };
})(window);
