const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const MB = require("../js/core.js");
require("../js/quiz.js");
for (const f of ["units", "math1", "math2", "science", "korean_ex", "korean", "english", "music", "proofread", "past_exams"]) require(`../data/${f}.js`);
const translate = require("../tools/translate.js")(MB);
const chem = require("../tools/chem.js");
const hangul = require("../tools/hangul.js");
const all = MB.units.flatMap((u) => u.problems.map((p) => ({ ...p, unit: u })));
const same = (a, b) => { const c = (s) => MB.toCells(s.replace(/\n/g, "")).join(); return c(a) === c(b); };
const formula = (p) => p.source !== "규정 기호" && !/[가-힣$]|^fig:/.test(p.tex);

test("단원은 국어 16, 수학 18, 과학 9, 영어 8, 음악 6개이고 과목마다 번호가 이어진다", () => {
  for (const [s, n] of [["국어", 16], ["수학", 18], ["과학", 9], ["영어", 8], ["음악", 6]])
    assert.deepEqual(MB.units.filter((u) => u.subject === s).map((u) => u.no), Array.from({ length: n }, (_, i) => i + 1));
});

test("국어: 제1~74항의 모든 예문과 AI 출제가 빠짐없이 단원에 들어 있다", () => {
  const ko = all.filter((p) => p.unit.subject === "국어");
  assert.equal(ko.filter((p) => p.source === "규정 예문").length, Object.values(MB.koreanExamples).flat().length);
  assert.equal(ko.filter((p) => p.source === "AI 출제").length, Object.values(MB.koreanAi).flat().length);
  const covered = new Set(MB.units.filter((u) => u.subject === "국어").flatMap((u) => u.rules.map(([a]) => a)));
  for (let a = 1; a <= 74; a++) assert.ok(covered.has(a), `한글 점자 제${a}항 누락`);
});

test("국어: 한글 점역기가 AI 출제를 모두 맞힌다", () => {
  const list = all.filter((p) => p.unit.subject === "국어" && p.source === "AI 출제");
  assert.ok(list.length > 100);
  for (const p of list) assert.ok(same(hangul(p.tex), p.braille), `${p.id} ${p.tex}\n${hangul(p.tex)}\n${p.braille}`);
});

test("국어 맞춤법 교정 주관식 36문항이 한글 점역기와 모두 일치한다", () => {
  assert.ok(Array.isArray(MB.koreanProofread) && MB.koreanProofread.length >= 30);
  for (const p of MB.koreanProofread) {
    assert.ok(same(hangul(p.wrongText), p.wrongBraille), `${p.id} wrongText`);
    assert.ok(same(hangul(p.rightWord), p.braille), `${p.id} rightWord`);
    assert.ok(same(hangul(p.rightText), p.alt[0]), `${p.id} rightText`);
    assert.notEqual(MB.toCells(p.wrongBraille).join(), MB.toCells(p.alt[0]).join(), p.id);
  }
});

test("2024~2026년 45~50회 점역사 기출 23세트의 BRF·수식·이미지가 모두 정상이다", () => {
  const katex = require("../vendor/katex/katex.min.js");
  assert.equal(MB.pastExams.length, 23);
  for (const ex of MB.pastExams) {
    assert.ok(ex.trans.length > 0, ex.id);
    assert.ok(ex.proofPages.length > 0, ex.id);
    for (const pg of ex.proofPages) assert.ok(MB.toCells(pg).length > 0, ex.id);
    for (const b of ex.trans) {
      if (b.t === "img") assert.ok(fs.existsSync(path.join(__dirname, "..", b.v)), b.v);
      else b.v.split(/(\$[^$]+\$)/).forEach((s) => {
        if (s.startsWith("$") && s.endsWith("$") && s.length > 2) {
          assert.doesNotThrow(() => katex.renderToString(s.slice(1, -1), { throwOnError: true, strict: false }), `${ex.id}: ${s}`);
        }
      });
    }
  }
});

test("문제 번호가 겹치지 않고 모든 점자가 칸으로 바뀐다", () => {
  assert.equal(new Set(all.map((p) => p.id)).size, all.length);
  for (const p of all) for (const b of [p.braille, ...(p.alt || [])]) assert.ok(MB.toCells(b).length, p.id);
  for (const u of MB.units) {
    for (const n of u.notes) for (const [, b] of n.samples) MB.toCells(b);
    for (const [, r] of u.rules) for (const [, b] of r.matchAll(/«(.*?)»/g)) MB.toCells(b);
  }
});

test("같은 묵자에 다른 정답이 있으면 무엇을 적을지 문제에 표시한다", () => {
  for (const u of MB.units) {
    const seen = new Map();
    for (const p of u.problems) {
      const key = [p.tex.startsWith("fig:") ? p.tex.split("|")[0] : p.tex, p.label || "", p.print2 || ""].join("/");
      if (seen.has(key)) assert.equal(seen.get(key), p.braille, p.id + " " + p.tex);
      seen.set(key, p.braille);
    }
  }
});

// 규정이 일반 규칙과 다르게 적었거나 점역기가 모르는 표기. 점자는 원문과 대조했다.
const KNOWN = {
  "m03-e04": "연립식", "m10-e05": "행과 열 번호를 따로 적는 첨자", "m13-e03": "합성함수의 ∘ 을 붙여 적음",
  "m13-e05": "화살표 위 글자", "m13-e06": "화살표 위아래 글자", "m15-e15": "묵자에 없는 쉼표",
};
test("수학: 점역기가 수식 예문과 AI 출제를 모두 맞힌다", () => {
  const list = all.filter((p) => p.unit.subject === "수학" && formula(p) && !KNOWN[p.id]);
  assert.ok(list.length > 380);
  for (const p of list) assert.ok(same(translate(p.tex, p.unit), p.braille), `${p.id} ${p.tex}\n${translate(p.tex, p.unit)}\n${p.braille}`);
});

test("과학: 화학식 점역기가 화학식 예문과 AI 출제를 모두 맞힌다", () => {
  const list = all.filter((p) => ["s02", "s03", "s06"].includes(p.unit.id) && /^\\mathrm\{.*\}$/.test(p.tex) && formula(p) && !/\\(mathit|mathbf|underline)/.test(p.tex));
  assert.ok(list.length > 45);
  for (const p of list) {
    const got = chem(p.tex, p.print2 === "기호 표기 형식으로");
    assert.ok(same(got, p.braille), `${p.id} ${p.tex}\n${got}\n${p.braille}`);
  }
});

test("확인할 수 없는 AI 출제는 정해 둔 것뿐이다", () => {
  const checked = (p) => (["국어", "영어", "음악"].includes(p.unit.subject) ? true : p.unit.subject === "수학" ? formula(p) : ["s02", "s03", "s06"].includes(p.unit.id));
  const left = all.filter((p) => p.source === "AI 출제" && !checked(p)).map((p) => p.unit.id);
  assert.deepEqual([...new Set(left)], ["s01", "s05", "s07", "s08"]);
});

test("배우기의 모든 줄에 이름과 설명이 있다", () => {
  for (const u of MB.units) {
    assert.ok(u.rules.length, u.id);
    for (const l of u.learn) assert.ok(l.name && l.text && l.glyph, u.id + " " + l.braille);
    for (const s of u.notes.flatMap((n) => n.samples)) assert.ok(s.length === 4 && s.every(Boolean), u.id + " " + s[1]);
    for (const [a, r] of u.rules) assert.ok(MB.articles[u.subject][a] && r, u.id);
    for (const p of u.problems) assert.ok(MB.articles[u.subject][p.article] && p.hint, p.id);
  }
});

test("그림 파일이 모두 있고, 수식은 모두 그려진다", () => {
  const katex = require("../vendor/katex/katex.min.js");
  const draw = (s) => katex.renderToString(s, { throwOnError: true, strict: false });
  const items = [
    ...all.map((p) => ({ tex: p.tex, id: p.id, subject: p.unit.subject })),
    ...MB.units.flatMap((u) => u.notes.flatMap((n) => n.samples.map(([tex]) => ({ tex, id: u.id, subject: u.subject })))),
  ];
  for (const { tex, id, subject } of items) {
    if (tex.startsWith("fig:")) assert.ok(fs.existsSync(path.join(__dirname, `../data/fig/${tex.slice(4).split("|")[0]}.png`)), tex);
    else if (["국어", "영어", "음악"].includes(subject) || /[가-힣$]/.test(tex)) tex.split("$").forEach((s, i) => i % 2 && assert.doesNotThrow(() => draw(s), id));
    else assert.doesNotThrow(() => draw(tex), id);
  }
});

test("모든 문제에서 4지선다 보기가 중복과 점자 충돌 없이 4개씩 만들어진다", () => {
  for (const u of MB.units) {
    for (const p of u.problems) {
      const choices = MB.makeChoices(p, u, MB.units);
      assert.equal(choices.length, 4, p.id);
      assert.equal(choices.filter((c) => c.correct).length, 1, p.id);
      const wantBraille = new Set([p.braille, ...(p.alt || [])].map((b) => MB.toCells(b).join()));
      const labels = new Set();
      for (const c of choices) {
        const k = [c.problem.tex, c.problem.label || "", c.problem.print2 || ""].join("|");
        assert.ok(!labels.has(k), `보기 묵자 중복: ${p.id} -> ${k}`);
        labels.add(k);
        if (!c.correct && c.problem.braille) {
          for (const b of [c.problem.braille, ...(c.problem.alt || [])]) {
            assert.ok(!wantBraille.has(MB.toCells(b).join()), `보기 점자 충돌: ${p.id} vs ${c.problem.id}`);
          }
        }
      }
    }
  }
});
