const test = require("node:test");
const assert = require("node:assert/strict");
const MB = require("../js/core.js");

const c = (s) => MB.toCells(s);

test("글자표 63칸이 모두 다른 칸이다", () => {
  const seen = new Set(MB.TABLE.map(([, ch]) => c(ch)[0]));
  assert.equal(MB.TABLE.length, 63);
  assert.equal(seen.size, 63);
});

test("ASCII 점자를 칸으로 바꾼다", () => {
  assert.deepEqual(c("#e"), [60, 17]);
  assert.deepEqual(c("X`Y"), c("x y"));
  assert.equal(c("`")[0], 0);
  assert.deepEqual(c("~{"), c("^["));
  assert.throws(() => c("가"));
  assert.equal(MB.dots(c("#")[0]), "3456");
});

test("줄마다 끝 빈칸과 공통 들여쓰기를 뺀다", () => {
  assert.deepEqual(MB.lines(c("  a b ")), [c("a b")]);
  assert.deepEqual(MB.lines(c("\n  a \n   b \n")), [c("a"), c(" b")]);
});

test("채점: 여러 줄, 대안 정답, 공간 표기", () => {
  assert.equal(MB.grade(c("ab\ncd"), c("ab \ncd")).result, "correct");
  assert.equal(MB.grade(c("ab"), c("cd"), { alt: [c("cd")] }).result, "correct");
  assert.equal(MB.grade(c("a`b"), c("a``b"), { loose: true }).result, "correct");
  assert.equal(MB.grade(c("a`b"), c("a```b"), { loose: true }).result, "spacing");
});

test("6키: 키가 모두 떨어질 때 한 칸이 나온다", () => {
  const k = new MB.Chord();
  k.down("KeyF"); k.down("KeyJ");
  assert.equal(k.up("KeyF"), null);
  assert.equal(k.up("KeyJ"), 1 | 8);
  k.down("Space");
  assert.equal(k.up("Space"), 0);
  assert.equal(k.down("KeyA"), false);
});

test("6키: 길게 눌러도 한 칸이고, 창을 벗어나면 비운다", () => {
  const k = new MB.Chord();
  k.down("KeyF"); k.down("KeyF"); k.down("KeyF");
  assert.equal(k.up("KeyF"), 1);
  assert.equal(k.up("KeyF"), null);
  k.down("KeyD");
  k.reset();
  assert.equal(k.up("KeyD"), null);
  k.down("KeyF");
  assert.equal(k.up("KeyF"), 1);
});

test("채점: 정답, 앞뒤 빈칸, 빈 입력", () => {
  assert.equal(MB.grade(c("x55y"), c("x55y")).result, "correct");
  assert.equal(MB.grade(c("x55y"), c(" x55y ")).result, "correct");
  assert.equal(MB.grade(c("x55y"), []).result, "empty");
  assert.equal(MB.grade(c("x55y"), [0, 0]).result, "empty");
});

test("채점: 띄어쓰기만 다르면 따로 알린다", () => {
  const g = MB.grade(c("x`3o`y"), c("x3o`y"));
  assert.equal(g.result, "spacing");
  assert.deepEqual(g.ops.filter((o) => o.t !== "same"), [{ t: "missing", want: 0, got: null }]);
});

test("채점: 한 칸이 빠져도 뒤 칸은 맞은 것으로 본다", () => {
  const g = MB.grade(c("#cg5#be"), c("#cg5be"));
  assert.equal(g.result, "wrong");
  assert.deepEqual(g.ops.map((o) => o.t), ["same", "same", "same", "same", "missing", "same", "same"]);
});

test("채점: 다른 칸과 더 넣은 칸", () => {
  assert.deepEqual(MB.grade(c("a55b"), c("a99b")).ops.map((o) => o.t), ["same", "wrong", "wrong", "same"]);
  assert.deepEqual(MB.grade(c("ab"), c("abc")).ops.map((o) => o.t), ["same", "same", "extra"]);
});

test("점자 칸을 BRF와 점자 유니코드로 바꾼다", () => {
  assert.equal(MB.toBrf([]), "");
  assert.equal(MB.toUnicode([]), "");
  assert.equal(MB.toBrf(c("#a`b\nc")), "#A B\nC");
  assert.equal(MB.toUnicode([0, 1, 63, MB.NL, 60]), "\u2800\u2801\u283f\n\u283c");
  // 모든 63개 점형이 toCells -> toBrf -> toCells 로 왕복 일치한다
  for (const [, ch] of MB.TABLE) {
    const cells = c(ch);
    assert.deepEqual(c(MB.toBrf(cells)), cells, ch);
  }
});

test("점자 입력 줄·칸 수 통계를 계산한다", () => {
  assert.deepEqual(MB.padStats([]), { lines: 0, totalCells: 0, currentLineCells: 0, overLimitLines: 0 });
  assert.deepEqual(MB.padStats(c("ab cd")), { lines: 1, totalCells: 5, currentLineCells: 5, overLimitLines: 0 });
  const longLine = c("a".repeat(33) + "\n" + "b".repeat(10));
  assert.deepEqual(MB.padStats(longLine, 32), { lines: 2, totalCells: 43, currentLineCells: 10, overLimitLines: 1 });
});

test("32칸 띄어쓰기 기준 워드랩: 30칸 뒤 5칸 단어는 통째로 다음 줄로 내려간다", () => {
  assert.deepEqual(MB.wrapCells([], 32), []);
  // 29칸 + 빈칸(30칸) + 5칸 단어 = 1줄 29칸, 2줄 5칸
  const input = c("a".repeat(29) + " " + "bcdef");
  const wrapped = MB.wrapCells(input, 32);
  assert.equal(MB.toBrf(wrapped), "A".repeat(29) + "\nBCDEF");
  assert.equal(MB.padStats(wrapped, 32).overLimitLines, 0);
  // 26칸 + 빈칸(27칸) + 5칸 단어 = 딱 32칸 -> 내려가지 않고 1줄 유지
  const fit = c("a".repeat(26) + " " + "bcdef");
  assert.equal(MB.toBrf(MB.wrapCells(fit, 32)), "A".repeat(26) + " BCDEF");
  // 띄어쓰기 없는 35칸 단어 -> 32칸 + 3칸 분할
  const huge = c("a".repeat(35));
  assert.equal(MB.toBrf(MB.wrapCells(huge, 32)), "A".repeat(32) + "\nAAA");
  // 사용자가 친 명시적 줄바꿈도 그대로 유지
  const explicit = c("abc\ndef");
  assert.equal(MB.toBrf(MB.wrapCells(explicit, 32)), "ABC\nDEF");
});
