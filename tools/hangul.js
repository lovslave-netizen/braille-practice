// 한글 낱말·문장의 검산용 점역기 (사이트에는 넣지 않는다). 규정 제1~18항과 기본 문장 부호, 한글 뒤 숫자까지만 안다.
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const cho = ["@", ",@", "c", "i", ",i", '"', "e", "^", ",^", ",", ",,", "", ".", ",.", ";", "f", "h", "d", "j"];
const jung = ["<", "r", ">", ">r", "s", "n", ":", "/", "u", "v", "vr", "y", "+", "m", "p", "pr", "mr", "%", "[", "w", "o"];
const jong = ["", "a", "aa", "a'", "3", "3k", "30", "9", "1", "1a", "15", "1b", "1'", "18", "14", "10", "5", "b", "b'", "'", "/", "7", "k", "2", "6", "8", "4", "0"];
// 약자: [모음, 받침 앞부분] → 점형. 받침이 더 있으면 뒤에 붙인다 (넋, 얹, 긁 …)
const RIME = [["ㅓ", 1, "?"], ["ㅓ", 4, ")"], ["ㅓ", 8, "t"], ["ㅕ", 4, "*"], ["ㅕ", 8, "\\"], ["ㅕ", 21, "]"], ["ㅗ", 1, "x"], ["ㅗ", 4, "("], ["ㅗ", 21, "="],
  ["ㅜ", 4, "g"], ["ㅜ", 8, "&"], ["ㅡ", 4, "z"], ["ㅡ", 8, "!"], ["ㅣ", 4, "q"]];
const SHORT = { ㄱ: "$", ㄴ: "c", ㄷ: "i", ㅁ: "e", ㅂ: "^", ㅅ: "l", ㅈ: ".", ㅋ: "f", ㅌ: "h", ㅍ: "d", ㅎ: "j", ㄲ: ",$", ㄸ: ",i", ㅃ: ",^", ㅆ: ",l", ㅉ: ",." };
const WORDS = [["그리하여", "a:"], ["그러므로", "a5"], ["그래서", "as"], ["그러나", "ac"], ["그러면", "a3"], ["그런데", "an"], ["그리고", "au"]];
const PUNCT = { ".": "4", ",": '"', "?": "8", "!": "6", ":": '"1', "·": '"2', "/": "_/", "~": "@9", "-": "-", "―": "--", "“": "8", "”": "0", "‘": ",8", "’": "0'", "(": "8'", ")": ",0" };

const split = (ch) => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? { l: Math.floor(c / 588), v: Math.floor(c / 28) % 21, t: c % 28 } : null; };

function syllable(ch, next) {
  const { l, v, t } = split(ch), L = CHO[l], V = JUNG[v];
  if (ch === "것") return "_s";
  if (ch === "껏") return ",_s";
  if (ch === "팠") return "d</"; // 제14항 붙임
  if (V === "ㅏ" && SHORT[L]) {
    const n = split(next || ""), vowelNext = n && CHO[n.l] === "ㅇ";
    // 제14항: 나, 다, 마, 바, 자, 카, 타, 파, 하 뒤에 모음이 오면 약자를 쓰지 않는다 (가, 사는 쓴다)
    if (!(t === 0 && vowelNext && !/[ㄱㅅㄲㅆ]/.test(L))) return SHORT[L] + jong[t];
  }
  if (V === "ㅓ" && t === 21 && /[ㅅㅆㅈㅉㅊ]/.test(L)) return cho[l] + "]";
  for (const [rv, rt, b] of RIME) if (rv === V && jong[t].startsWith(jong[rt]) && (jong[t] === jong[rt] || jong[t].length > 1)) return cho[l] + b + jong[t].slice(jong[rt].length);
  return cho[l] + jung[v] + jong[t];
}

module.exports = function hangul(text) {
  let out = "", i = 0;
  while (i < text.length) {
    const ch = text[i], prev = text[i - 1];
    const w = (!prev || /[\s“‘(]/.test(prev)) && WORDS.find(([k]) => text.startsWith(k, i));
    if (w) { out += w[1]; i += w[0].length; continue; }
    const num = /^\d+(?:[.,]\d+)*/.exec(text.slice(i));
    if (num) {
      out += "#" + [...num[0]].map((d) => (d === "," ? "1" : d === "." ? "4" : "jabcdefghi"[d])).join("");
      i += num[0].length;
      const n = split(text[i] || ""); // 제44항 다만
      if (n && (/[ㄴㄷㅁㅋㅌㅍㅎ]/.test(CHO[n.l]) || text[i] === "운")) out += "`";
      continue;
    }
    const s = split(ch);
    if (s) {
      const p = prev && split(prev);
      if (p && p.t === 0 && CHO[s.l] === "ㅇ" && (JUNG[s.v] === "ㅖ" || (JUNG[s.v] === "ㅐ" && /[ㅑㅘㅜㅝ]/.test(JUNG[p.v])))) out += "-";
      out += syllable(ch, text[i + 1]);
    } else if (ch === " ") out += "`";
    else if (ch === "\n") out += "\n";
    else if (PUNCT[ch]) out += PUNCT[ch];
    else throw new Error("한글 점역기가 모르는 글자: " + ch);
    i++;
  }
  return out;
};
