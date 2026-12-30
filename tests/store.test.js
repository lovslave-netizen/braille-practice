const test = require("node:test");
const assert = require("node:assert/strict");
const MB = require("../js/store.js");

function memory() {
  const m = new Map();
  return { map: m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

test("ID와 4자리 PIN 규칙", () => {
  const s = new MB.Store(memory());
  for (const ok of ["점자연습_1", "jy-7", "A"]) assert.equal(s.validId(ok), true, ok);
  for (const no of ["", "a b", "x".repeat(21), "<b>", "a/b"]) assert.equal(s.validId(no), false, no);
  for (const ok of ["0000", "1234", "9876"]) assert.equal(s.validPin(ok), true, ok);
  for (const no of ["", "123", "12345", "abcd", "12a4"]) assert.equal(s.validPin(no), false, no);
  assert.notEqual(MB.hashPin("jy", "1234"), MB.hashPin("jy", "5678"));
  assert.notEqual(MB.hashPin("jy", "1234"), MB.hashPin("other", "1234"));
});

test("저장하고 다시 읽으며 틀린 PIN은 차단한다", () => {
  const mem = memory();
  const s = new MB.Store(mem);
  assert.equal(s.exists("jy"), false);
  s.create("jy", "1234");
  assert.equal(s.checkLocalPin("jy", "1234"), true);
  assert.equal(s.checkLocalPin("jy", "9999"), false);
  s.record("jy", { problem: "p1", result: "wrong" });
  s.record("jy", { problem: "p1", result: "correct" });
  s.setLast("jy", "국어", { unit: "k01", problem: "k01-e01" });
  s.saveExam("jy", { track: "국어", score: 18, total: 20, passed: true });
  const d = new MB.Store(mem).load("jy");
  assert.equal(d.attempts.length, 2);
  assert.notEqual(d.attempts[0].key, d.attempts[1].key);
  assert.equal(d.last["국어"].unit, "k01");
  assert.equal(d.last["국어"].problem, "k01-e01");
  assert.equal(d.exams.length, 1);
  assert.equal(d.exams[0].score, 18);
  assert.equal(s.exists("other"), false);
});

test("진행률: 마지막 결과로 세고, 정답 보기는 맞힘이 아니다", () => {
  const ps = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
  const at = [
    { problem: "a", result: "wrong" }, { problem: "a", result: "correct" },
    { problem: "b", result: "shown" }, { problem: "c", result: "spacing" },
    { problem: "zzz", result: "correct" },
  ];
  assert.deepEqual(MB.summary(at, ps), { solved: ["a"], wrong: ["b", "c"], total: 4 });
});

test("망가진 저장값은 따로 남기고 빈 기록으로 시작한다", () => {
  const mem = memory();
  const s = new MB.Store(mem);
  s.create("jy");
  const key = [...mem.map.keys()][0];
  mem.map.set(key, "{망가짐");
  assert.deepEqual(s.load("jy").attempts, []);
  assert.ok([...mem.map.values()].includes("{망가짐"));
  s.record("jy", { problem: "a", result: "correct" });
  assert.equal(s.load("jy").attempts.length, 1);
  assert.ok([...mem.map.values()].includes("{망가짐"));
});

test("구글 시트 동기화: 전송 성공 시 대기열을 비우고, 실패 시 보존하며, 원격과 key 기준으로 합친다", async () => {
  const mem = memory();
  let fail = true, sent = [];
  const wantPin = MB.hashPin("jy", "4321");
  const fakeFetch = async (url, opt) => {
    if (fail) throw new Error("offline");
    if (opt && opt.method === "POST") {
      const body = JSON.parse(opt.body);
      if (body.pin !== wantPin) return { json: async () => ({ ok: false, error: "bad pin" }) };
      sent.push(body);
      return { json: async () => ({ ok: true }) };
    }
    if (!url.includes("pin=" + wantPin)) return { json: async () => ({ ok: false, error: "bad pin" }) };
    return {
      json: async () => ({
        ok: true,
        exists: true,
        attempts: [{ key: "remote-1", problem: "m01-e01", result: "correct", at: "2026-12-30T01:00:00.000Z" }],
        last: { "수학·과학": { unit: "m01", problem: "m01-e02", mode: "mix", at: "2026-12-30T01:00:00.000Z" } },
        exams: [{ key: "ex-1", track: "수학", score: 17, total: 20, passed: true, at: "2026-12-30T01:00:00.000Z" }],
      }),
    };
  };
  const s = new MB.Store(mem, { syncUrl: "https://script.google.com/macros/s/test/exec", fetchImpl: fakeFetch });
  s.create("jy", "4321");
  s.record("jy", { problem: "k01-e01", result: "correct" });
  // 오프라인일 때 push 실패 -> pending 보존
  const r1 = await s.push("jy");
  assert.equal(r1.ok, false);
  assert.equal(s.load("jy").pending.length, 1);
  // 온라인 복구 후 push 성공 -> pending 비워짐
  fail = false;
  const r2 = await s.push("jy");
  assert.equal(r2.ok, true);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].attempts.length, 1);
  assert.equal(s.load("jy").pending.length, 0);
  // 틀린 PIN으로 pull 시도 -> badPin 차단
  const bad = await s.pull("jy", "9999");
  assert.equal(bad.ok, false);
  assert.equal(bad.badPin, true);
  // 맞는 PIN으로 pull -> 로컬+원격 합집합 병합
  const r3 = await s.pull("jy", "4321");
  assert.equal(r3.ok, true);
  assert.equal(r3.exists, true);
  const merged = s.load("jy");
  assert.equal(merged.attempts.length, 2);
  assert.equal(merged.last["수학·과학"].unit, "m01");
  assert.equal(merged.exams.length, 1);
});
