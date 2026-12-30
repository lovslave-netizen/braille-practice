// 입력한 점자를 쓴 그대로 읽어 준다. 내가 무엇을 썼는지 알려 주는 용도라, 틀린 점자도 아는 만큼 읽는다.
(function (root) {
  const MB = (root.MB = root.MB || {});
  const UNKNOWN = "모르는 글자";
  const list = (s) => s.split("  ").map((x) => { const i = x.indexOf(" "); return [x.slice(0, i), x.slice(i + 1)]; });

  // 배우기 표에 따로 없는 수식 기호
  const COMMON = list('8 (  0 )  7\' {  ,7 }  7 { }  (\' [  ,) ]  ( 묶음 (  ) 묶음 )  _( 한글표  _) 한글 종료표  / 분수표  _/ /  4 소수점  @ 순환점  ^ 위 첨자  ; 아래 첨자  > 근호  ] 근호  @c 가로바  - 프라임  \\ 세로줄  _ log  _, log 밑  6s sin  6c cos  6t tan  3o →  [3 ←  [3o ↔  [7o ⇄  "1 :  5 +  9 −  * ×  // ÷  " ·  33 =  ,,, …  = ∞  ` 빈칸  0d °');
  const SCIENCE = list(",,, 구절표  ,' 종료표  ,, 단어표  8' (  ,0 )  0 로마자표  8 (  4 종료표  .1 기울임  ^2 굵은 글자  _2 밑줄  \"2 ·  \"33 ≒");
  const PUNCT = list('444 …  ,,, …  "^( 발음[  ^) 발음]  "^/ 발음/  ^/ 발음/  "1 :  "2 ·  "9 *  _9 ※  ;2 ;  _/ /  8\' (  ,0 )  81 {  "0 }  82 [  ;0 ]  ;8 『  02 』  "8 「  01 」  ;7 《  72 》  "7 〈  71 〉  ,8 ‘  0\' ’  00 〃  -- ―  @9 ~  @5 ^  ,\' 점역자 주표  ,- 드러냄표  -\' 드러냄표 끝  ;- 굵은 글자  -2 굵은 글자 끝  "- 글자체표  -1 글자체표 끝  @- 글자체표  -a 글자체표 끝  _( 한글표  _) 한글 종료표  _= 점형표  _00 ◎  _77 ▣  _0 ○  _x ×  _+ △  _7 □  _4 •  _5 글머리1  _6 글머리2  _8 글머리3  _3 글머리4  _1 ·  _k ：  _o 딴이  "# ㆍ  ". ㅿ  "k ㅿ  "d ㆁ  "4 ㆁ  "j ㆆ  "0 ㆆ  3o →  [3 ←  [3o ↔  ^3o ↓  ;3o ↑  33 =  55 >  99 <  5 +  9 −  * ×  // ÷  / 분수표  - -  ^ 위 첨자  ; 아래 첨자  _ 456점  l 닫음  @a @  _? #  _\\ |  7 동그라미  g 첫소리 ㅇ  = 온표  " ,  4 .  6 !  8 ?  0 ”  , 6점  \' ’  1 ,  2 ㅊ  3 ㄴ  @ ㄱ');

  const ENGLISH = list("> ar  5 en  9 in  ] er  / st  ! the  ? th  % sh  * ch  $ ed  ) with  ( of  & and  = for  < gh  : wh  [ ow  \\ ou  + ing  3 con  \"d day  \"e ever  \"f father  \"h here  \"k know  \"l lord  \"m mother  \"n name  \"o one  \"p part  \"q question  \"r right  \"s some  \"t time  \"u under  \"w work  \"y young  ;t ment  ;g ong  ;e ence  \"< (  \"> )  .< [  .> ]  ,- ―  .- _  444 …  ,8 ‘  ,0 ’  2 b  1 ,  3 :  4 .  _/ /  _- _  _? #  @a @  - -  6 !  8 ?  0 ”  7 =  ; 1급 점자표  ^ 위 첨자  ' ’  , 대문자표");
  const MONEY = { w: "₩", s: "$", c: "¢", e: "€", l: "£", f: "₣", y: "¥" };
  const HIDE = { 0: "○", x: "×", "+": "△", 7: "□", 9: "☆", 5: "◇", o: "◆" };
  const GREEK = { a: "α", b: "β", g: "γ", d: "δ", e: "ε", z: "ζ", ":": "η", "?": "θ", i: "ι", k: "κ", l: "λ", m: "μ", n: "ν", x: "ξ", o: "ο", p: "π", r: "ρ", s: "σ", t: "τ", u: "υ", f: "φ", "&": "χ", y: "ψ", w: "ω" };
  const SIGNS = { "^s": "§", "^p": "¶", "^c": "©", "^r": "®", "^t": "™", "@&": "&" };
  // 문장 속에서 여러 칸이 한 덩어리인 것 [모양, 읽는 말]
  const CHUNKS = [
    [/0@([wscelfy])(?![a-z])/y, (m) => MONEY[m[1]]],
    [/_([0x+795o])\1*l/y, (m) => HIDE[m[1]].repeat(m[0].length - 2)],
    [/0(dc|d,c|d,f)(?![a-z])/y, (m) => (m[1] === "d,f" ? "℉" : "℃")],
    [/0(pp|pm|pt|p|d|--|-|\*)(?=`|$|\n)/y, (m) => ({ pp: "%p", pm: "‰", pt: "%ile", p: "%", d: "°", "--": "″", "-": "′", "*": "Å" })[m[1]]],
    [/0(\^[spcrt]|@&)4/y, (m) => SIGNS[m[1]]], [/_\*/y, () => "\\"], [/7(=?[^`]{1,3})7(?=`|"|$|_|\$)/y, () => "동그라미 문자"], [/_8[^`]{1,3}0l/y, () => "네모 문자"], [/_00/y, () => "◎"],
    [/_8`0l/y, () => "네모 빈칸"], [/_-/y, () => "밑줄 빈칸"], [/_=/y, () => "점형표"], [/"-(?=.)/y, () => "글자체표"], [/-1(?=`|$)/y, () => "글자체표 끝"], [/@-(?=.)/y, () => "글자체표"], [/-a(?=`|$)/y, () => "글자체표 끝"],
  ];

  MB.makeReader = (units) => {
    const key = (ascii) => MB.toCells(ascii).join();
    const letters = new Map([..."abcdefghijklmnopqrstuvwxyz"].map((c) => [MB.toCells(c)[0], c]));
    const digits = new Map([..."jabcdefghi"].map((c, n) => [MB.toCells(c)[0], String(n)]));
    const low = new Map([..."123456789"].map((c, n) => [MB.toCells(c)[0], "①②③④⑤⑥⑦⑧⑨"[n]]));
    const jong = new Map([..."a3915b'7k26840"].map((c, n) => [MB.toCells(c)[0], "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ"[n]]));
    const [NUMBER, COMMA, FIVE, CAPITAL, POINT, ROMAN, AGAIN, JAMO] = MB.toCells('#1",40@=');
    const vowels = new Set(MB.toCells("<>s:u+m%[orny/vpw")), ALONE = MB.toCells("_")[0];
    const isBreak = (c) => c === undefined || c === 0 || c === MB.NL;
    const ascii = new Map(MB.TABLE.map(([, c]) => [MB.toCells(c)[0], c])).set(0, "`").set(MB.NL, "\n");
    const english = new Map(ENGLISH.map(([b, t]) => [key(b), t]));
    const punct = new Map(PUNCT.map(([b, t]) => [key(b), t]));

    // 단원마다 사전을 만든다: 이 단원의 기호가 먼저, 다음은 앞 단원, 뒤 단원, 공통 기호
    const cache = new Map();
    function dictionary(unit) {
      if (cache.has(unit)) return cache.get(unit);
      const map = new Map();
      const put = (b, t) => { if (!/[` \n]/.test(b) && !map.has(key(b))) map.set(key(b), t); };
      const from = (u, skipNum = false) => { for (const l of u.learn) if (l.glyph.length <= 14 && !(skipNum && l.braille === "#")) put(l.braille, l.glyph); };
      const sub = unit ? unit.subject : "수학";
      const same = units.filter((u) => u.subject === sub), at = same.indexOf(unit);
      if (unit) from(unit);
      if (unit && unit.subject === "과학") SCIENCE.forEach(([b, t]) => put(b, t));
      if (at > 0) same.slice(0, at).reverse().forEach((u) => from(u));
      COMMON.forEach(([b, t]) => put(b, t));
      same.slice(at + 1).forEach((u) => from(u, true));
      const longest = Math.max(...[...map.keys()].map((k) => k.split(",").length));
      cache.set(unit, { map, longest });
      return cache.get(unit);
    }
    const look = (map, longest, cells, i) => {
      for (let n = Math.min(longest, cells.length - i); n; n--) {
        const t = map.get(cells.slice(i, i + n).join());
        if (t !== undefined) return { n, text: t };
      }
      return null;
    };
    /** 수표에서 시작하는 수. 소수점, 자릿점, 순환점까지 한 덩어리로 읽는다. */
    function number(cells, i) {
      let j = i + 1, text = "";
      if (low.has(cells[j]) && !digits.has(cells[j + 1])) return { n: 2, text: low.get(cells[j]), circled: true };
      if (cells[j] === 4 && digits.has(cells[j + 1])) { text += "’"; j++; }
      for (; j < cells.length; j++) {
        const c = cells[j], next = digits.has(cells[j + 1]);
        if (digits.has(c)) text += digits.get(c);
        else if (text && c === COMMA && (next || (cells[j + 1] === CAPITAL && cells[j + 2] === MB.NL))) text += ",";
        else if (c === POINT && (next || cells[j + 1] === AGAIN)) text += ".";
        else if (text.includes(".") && c === AGAIN && next) text += "·";
        else break;
      }
      return { n: j - i, text: text || "수표" };
    }

    const lowDigits = new Map([..."0123456789"].map((c, n) => [MB.toCells(c)[0], String(n)]));
    function formula(cells, unit) {
      const { map, longest } = dictionary(unit);
      const out = [];
      let i = 0, afterNumber = false, afterLogBase = false;
      const add = (t) => { out.push({ n: t.n, text: t.text }); i += t.n; };
      while (i < cells.length) {
        const c = cells[i], was = afterNumber, wasLog = afterLogBase;
        afterNumber = false; afterLogBase = false;
        if (wasLog && lowDigits.has(c)) {
          let j = i, text = "";
          while (j < cells.length && lowDigits.has(cells[j])) text += lowDigits.get(cells[j++]);
          add({ n: j - i, text }); continue;
        }
        if (c === 0) add({ n: 1, text: "빈칸" });
        else if (c === MB.NL) add({ n: 1, text: "줄 바꿈" });
        else if (c === NUMBER) {
          const sign = map.get(c + "") && !digits.has(cells[i + 1]) && cells[i + 1] !== POINT && !low.has(cells[i + 1]) ? { n: 1, text: map.get(c + "") } : null;
          const t = sign || number(cells, i);
          afterNumber = !sign && /\d/.test(t.text);
          add(t);
        } else if (c === FIVE && was && letters.has(cells[i + 1])) add({ n: 1, text: "구분점" });
        else {
          const t = look(map, longest, cells, i);
          const cap = c === CAPITAL && letters.has(cells[i + 1]);
          if (t && !(cap && t.n === 1)) { afterLogBase = t.text === "log 밑"; add(t); }
          else if (cap) add({ n: 2, text: letters.get(cells[i + 1]).toUpperCase() });
          else if (letters.has(c)) add({ n: 1, text: letters.get(c) });
          else add({ n: 1, text: UNKNOWN });
        }
      }
      return out;
    }

    /** 한글이 든 문장. 로마자표가 나오면 종료표까지 로마자로 읽는다. */
    function sentence(cells) {
      const out = [];
      const oneWord = !cells.includes(0), line = cells.map((c) => ascii.get(c)).join("");
      let i = 0, roman = false, upper = false, afterNumber = false;
      const add = (t) => { out.push({ n: t.n, text: t.text }); i += t.n; };
      while (i < cells.length) {
        const c = cells[i], next = cells[i + 1], before = cells[i - 1], was = afterNumber;
        afterNumber = false;
        if (c === 0) { if (was && next !== CAPITAL) roman = false; add({ n: 1, text: "빈칸" }); continue; }
        if (c === MB.NL) { add({ n: 1, text: "줄 바꿈" }); continue; }
        if (c === NUMBER) { const t = number(cells, i); afterNumber = /\d/.test(t.text); add(t); continue; }
        if (!roman || c === ROMAN) {
          let hit = null;
          for (const [re, say] of CHUNKS) { re.lastIndex = i; const m = re.exec(line); if (m) { hit = { n: m[0].length, text: say(m) }; break; } }
          if (hit) { add(hit); continue; }
        }
        // 로마자 뒤의 숫자나 문장 부호 다음에 바로 한글이 오면 종료표 없이 한글로 돌아온다
        if (roman && (was || (out.length && /^[!?]$/.test(out.at(-1).text))) && MB.hangulAt(cells, i) && !/^[^`\n]*4[^`\n]/.test(line.slice(i))) roman = false;
        if (roman && /^("1|"`|"$|--|;2|,0|0'?)/.test(line.slice(i))) roman = false;
        if (roman && /^\^[59]+`/.test(line.slice(i))) { const n = line.slice(i).indexOf("`"); add({ n, text: "위 첨자 " + (cells[i + 1] === 20 ? "−" : "+").repeat(n - 1) }); roman = false; continue; }
        if (roman && c === 40 && GREEK[ascii.get(next)]) { add({ n: 2, text: GREEK[ascii.get(next)] }); continue; }
        if (roman) {
          if (c === POINT && !/^4[^`\n]*4/.test(line.slice(i))) { roman = false; // 주소의 점은 뒤에 점이 더 있다
            add({ n: 1, text: "종료표" }); continue; }
          let caps = 0;
          while (caps < 3 && cells[i + caps] === CAPITAL) caps++;
          if (caps === 1 && letters.has(next)) { add({ n: 2, text: letters.get(next).toUpperCase() }); continue; }
          if (caps > 1) { upper = true; add({ n: caps, text: caps === 2 ? "단어표" : "구절표" }); continue; }
          if (letters.has(c)) { add({ n: 1, text: upper ? letters.get(c).toUpperCase() : letters.get(c) }); continue; }
          upper = false;
          if (c === COMMA) { add({ n: 1, text: "," }); continue; }
          if (c === CAPITAL && next !== ROMAN) { add({ n: 1, text: "대문자표" }); continue; }
          const e = c !== ROMAN && look(english, 2, cells, i);
          if (e) { add(e); continue; }
        } else {
          if (c === ROMAN && !isBreak(next) && !["01", "02", "0'", "00"].includes(line.slice(i, i + 2)) && (isBreak(before) || !out.length || /[\d“‘([{「『〈《~]$/.test(out.at(-1).text)) && next !== COMMA) { roman = true; add({ n: 1, text: "로마자표" }); continue; }
          if (c === JAMO) {
            const v = MB.hangulAt([next, cells[i + 2]].filter((x) => vowels.has(x)), 0);
            if (vowels.has(next) && v) { add({ n: 1 + v.n, text: String.fromCharCode(0x314f + ((v.text.charCodeAt(0) - 0xac00) % 588) / 28) }); continue; }
          }
          if ((c === JAMO || c === ALONE) && jong.has(next) && !(c === ALONE && [POINT, 38, 54, ROMAN].includes(next))) { add({ n: 2, text: jong.get(next) }); continue; }
          if (c === CAPITAL && next === ALONE && cells[i + 2] === 14) { add({ n: 3, text: "껏" }); continue; }
          const h = MB.hangulAt(cells, i);
          if (h) {
            // 문장의 낱말 끝에 온 ㅍ, ㅋ, ㅌ, ㅎ 받침은 마침표, 느낌표, 물음표, 닫는 따옴표로 본다
            const last = cells[i + h.n - 1], ends = isBreak(cells[i + h.n]) || cells[i + h.n] === ROMAN;
            if (h.n > 1 && !oneWord && ends && [POINT, 22, 38, ROMAN].includes(last)) {
              const cut = MB.hangulAt(cells.slice(0, i + h.n - 1), i);
              if (cut && cut.n === h.n - 1) { add(cut); continue; }
            }
            add(h); continue;
          }
        }
        const p = look(punct, 3, cells, i);
        if (p && p.text === "?" && isBreak(before)) p.text = "“";
        if (p) { roman = roman && !/[”’)]|한글표/.test(p.text); add(p); }
        else add({ n: 1, text: letters.get(c) || UNKNOWN });
      }
      return out;
    }

    /** 영어(UEB) 전용 읽기 */
    function ueb(cells) {
      const out = [];
      let i = 0, upper = false;
      const add = (t) => { out.push({ n: t.n, text: t.text }); i += t.n; };
      while (i < cells.length) {
        const c = cells[i], next = cells[i + 1], before = cells[i - 1];
        if (c === 0) { upper = false; add({ n: 1, text: "빈칸" }); continue; }
        if (c === MB.NL) { upper = false; add({ n: 1, text: "줄 바꿈" }); continue; }
        if (c === NUMBER) { upper = false; add(number(cells, i)); continue; }
        if (c === CAPITAL && next === 4) { upper = false; add({ n: 2, text: "대문자 종료표" }); continue; } // ,'
        let caps = 0;
        while (caps < 3 && cells[i + caps] === CAPITAL) caps++;
        if (caps === 1 && letters.has(next)) { add({ n: 2, text: letters.get(next).toUpperCase() }); continue; }
        if (caps > 1) { upper = true; add({ n: caps, text: caps === 2 ? "단어표" : "구절표" }); continue; }
        if (letters.has(c)) { add({ n: 1, text: upper ? letters.get(c).toUpperCase() : letters.get(c) }); continue; }
        upper = false;
        const e = look(english, 3, cells, i);
        if (e) {
          if (e.text === "?" && isBreak(before)) add({ n: 1, text: "“" });
          else add(e);
          continue;
        }
        add({ n: 1, text: UNKNOWN });
      }
      return out;
    }

    /** cells 를 [{n: 칸 수, text: 읽은 글자}] 로. unit 은 지금 단원, ko 는 한글이 든 문장인지. */
    return (cells, unit, ko = false) =>
      unit && unit.subject === "영어" ? ueb(cells)
      : unit && unit.subject === "음악" ? formula(cells, unit)
      : ko || (unit && unit.subject === "국어") ? sentence(cells)
      : formula(cells, unit);
  };

  if (typeof module !== "undefined") module.exports = MB;
})(globalThis);
