// 문제를 만들 때만 쓰는 검산용 점역기 (사이트에는 넣지 않는다). 수학 수식(TeX)을 점자로 바꾼다.
// 기호의 점자와 띄어쓰기는 배우기 표(규정 원문과 대조한 것)에서 읽고, 묶음·첨자·적분 같은 구조는 여기서 푼다.
const digits = (s) => [...s].map((d) => (d === "," ? "1" : d === "." ? "4" : "jabcdefghi"[d])).join("");
const squeeze = (s) => s.replace(/\s+/g, "");
const PREFIX = { "\\overrightarrow": "3o", "\\overleftrightarrow": "[3o" };
const SUFFIX = { "\\hat": "@@5", "\\tilde": "@@9", "\\dot": "@4", "\\ddot": "@44" };
const FUNCS = { "\\sin": "6s", "\\csc": "6<", "\\cos": "6c", "\\sec": "6-", "\\tan": "6t", "\\cot": "6\\", "\\sinh": "6sh", "\\cosh": "6ch", "\\tanh": "6th", "\\arcsin": "arc6s" };
const FENCE = { "(": ["8", ")", "0"], "[": ["('", "]", ",)"], "\\{": ["7", "\\}", "7"], "|": ["\\", "|", "\\"], "\\|": ["\\\\", "\\|", "\\\\"] };
const OWN = { ",": '"`', ":": '"1', "/": "_/", "\\ldots": ",,,", "\\cdots": ",,,", "\\ ": "`", "\\quad": "", "\\cdot": '"', "\\infty": "=", "\\to": "`3o`", "!": "6", "'": "-", "*": "`_<`", "\\triangle": "_+", "\\aleph": "rf", "\\pm": "59", "\\neg": "@9" };

module.exports = function makeTranslator(MB) {
  return function translate(src, unit) {
    const signs = new Map();
    for (const u of [...MB.units.filter((u) => u.subject === "수학" && u !== unit), unit]) for (const l of u.learn) {
      const spaced = /띄/.test(l.text) && !/한 칸 띄어 입력/.test(l.text);
      signs.set(squeeze(l.tex), spaced ? (/두 칸씩/.test(l.text) ? "``" + l.braille + "``" : "`" + l.braille + "`") : l.braille);
    }
    let toks = src.match(/\\[a-zA-Z]+|\\.|\{,\}|[^\s]/g).filter((t) => !["\\left", "\\right", "\\,", "\\!", "\\text"].includes(t)), at = 0;
    const peek = () => toks[at], isDigit = (t) => t && /^(\d|\{,\})$/.test(t);
    const arg = () => { // {…} 또는 토큰 하나
      if (peek() !== "{") return [factor()];
      at++;
      const r = list("}"); at++;
      return r;
    };
    const raw = () => { let depth = 0, s = ""; do { const t = toks[at++]; if (t === "{") depth++; if (t === "}") depth--; s += t + " "; } while (depth); return s.slice(2, -3); };
    const N = (b, kind = "one", more = {}) => ({ b, kind, ...more });
    const text = (l) => {
      let out = "", num = false;
      for (const n of l) { out += (num && /^[a-j]/.test(n.b) && n.kind !== "op" ? '"' : "") + n.b; num = n.num || (n.kind === "script" && /#[a-j]*$/.test(n.b)) ? n.num : false; }
      return out;
    };
    const parts = (l) => { // 덩어리 수: 1이면 묶지 않는다
      if (l.some((n, i) => n.kind === "op" && i)) return 9;
      let n = 0;
      for (let i = 0; i < l.length; i++) {
        const k = l[i];
        if (k.kind === "op" || k.kind === "script" || k.kind === "post") continue;
        if (k.kind === "fence" && l[i - 1] && ["id", "log"].includes(l[i - 1].kind)) continue;
        if (l[i - 1] && l[i - 1].diff) continue; // dx
        if (l[i - 1] && l[i - 1].kind === "script" && l[i - 2] && l[i - 2].b === "d") continue; // d²y
        if (l[i - 1] && l[i - 1].kind === "log") continue;
        n++;
      }
      return n;
    };
    const has = (l, kind) => l.some((n) => n.kind === kind);
    const wrap = (l) => (parts(l) > 1 || has(l, "frac") || has(l, "root") || l.some((n) => n.b === "rf") ? `(${text(l)})` : text(l));
    const wrapFrac = (l) => (parts(l) > 1 ? `(${text(l)})` : text(l));

    function script(sign) { return N(sign + wrap(arg()), "script"); }
    function limits() {
      let lo = "", hi = "";
      while (peek() === "_" || peek() === "^") { const t = toks[at++]; const v = text(peek() === "{" ? arg() : [factor()]); if (t === "_") lo = v; else hi = v; }
      return (lo && ";" + lo + "`") + (hi && hi + "`");
    }
    function argument(big) { // 함수나 로그 뒤에 오는 것 (다음 연산 기호 앞까지)
      const l = [];
      const paren = peek() === "(";
      while (peek() !== undefined && !stop() && !(l.length && (/^[+\-=]$/.test(peek()) || signs.get(peek())?.includes("`") || (signs.has(peek()) && !/^\\(alpha|beta|theta|pi)$/.test(peek()) && /^\\/.test(peek()))))) {
        l.push(factor());
        if (paren && l.length === 1 && !/^[_^]$/.test(peek() || "")) break;
      }
      const deg = l.some((n) => n.b === "^0d");
      if (deg) return text(l).replace("^0d", "0d");
      if (paren) return big ? `(${text(l)})` : text(l);
      return wrap(l);
    }
    const stops = [];
    const stop = () => stops.length && stops.at(-1).includes(peek());
    function list(...ends) {
      stops.push(ends);
      const l = [];
      while (peek() !== undefined && !stop()) l.push(factor());
      stops.pop();
      return l;
    }
    function caps(s) { // \mathrm{AB}: 대문자 단어표
      const m = squeeze(s);
      if (/^([A-Z]'*){2,}$/.test(m)) return ",," + m.toLowerCase().replaceAll("'", "-");
      return null;
    }
    function factor() {
      const t = toks[at++];
      if (t === "\\mathrm") { const s = raw(), c = caps(s); return N(c || translate(s, unit), c ? "one" : "id"); }
      if (isDigit(t) || (t === "." && (isDigit(peek()) || peek() === "\\dot"))) {
        let s = t === "{,}" ? "1" : digits(t), dotted = false;
        while (isDigit(peek()) || (peek() === "." && (isDigit(toks[at + 1]) || toks[at + 1] === "\\dot")) || (peek() === "\\dot" && /\d/.test(toks[at + 2]))) {
          const c = toks[at++];
          if (c === "\\dot") { s += (dotted ? "" : "@") + digits(squeeze(raw())); dotted = true; } else s += c === "{,}" ? "1" : digits(c);
        }
        if (t === "." && s === "4" ) throw new Error("소수");
        return N("#" + s, "one", { num: true });
      }
      if (t === "{" && peek() === "}") { // {}_{n}\mathrm{P}_{r}, {}_{n}a
        at += 2;
        const n = text(arg());
        if (peek() === "\\mathrm" || peek() === "\\Pi") { const h = factor().b; at++; return N(`${h}(${n}\`${text(arg())})`); }
        return N(`;(${n})` + factor().b);
      }
      if (t === "{") { const l = list("}"); at++; return N(text(l)); }
      if (t === "\\dfrac" || t === "\\frac") { const a = arg(), b = arg(); return N(wrapFrac(b) + "/" + wrapFrac(a), "frac"); }
      if (t === "\\sqrt") {
        let idx = null;
        if (peek() === "[") { at++; idx = list("]"); at++; }
        const body = wrap(arg());
        return N(idx ? wrap(idx) + "]" + body : ">" + body, "root");
      }
      if (t === "\\overline") { const s = toks.slice(at).join(""); const l = arg(); return /^\{\\mathrm/.test(s) ? N("@c" + text(l)) : N(wrap(l) + "@c"); }
      if (t === "\\underline") return N(wrap(arg()) + ",-");
      if (t === "\\overset" && toks.slice(at, at + 3).join("") === "{\\frown}") { at += 3; return N("@[" + text(arg())); }
      if (PREFIX[t]) return N(PREFIX[t] + text(arg()));
      if (SUFFIX[t]) return N(text(arg()) + SUFFIX[t]);
      if (FUNCS[t]) {
        let pow = "", inverse = false;
        if (peek() === "^") { at++; const p = text(arg()); pow = "^" + p; inverse = p === "9#a"; }
        return N(FUNCS[t] + pow + argument());
      }
      if (t === "\\ln") return N("ln", "log");
      if (t === "\\log") {
        if (peek() !== "_") return N("_" + argument());
        at++;
        const base = arg(), b = text(base);
        if (/^#[a-j]+$/.test(b)) return N("_," + b.slice(1).replace(/[a-j]/g, (c) => "1234567890"["abcdefghij".indexOf(c)]) + argument(true));
        return N("_;" + (parts(base) > 1 || has(base, "frac") || /4/.test(b) ? `(${b})` : b) + argument());
      }
      if (/^\\(int|iint|oint)$/.test(t)) return N({ "\\int": "!", "\\iint": "!!", "\\oint": ")" }[t] + limits(), "op");
      if (t === "\\sum") return N(",.s" + (peek() === "_" ? limits() : peek() === "\\dfrac" ? `(${factor().b})` : ""), "op");
      if (t === "\\lim") {
        at++; // _
        if (toks[at] === "{" && toks[at + 1] === "\\substack") { at += 2; const s = raw(); at++; return N("lim" + s.split("\\\\ ").map((x) => ";" + translate(x, unit) + "`").join(""), "op"); }
        return N("lim;" + text(arg()) + "`", "op");
      }
      if (t === "\\begin") {
        const env = squeeze(raw()), rows = [];
        const inner = { pmatrix: ["8", "0"], vmatrix: ["\\", "\\"], bmatrix: ["('", ",)"], Vmatrix: ["\\\\", "\\\\"] }[env];
        if (!inner) throw new Error("환경: " + env);
        let row = [];
        for (;;) { row.push(text(list("&", "\\\\", "\\end"))); const e = toks[at++]; if (e === "&") continue; rows.push(row.join("`")); row = []; if (e === "\\end") break; }
        raw();
        return N(inner[0] + rows.join("`>`") + inner[1], "fence");
      }
      if (FENCE[t] && !(t === "|" && stop())) {
        const [a, close, z] = FENCE[t], l = list(close); at++;
        let b = a + text(l) + z;
        if (t === "[" && peek() === "_") b += limits().replace(/`$/, "");
        return N(b, "fence");
      }
      if (t === "^") {
        if (toks.slice(at, at + 3).join("") === "{\\circ}") { at += 3; return N("0d", "post"); }
        return script("^");
      }
      if (t === "_") return script(";");
      if (t === "\\not") { const k = "\\not" + toks[at++]; if (signs.has(k)) return N(signs.get(k), "op"); throw new Error(k); }
      if (t === "\\mathbin") { raw(); return N(";2", "op"); }
      if (t === "\\partial") return N("$", "one", { diff: true });
      if (t === "\\Delta") return N(",.d", "one", { diff: true });
      if (t === "d" && /^([a-zA-Z(]|\\theta)$/.test(peek() || "")) return N("d", "one", { diff: true });
      if (unit.id !== "m12" && t === "R" && signs.get("R") && unit.id === "m11") return N(",r", "op");
      if (/[a-zA-Z]/.test(t) && t.length === 1) return N((t < "a" ? "," : "") + t.toLowerCase(), "id");
      if (t === "\\triangle" && unit.id === "m08") return N(signs.get(t), "op");
      if (OWN[t] !== undefined) return N(OWN[t], t === "!" || t === "'" ? "post" : /^\\(infty|triangle|aleph|ldots|cdots)$/.test(t) ? "one" : "op");
      if (signs.has(t)) { const b = signs.get(t); return N(b, /^[.,]+[a-z&?!()\]\[*<%:$=]$/.test(b) && /^\\[A-Za-z]+$/.test(t) && !b.includes("`") && !/^\\(forall|exists|nexists)$/.test(t) ? "one" : "op"); }
      throw new Error("점역기가 모르는 표기: " + t);
    }
    const out = text(list());
    if (at < toks.length) throw new Error("남은 표기: " + toks.slice(at).join(""));
    return out.replace(/`{3,}/g, "``").replace(/`+$/, "");
  };
};
