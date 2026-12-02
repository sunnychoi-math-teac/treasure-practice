// node --test activities/dino-skin/*.test.js
const test = require('node:test');
const assert = require('node:assert');
const Dino = require('./dino.js');

test('공룡 5종이 있고 각자 몸 안 점이 있다', () => {
  assert.deepStrictEqual(Object.keys(Dino.KINDS), ['neck', 'horn', 'spike', 'stomp', 'wing']);
  for (const k of Object.keys(Dino.KINDS)) {
    const K = Dino.KINDS[k];
    assert.ok(K.label && K.parts.length > 0, k);
    assert.ok(Dino.insideBody(k, K.eye[0] - 20, K.eye[1] + 8) || Dino.insideBody(k, 300, 230), k + ' 몸 안 점');
    assert.strictEqual(Dino.insideBody(k, 5, 5), false, k + ' 모서리는 몸 밖');
  }
  assert.strictEqual(Dino.KINDS.wing.fly, true);
});

test('씨앗 0개: 비늘 없음, 1개: 그림판 전체가 한 비늘', () => {
  assert.strictEqual(Dino.voronoi([]).cells.length, 0);
  const v = Dino.voronoi([[300, 200, '#D9453B']]);
  assert.strictEqual(v.cells.length, 1);
  const xs = v.cells[0].poly.map(p => p[0]);
  assert.ok(Math.min(...xs) <= 0 && Math.max(...xs) >= 600);
  assert.deepStrictEqual(v.pairs, []);
});

test('씨앗 2개: 경계는 수직이등분선 x=300', () => {
  const v = Dino.voronoi([[200, 200, '#000000'], [400, 200, '#FFFFFF']]);
  assert.strictEqual(v.cells.length, 2);
  const left = v.cells.find(c => c.i === 0);
  assert.ok(left.poly.every(p => p[0] <= 300 + 1e-6));
  assert.ok(left.poly.some(p => Math.abs(p[0] - 300) < 1e-6));
  assert.deepStrictEqual(v.pairs, [[0, 1]]);
});

test('같은 자리 씨앗 두 개(옮기기 중 겹침)에도 죽지 않는다', () => {
  const v = Dino.voronoi([[300, 200, '#000000'], [300, 200, '#111111'], [100, 100, '#222222']]);
  assert.ok(v.cells.length >= 2);
});

test('격자 씨앗의 이웃 쌍은 대략 3n 미만', () => {
  const s = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) s.push([50 + i * 100 + (j % 2) * 30, 50 + j * 100, '#000000']);
  const v = Dino.voronoi(s);
  assert.strictEqual(v.cells.length, 24);
  assert.ok(v.pairs.length >= 24 && v.pairs.length < 72);
});

test('씨앗 20개로 시작: 20개, 모두 몸 안, 서로 16 이상, 물감 색', () => {
  for (const k of Object.keys(Dino.KINDS)) {
    const s = Dino.twentySeeds(k, 7);
    assert.strictEqual(s.length, 20, k);
    for (const p of s) { assert.ok(Dino.insideBody(k, p[0], p[1]), k); assert.ok(Dino.PAINT.includes(p[2])); }
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++)
      assert.ok(Math.hypot(s[i][0] - s[j][0], s[i][1] - s[j][1]) >= Dino.MIN_GAP, k);
  }
  assert.deepStrictEqual(Dino.twentySeeds('neck', 3), Dino.twentySeeds('neck', 3));
});

test('canPlace: 몸 밖·너무 가까움·150개 초과를 막는다', () => {
  const K = Dino.KINDS.neck;
  assert.deepStrictEqual(Dino.canPlace('neck', [], 5, 5), { ok: false, code: 'outside' });
  assert.deepStrictEqual(Dino.canPlace('neck', [[290, 225, '#000000']], 295, 228), { ok: false, code: 'near' });
  assert.deepStrictEqual(Dino.canPlace('neck', [], 290, 225), { ok: true });
  const many = Array.from({ length: Dino.MAX_SEEDS }, () => [0, 0, '#000000']);
  assert.strictEqual(Dino.canPlace('neck', many, 290, 225).code, 'full');
  assert.ok(K);
});

test('이름 가리기는 탈출 순위와 같은 규칙', () => {
  assert.strictEqual(Dino.maskName('김하윤'), '김*윤');
  assert.strictEqual(Dino.maskName('남궁민수'), '남**수');
  assert.strictEqual(Dino.maskName('김하'), '김*');
  assert.strictEqual(Dino.maskName('김'), '김');
});

test('svgString: 독립 SVG, 씨앗마다 비늘 하나, 색이 들어간다', () => {
  const d = { kind: 'horn', seeds: [[270, 235, '#D9453B'], [330, 230, '#3B6FC4'], [200, 250, '#F2C230']], gap: 3, gapColor: '#23302A', ext: 3 };
  const svg = Dino.svgString(d, { uid: 't1' });
  assert.ok(svg.startsWith('<svg') && svg.includes('xmlns="http://www.w3.org/2000/svg"'));
  assert.strictEqual((svg.match(/class="cell"/g) || []).length, 3);
  for (const c of ['#D9453B', '#3B6FC4', '#F2C230']) assert.ok(svg.includes(c), c);
  const empty = Dino.svgString({ kind: 'wing', seeds: [], gap: 3, gapColor: '#5A3E2B', ext: 0 }, { uid: 't2' });
  assert.ok(empty.includes('#5A3E2B'));
  assert.ok(!Dino.svgString({ kind: 'neck', seeds: [[1, 1, '"><script>']], gap: 3, gapColor: '#000', ext: 0 }, { uid: 'x' }).includes('<script'));
});

test('공룡나라 배치: 40마리도 모두 화면 안, 익룡은 하늘 줄', () => {
  const W = 1600, H = 1000;
  const list = Array.from({ length: 40 }, (_, i) => ({ id: 100 + i, kind: i % 5 === 4 ? 'wing' : 'neck', no: String(1301 + i) }));
  const L = Dino.layoutLand(list, W, H);
  assert.strictEqual(L.length, 40);
  for (const a of L) {
    assert.ok(a.x >= 0 && a.x + a.w <= W + 0.5, 'x');
    assert.ok(a.y >= 0 && a.y + a.h <= H + 0.5, 'y');
    assert.ok(a.minX >= 0 && a.maxX + a.w <= W + 0.5);
  }
  assert.ok(L.filter(a => a.lane === 'sky').length === 8);
  const near = L.filter(a => a.lane === 'near'), far = L.filter(a => a.lane === 'far');
  const avg = xs => xs.reduce((s, a) => s + a.w, 0) / xs.length;
  assert.ok(avg(near) > avg(far) * 1.4);
  assert.deepStrictEqual(Dino.layoutLand(list, W, H), L);
  const few = Dino.layoutLand(list.slice(0, 10), W, H), small = L.find(a => a.id === 100);
  assert.ok(few.find(a => a.id === 100).w >= small.w);
});

test('저장된 좌표가 문자열이어도 숫자로 계산한다(조작된 기록 대비)', () => {
  const a = Dino.svgString({ kind: 'neck', seeds: [[290, 225, '#D9453B'], [200, 250, '#3B6FC4']], gap: 3, gapColor: '#23302A', ext: 0 }, { uid: 'n' });
  const b = Dino.svgString({ kind: 'neck', seeds: [['290', '225', '#D9453B'], ['200', '250', '#3B6FC4']], gap: 3, gapColor: '#23302A', ext: 0 }, { uid: 'n' });
  assert.strictEqual(b, a);
});
