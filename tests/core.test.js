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
