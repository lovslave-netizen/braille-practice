// 화학식 문제의 검산용 점역기 (사이트에는 넣지 않는다). 모르는 표기는 오류를 낸다.
const num = (s) => "#" + [...s].map((d) => "jabcdefghi"[d]).join("");
const OPS = { "+": "`5`", ">": "`55`", "=": "33", ":": '"1', "\\cdot": '"', "\\rightarrow": "`3o`", "\\rightleftarrows": "`[7o`", "\\uparrow": ";3o", "\\downarrow": "^3o", "\\mid": "`\\`", "\\parallel": "`\\\\`" };
const BONDS = { "-": ";1", "=": ";2", "\\equiv": ";3" };

/** 기호 표기 형식의 구조식이면 bonds 를 true 로 준다. */
module.exports = function chem(tex, bonds = false) {
  const src = tex.replace(/^\\mathrm\{(.*)\}$/, "$1");
  const re = /\((?:aq|s|g|l)\)|_\{(\d+)\}|\^\{(\d*)([+-])\}|_\{\d+\}\^\{\d*[+-]\}|[A-Z][a-z]?|\d+|\\[a-z]+|[-+>=:()[\]]| /g;
  const toks = [];
  let end = 0;
  for (const m of src.matchAll(re)) {
    if (m.index !== end) throw new Error("모르는 표기: " + src.slice(end));
    end = m.index + m[0].length;
    const s = m[0];
    if (s === " ") continue;
    if (/^\(\w+\)$/.test(s) && s[1] >= "a") toks.push({ k: "state", b: `8'0${s.slice(1, -1)},0` });
    else if (m[1]) toks.push({ k: "script", b: ";" + num(m[1]) });
    else if (m[3]) toks.push({ k: "script", b: "^" + (m[2] ? num(m[2]) : "") + (m[3] === "+" ? "5" : "9") });
    else if (/^[A-Z]/.test(s)) toks.push({ k: "el", s });
    else if (/^\d/.test(s)) toks.push({ k: "num", b: num(s) });
    else if (/^[()[\]]$/.test(s)) toks.push({ k: "fence", b: { "(": "8", ")": "0", "[": "('", "]": ",)" }[s] });
    else if (bonds && BONDS[s]) toks.push({ k: "bond", b: BONDS[s] });
    else if (OPS[s]) toks.push({ k: "op", b: OPS[s] });
    else throw new Error("모르는 표기: " + s);
  }
  if (end !== src.length) throw new Error("모르는 표기: " + src.slice(end));
  let out = "", until = -1;
  toks.forEach((t, i) => {
    const before = toks[i - 1];
    if (t.k === "el") {
      if (i > until && t.s.length === 1 && (!before || before.k === "op")) { // 구절표를 쓸지: 두 글자 원소가 나오기 전까지 한 글자 원소가 3개 이상
        let n = 0, last = i;
        for (let j = i; j < toks.length && !(toks[j].k === "el" && toks[j].s.length > 1); j++) if (toks[j].k === "el") { n++; last = j; }
        if (n >= 3) { until = last; while (toks[until + 1] && toks[until + 1].k === "script") until++; out += ",,,"; }
      }
      if (i > until) out += ",";
      else if (/#[a-j]+$/.test(out) && /[HBCFI]/.test(t.s)) out += '"';
      out += t.s.toLowerCase();
    } else out += t.b;
    if (i === until) out += ",'";
  });
  return out;
};
