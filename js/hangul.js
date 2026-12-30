// 한글 점자를 거꾸로 읽는다. 내가 쓴 점자가 무슨 글자인지 보여 줄 때만 쓴다.
(function (root) {
  const MB = (root.MB = root.MB || {});
  const pairs = (s) => s.split(" ").map((x) => [x[0], x.slice(1)]);

  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
  const cho = pairs('ㄱ@ ㄴc ㄷi ㄹ" ㅁe ㅂ^ ㅅ, ㅈ. ㅊ; ㅋf ㅌh ㅍd ㅎj ㄲ,@ ㄸ,i ㅃ,^ ㅆ,, ㅉ,.');
  const jung = pairs("ㅏ< ㅑ> ㅓs ㅕ: ㅗu ㅛ+ ㅜm ㅠ% ㅡ[ ㅣo ㅐr ㅔn ㅚy ㅘv ㅝp ㅢw ㅖ/ ㅟmr ㅒ>r ㅙvr ㅞpr");
  const jong = pairs("ㄱa ㄴ3 ㄷ9 ㄹ1 ㅁ5 ㅂb ㅅ' ㅇ7 ㅈk ㅊ2 ㅋ6 ㅌ8 ㅍ4 ㅎ0 ㄲaa ㄳa' ㄵ3k ㄶ30 ㄺ1a ㄻ15 ㄼ1b ㄽ1' ㄾ18 ㄿ14 ㅀ10 ㅄb' ㅆ/");
  // 모음과 받침을 합친 약자
  const rime = "ㅓㄱ? ㅓㄴ) ㅓㄹt ㅕㄴ* ㅕㄹ\\ ㅕㅇ] ㅗㄱx ㅗㄴ( ㅗㅇ= ㅜㄴg ㅜㄹ& ㅡㄴz ㅡㄹ! ㅣㄴq".split(" ").map((x) => [x[0], x[1], x.slice(2)]);
  const short = pairs("가$ 나c 다i 마e 바^ 사l 자. 카f 타h 파d 하j 것_s 까,$ 싸,l 따,i 빠,^ 짜,.");
  const words = "그래서as 그러나ac 그러면a3 그러므로a5 그런데an 그리고au 그리하여a:".match(/[가-힣]+[^가-힣 ]+/g).map((x) => /^([가-힣]+)(.+)$/.exec(x).slice(1));

  const map = (list) => new Map(list.map((x) => [MB.toCells(x.at(-1)).join(), x.slice(0, -1).join("")]));
  let T = null;
  const tables = () => (T = T || { cho: map(cho), jung: map(jung), jong: map(jong), rime: map(rime), short: map(short), words: map(words) });
  const find = (table, cells, i, max = 2) => {
    for (let n = max; n; n--) {
      const v = i + n <= cells.length && table.get(cells.slice(i, i + n).join());
      if (v) return { n, v };
    }
    return null;
  };
  const syllable = (c, v, f = "") => String.fromCharCode(0xac00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(f));
  const JOIN = { "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ", "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ", "ㄹㅂ": "ㄼ", "ㄹㅅ": "ㄽ", "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ", "ㄱㄱ": "ㄲ" };

  // 받침처럼 보여도 문장 부호인 것: 8' 0' 01 02 40 71 72 60
  let marks = null;
  const isMark = (cells, i) => (marks = marks || new Set(["8'", "0'", "01", "02", "40", "71", "72", "60"].map((s) => MB.toCells(s).join()))).has(cells.slice(i, i + 2).join());

  /** cells[i] 에서 시작하는 글자마디 하나를 읽는다. {n: 칸 수, text} 또는 null */
  MB.hangulAt = (cells, i) => {
    const t = tables();
    const start = i === 0 || !cells[i - 1] || cells[i - 1] === MB.NL;
    if (start) { const w = find(t.words, cells, i); if (w) return { n: w.n, text: w.v }; }
    const tail = (at, base) => { // 받침을 붙인다
      const f = isMark(cells, at) ? null : find(t.jong, cells, at);
      if (!f) return null;
      const code = base.charCodeAt(0) - 0xac00, old = JONG[code % 28];
      if (!old) return { n: f.n, text: String.fromCharCode(0xac00 + code + JONG.indexOf(f.v)) };
      const both = JOIN[old + f.v];
      return both ? { n: f.n, text: String.fromCharCode(0xac00 + code - (code % 28) + JONG.indexOf(both)) } : null;
    };
    const vowel = (at, c) => {
      const r = find(t.rime, cells, at, 1);
      if (r) {
        // 성, 정, 청처럼 ㅅ, ㅈ, ㅊ 뒤의 '영' 은 '엉' 으로 읽는다
        const v = r.v === "ㅕㅇ" && /[ㅅㅆㅈㅉㅊ]/.test(c) ? "ㅓ" : r.v[0];
        const s = syllable(c, v, r.v[1]), more = tail(at + 1, s);
        return more ? { n: 1 + more.n, text: more.text } : { n: 1, text: s };
      }
      const v = find(t.jung, cells, at);
      if (!v) return null;
      const s = syllable(c, v.v), more = tail(at + v.n, s);
      return more ? { n: v.n + more.n, text: more.text } : { n: v.n, text: s };
    };
    for (let n = 2; n; n--) {
      const c = i + n < cells.length && t.cho.get(cells.slice(i, i + n).join());
      const v = c && vowel(i + n, c);
      if (v) return { n: n + v.n, text: v.text };
    }
    const s = find(t.short, cells, i);
    if (s) { const more = tail(i + s.n, s.v); return more ? { n: s.n + more.n, text: more.text } : { n: s.n, text: s.v }; }
    return vowel(i, "ㅇ");
  };

  if (typeof module !== "undefined") module.exports = MB;
})(globalThis);
