const test = require("node:test");
const assert = require("node:assert/strict");
const MB = require("../js/core.js");
require("../js/hangul.js");
require("../js/read.js");
for (const f of ["units", "math1", "math2", "science", "korean_ex", "korean", "english", "music"]) require(`../data/${f}.js`);
const read = MB.makeReader(MB.units);
const say = (s, u, ko = false) => read(MB.toCells(s), u, ko).map((t) => t.text);

test("수, 로마자, 기호를 읽는다", () => {
  assert.deepEqual(say("#cg5#be"), ["37", "+", "25"]);
  assert.deepEqual(say("#e1gjj1jjj"), ["5,700,000"]);
  assert.deepEqual(say("ax33b"), ["a", "x", "=", "b"]);
  assert.deepEqual(say("9#e99x999#b"), ["−", "5", "<", "x", "<", "−", "2"]);
  assert.deepEqual(say("9#a666sx66#a"), ["−", "1", "≤", "sin", "x", "≤", "1"]);
  assert.deepEqual(say("x.44y"), ["x", "≱", "y"]);
  assert.deepEqual(say('#c"ab'), ["3", "구분점", "a", "b"]);
  assert.deepEqual(say('#f"#i'), ["6", "·", "9"]);
});

test("잘못 쓴 것도 쓴 그대로 읽는다", () => {
  assert.deepEqual(say("#cg5be"), ["37", "+", "b", "e"]);
  assert.deepEqual(say("x3y"), ["x", "모르는 글자", "y"]);
  assert.deepEqual(say("#`a"), ["수표", "빈칸", "a"]);
  assert.deepEqual(say("#a1"), ["1", "모르는 글자"]);
});

test("한글 문장, 약자, 문장 부호를 읽는다", () => {
  assert.deepEqual(say("l.", null, true), ["사", "자"]);
  assert.deepEqual(say("a3`cro1`e3c.4", null, true), ["그러면", "빈칸", "내", "일", "빈칸", "만", "나", "자", "."]);
  assert.deepEqual(say(";8`02`<3ncz", null, true), ["『", "빈칸", "』", "빈칸", "안", "에", "는"]);
  assert.deepEqual(say("#'bb4`#i4", null, true), ["’22", ".", "빈칸", "9", "."]);
});

test("읽은 칸 수를 모두 더하면 입력한 칸 수와 같다", () => {
  for (const u of MB.units) {
    for (const p of u.problems) {
      const cells = MB.toCells(p.braille);
      assert.equal(read(cells, u, p.ko).reduce((n, t) => n + t.n, 0), cells.length, p.id);
    }
  }
});

test("규정 문제의 정답은 모르는 글자 없이 읽힌다", () => {
  for (const u of MB.units) {
    for (const p of u.problems) {
      if (p.tex.startsWith("fig:") && p.braille.includes("\n")) continue; // 공간 표기는 칸 모양만 보여 준다
      assert.ok(!read(MB.toCells(p.braille), u, p.ko).some((t) => t.text === "모르는 글자"), p.id + " " + p.braille);
    }
  }
});
