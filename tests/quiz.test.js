const test = require("node:test");
const assert = require("node:assert/strict");
const MB = require("../js/core.js");
require("../js/quiz.js");
for (const f of ["units", "math1", "math2", "science", "korean_ex", "korean", "english", "music", "proofread"]) require(`../data/${f}.js`);

test("짧은 기호와 예문이 3~5개씩 묶여 연습 문제 수가 줄어든다", () => {
  const m01 = MB.units.find((u) => u.id === "m01");
  const k01 = MB.units.find((u) => u.id === "k01");
  const mPacked = MB.packProblems(m01);
  const kPacked = MB.packProblems(k01);
  assert.ok(mPacked.length < m01.problems.length * 0.65, `m01 압축 부족: ${mPacked.length} / ${m01.problems.length}`);
  assert.ok(kPacked.length < k01.problems.length * 0.5, `k01 압축 부족: ${kPacked.length} / ${k01.problems.length}`);
  // 원본 문제는 건드리지 않는다
  assert.equal(m01.problems.length, 43);
  assert.equal(k01.problems.length, 71);
  // 묶인 문제의 점자가 모두 유효하고 빈칸으로 이어져 있다
  for (const u of MB.units) {
    const packed = MB.packProblems(u);
    assert.equal(new Set(packed.map((p) => p.id)).size, packed.length, u.id);
    for (const p of packed) assert.ok(MB.toCells(p.braille).length > 0, p.id);
  }
});

test("숫자 5,700,000의 4지선다 보기는 모두 비슷한 숫자 형태다", () => {
  const m01 = MB.units.find((u) => u.id === "m01");
  const p = MB.packProblems(m01).find((x) => x.tex.includes("5{,}700{,}000"));
  assert.ok(p);
  const choices = MB.makeChoices(p, m01, MB.units);
  assert.equal(choices.length, 4);
  assert.equal(choices.filter((c) => c.correct).length, 1);
  for (const c of choices) {
    assert.match(c.problem.tex, /^\d[\d{,}]+$/, "숫자 문제 오답이 엉뚱한 식이면 안 된다: " + c.problem.tex);
  }
});

test("묶음 문제의 4지선다 보기는 정답과 한두 곳만 다른 비슷한 묶음이다", () => {
  const m01 = MB.units.find((u) => u.id === "m01");
  const group = MB.packProblems(m01).find((p) => p.items && p.items.length >= 3);
  assert.ok(group);
  const choices = MB.makeChoices(group, m01, MB.units);
  assert.equal(choices.length, 4);
  for (const c of choices) {
    assert.ok(c.problem.tex.includes("\\quad"), "수식 묶음 보기 형식 유지: " + c.problem.tex);
  }
});

test("한글 문장·단어의 4지선다 보기는 비슷한 길이의 헷갈리는 한글이다", () => {
  const k07 = MB.units.find((u) => u.id === "k07");
  const p = MB.packProblems(k07).find((x) => x.tex === "그러면 내일 만나자.");
  assert.ok(p);
  const choices = MB.makeChoices(p, k07, MB.units);
  assert.equal(choices.length, 4);
  const texts = choices.map((c) => c.problem.tex);
  assert.equal(new Set(texts).size, 4);
  for (const t of texts) {
    assert.ok(Math.abs(t.length - p.tex.length) <= 3, `길이가 너무 다름: "${t}" vs "${p.tex}"`);
  }
});

test("전체 단원의 모든 묶음·단독 문제에서 4지선다 4개가 중복 없이 생성되고 수식이 모두 KaTeX로 그려진다", () => {
  const katex = require("../vendor/katex/katex.min.js");
  const draw = (s) => katex.renderToString(s, { throwOnError: true, strict: false });
  let totalPacked = 0;
  for (const u of MB.units) {
    const packed = MB.packProblems(u);
    totalPacked += packed.length;
    for (const p of packed) {
      const choices = MB.makeChoices(p, u, MB.units);
      assert.equal(choices.length, 4, p.id);
      assert.equal(choices.filter((c) => c.correct).length, 1, p.id);
      const seen = new Set();
      for (const c of choices) {
        const key = [c.problem.tex, c.problem.label || "", c.problem.print2 || ""].join("|");
        assert.ok(!seen.has(key), `보기 중복: ${p.id} -> ${key}`);
        seen.add(key);
        const tex = c.problem.tex;
        if (tex.startsWith("fig:")) continue;
        if (["국어", "영어", "음악"].includes(u.subject) || /[가-힣$]/.test(tex) || /^[^\x00-\x7f]+$/.test(tex)) {
          tex.split("$").forEach((s, i) => i % 2 && assert.doesNotThrow(() => draw(s), `${p.id} 보기 수식 오류: ${tex}`));
        } else {
          assert.doesNotThrow(() => draw(tex), `${p.id} 보기 수식 오류: ${tex}`);
        }
      }
    }
  }
  assert.ok(totalPacked < 1700, `전체 문제 수 압축 확인: ${totalPacked}`);
});

test("연습 덱: 쓰기, 읽기, 섞어 풀기", () => {
  const ps = [{ id: "p1", braille: "a" }, { id: "p2", braille: "b" }, { id: "p3", braille: "c" }];
  assert.deepEqual(MB.buildDeck(ps, "write").map((x) => [x.id, x.kind]), [["p1", "write"], ["p2", "write"], ["p3", "write"]]);
  assert.deepEqual(MB.buildDeck(ps, "read").map((x) => [x.id, x.kind]), [["p1:r", "read"], ["p2:r", "read"], ["p3:r", "read"]]);
  const mix = MB.buildDeck(ps, "mix");
  assert.equal(mix.length, 6);
  assert.deepEqual(mix.map((x) => x.id), MB.buildDeck(ps, "mix").map((x) => x.id));
  assert.ok(mix.some((x) => x.kind === "write") && mix.some((x) => x.kind === "read"));
});

test("단독 기호 4지선다: 정답과 점자가 같은 기호는 오답으로 나오지 않는다", () => {
  const u1 = {
    id: "u1", subject: "국어", problems: [
      { id: "a1", source: "규정 기호", tex: "?", label: "물음표", braille: "8" },
      { id: "a2", source: "규정 기호", tex: "“", label: "여는 큰따옴표", braille: "8" },
      { id: "a3", source: "규정 기호", tex: "!", label: "느낌표", braille: "6" },
      { id: "a4", source: "규정 기호", tex: ".", label: "마침표", braille: "4" },
    ],
  };
  const u2 = { id: "u2", subject: "국어", problems: [{ id: "b1", source: "규정 기호", tex: ",", label: "쉼표", braille: '"' }] };
  const choices = MB.makeChoices(u1.problems[0], u1, [u1, u2]);
  assert.equal(choices.length, 4);
  assert.equal(choices.filter((x) => x.correct).length, 1);
  assert.ok(!choices.some((x) => x.problem.id === "a2"));
  assert.ok(choices.some((x) => x.problem.id === "b1"));
});

test("점자 교정 4지선다: 전체 단원 모든 문제에서 정답·alt 충돌 없이 4개 점자 보기가 만들어진다", () => {
  const norm = (cells) => MB.lines(cells).map((r) => r.join(",")).join("\n");
  for (const u of MB.units) {
    for (const p of MB.packProblems(u)) {
      const choices = MB.makeBrailleChoices(p, u, MB.units);
      assert.equal(choices.length, 4, p.id);
      assert.equal(choices.filter((c) => c.correct).length, 1, p.id);
      const banned = new Set((p.alt || []).map((a) => norm(MB.toCells(a))));
      const seen = new Set();
      for (const c of choices) {
        assert.ok(Array.isArray(c.cells) && c.cells.length > 0, p.id);
        const k = norm(c.cells);
        assert.ok(!seen.has(k), `교정 보기 중복: ${p.id}`);
        seen.add(k);
        if (!c.correct) assert.ok(!banned.has(k), `교정 오답이 대안 정답(alt)과 충돌: ${p.id}`);
      }
    }
  }
});

test("단원 문단 쓰기: 참고표 규정 예문을 포함해 4줄짜리 문단·수식 세트로 묶는다", () => {
  const extraCount = MB.units.reduce((n, u) => n + MB.unitNoteExamples(u).length, 0);
  assert.ok(extraCount >= 140, `참고표 추가 규정 예문 수 부족: ${extraCount}`);
  for (const id of ["k07", "m02", "s02", "e02", "mu02"]) {
    const u = MB.units.find((x) => x.id === id);
    const deck = MB.buildParagraphDeck(u, 4);
    assert.ok(deck.length > 0, id);
    assert.ok(deck.some((x) => x.paragraph && x.lines.length >= 2 && x.braille.includes("\n")), id);
    for (const item of deck) assert.ok(MB.toCells(item.braille).length > 0, item.id);
  }
});

test("실전 모의고사 덱 편성: 쓰기 80%(문단6+교정주관식2)·객관식 20%(2) 및 교정 주관식 10문항을 만든다", () => {
  for (const subjects of [["국어"], ["수학"], ["과학"], ["영어"], ["음악"], ["국어", "수학", "과학", "영어", "음악"]]) {
    const mixed = MB.buildExamDeck(MB.units, subjects, "mixed");
    assert.equal(mixed.length, 10);
    assert.equal(mixed.filter((x) => x.kind === "write").length, 6);
    assert.equal(mixed.filter((x) => x.kind === "fix").length, 2);
    assert.equal(mixed.filter((x) => x.kind === "read" || x.kind === "proof").length, 2);
    assert.ok(mixed.filter((x) => x.kind === "write").every((x) => x.problem.paragraph && x.problem.lines.length === 4));
    for (const fx of mixed.filter((x) => x.kind === "fix")) {
      assert.ok(MB.toCells(fx.wrongBraille).length > 0);
      assert.ok(MB.toCells(fx.problem.braille).length > 0);
    }
    const fixOnly = MB.buildExamDeck(MB.units, subjects, "fix");
    assert.equal(fixOnly.length, 10);
    assert.ok(fixOnly.every((x) => x.kind === "fix" && MB.toCells(x.wrongBraille).length > 0));
    if (subjects.length === 1 && subjects[0] === "국어") {
      assert.ok(fixOnly.every((x) => x.fixKind === "spelling"));
    }
  }
});
