// 연습 문제 묶기(짧은 기호·예문 3~5개 압축)와 시험 수준 4지선다 오답 생성.
(function (root) {
  const MB = (root.MB = root.MB || {});

  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  const brailleKey = (b) => MB.toCells(b).join();
  const dispKey = (p) => [p.tex, p.label || "", p.print2 || ""].join("|");
  const isPlainTeX = (tex, subject) =>
    !["국어", "영어", "음악"].includes(subject) && !tex.startsWith("fig:") && !/[가-힣$]/.test(tex) && !/^[^\x00-\x7f]+$/.test(tex);
  const sortByHash = (arr, seed, keyFn = (x) => x) =>
    arr.slice().sort((a, b) => hash(seed + "|" + keyFn(a)) - hash(seed + "|" + keyFn(b)));

  // ---- 1. 짧은 기호·예문 묶기 ----
  const packCache = new WeakMap();

  function canGroup(p, subject) {
    if (p.flag || p.print2 || p.old || (p.alt && p.alt.length) || p.tex.startsWith("fig:")) return null;
    if (/[` \n]/.test(p.braille)) return null;
    if (/<\/?\w+>/.test(p.tex)) return null;
    const texMode = isPlainTeX(p.tex, subject) ? "tex" : "plain";
    if (p.source === "규정 기호") {
      if (p.braille.length > 5 || p.tex.length > 16 || /\s/.test(p.tex)) return null;
      return `sign:${texMode}`;
    }
    // 짧은 숫자·단어·단항식·짧은 2항 연산(등식·큰 자리 쉼표 제외)은 묶는다
    if (p.braille.length <= 7 && p.tex.length <= 12 && !/[={}]/.test(p.tex)) return `${p.source}:${texMode}`;
    return null;
  }

  function makeGroup(chunk, subject) {
    const texMode = isPlainTeX(chunk[0].tex, subject);
    const isSign = chunk[0].source === "규정 기호";
    const hints = [...new Set(chunk.map((x) => x.hint))].slice(0, 2).join(" ");
    const out = {
      id: `${chunk[0].id}~${chunk.length}`,
      source: chunk[0].source,
      tex: texMode ? chunk.map((x) => x.tex).join("\\quad ") : chunk.map((x) => x.tex).join("  "),
      braille: chunk.map((x) => x.braille).join("`"),
      hint: hints,
      article: chunk[0].article,
      ko: chunk.some((x) => x.ko),
      writeHint: "빈칸(스페이스)으로 띄어 차례대로 적으세요",
      items: chunk,
      isTeX: texMode,
    };
    if (isSign) out.label = chunk.map((x) => x.label || x.tex).join(", ");
    return out;
  }

  function splitEven(buf, subject) {
    if (buf.length <= 1) return buf;
    const maxLen = Math.max(...buf.map((x) => x.braille.length));
    const maxSize = maxLen <= 3 ? 5 : maxLen <= 5 ? 4 : 3;
    const parts = Math.ceil(buf.length / maxSize);
    const base = Math.floor(buf.length / parts), extra = buf.length % parts;
    const out = [];
    let at = 0;
    for (let i = 0; i < parts; i++) {
      const len = base + (i < extra ? 1 : 0);
      out.push(makeGroup(buf.slice(at, at + len), subject));
      at += len;
    }
    return out;
  }

  /** 단원의 짧은 기호·예문을 3~5개씩 묶어 연습용 문제 목록을 만든다. 원본 u.problems는 건드리지 않는다. */
  MB.packProblems = (unit) => {
    if (packCache.has(unit)) return packCache.get(unit);
    const out = [];
    let buf = [], bufKey = null;
    const flush = () => { if (buf.length) out.push(...splitEven(buf, unit.subject)); buf = []; bufKey = null; };
    for (const p of unit.problems) {
      const k = canGroup(p, unit.subject);
      if (!k) { flush(); out.push(p); continue; }
      if (bufKey && bufKey !== k) flush();
      bufKey = k;
      buf.push(p);
    }
    flush();
    packCache.set(unit, out);
    return out;
  };

  /** 단원의 배우기 참고표(notes.samples)에만 들어 있는 규정 예문을 문제 형태로 꺼낸다. */
  MB.unitNoteExamples = (unit) => {
    const existing = new Set(unit.problems.map((p) => p.braille));
    const out = [];
    let idx = 0;
    for (const n of unit.notes || []) {
      for (const [tex, braille, name, text] of n.samples || []) {
        if (!braille || existing.has(braille)) continue;
        existing.add(braille);
        idx++;
        out.push({
          id: `${unit.id}-n${String(idx).padStart(2, "0")}`,
          source: "규정 예문",
          tex,
          braille,
          hint: text || name || "",
          article: n.article || 0,
          ko: unit.subject === "국어",
        });
      }
    }
    return out;
  };

  /** 단원의 100% 규정 원문(규정 예문 + 참고표 예문 최우선, 부족 시 규정 기호)을 4줄 문단·수식 세트로 묶는다. */
  MB.buildParagraphDeck = (unit, size = 4) => {
    const regEx = [
      ...unit.problems.filter((p) => !p.old && p.source === "규정 예문"),
      ...MB.unitNoteExamples(unit),
    ];
    const regSign = unit.problems.filter((p) => !p.old && p.source === "규정 기호");
    const src = regEx.length >= 4 ? [...regEx, ...regSign] : [...regEx, ...regSign, ...unit.problems.filter((p) => !p.old && p.source === "AI 출제")];
    const groupable = [], standalone = [];
    for (const p of src) {
      if (p.tex.startsWith("fig:") || p.braille.includes("\n") || (p.alt && p.alt.length)) standalone.push(p);
      else groupable.push(p);
    }
    const out = [];
    for (let i = 0; i < groupable.length; i += size) {
      const chunk = groupable.slice(i, i + size);
      if (chunk.length === 1) { out.push({ ...chunk[0], kind: "write", problem: chunk[0] }); continue; }
      const p = {
        id: `${unit.id}:para:${i / size + 1}`,
        source: "규정 문단",
        tex: chunk.map((x) => x.tex).join("\n"),
        braille: chunk.map((x) => x.braille).join("\n"),
        hint: [...new Set(chunk.map((x) => x.hint))].slice(0, 3).join(" / "),
        article: chunk[0].article,
        ko: chunk.some((x) => x.ko),
        writeHint: `총 ${chunk.length}줄(규정 예문)을 차례대로 점역하세요 (줄바꿈: Shift+Enter)`,
        paragraph: true,
        lines: chunk,
      };
      out.push({ ...p, kind: "write", problem: p });
    }
    for (const p of standalone) out.push({ ...p, kind: "write", problem: p });
    return out;
  };

  MB.buildDeck = (problems, mode = "mix") => {
    const writes = problems.map((p) => ({ ...p, kind: "write", problem: p }));
    const reads = problems.map((p) => ({ ...p, id: p.id + ":r", kind: "read", problem: p }));
    if (mode === "write") return writes;
    if (mode === "read") return reads;
    const shift = reads.length > 1 ? Math.max(1, Math.min(3, Math.floor(reads.length / 2))) : 0;
    const rotated = reads.slice(shift).concat(reads.slice(0, shift));
    const out = [];
    for (let i = 0; i < writes.length; i++) {
      const flip = (hash(writes[i].id) & 1) === 1;
      out.push(flip ? rotated[i] : writes[i], flip ? writes[i] : rotated[i]);
    }
    return out;
  };

  MB.allItems = (problems) => [...MB.buildDeck(problems, "write"), ...MB.buildDeck(problems, "read")];

  // ---- 2. 점자 거리 계산 (유사 기호·그림 선별용) ----
  const POP = Array.from({ length: 65 }, (_, n) => { let c = 0, v = n; while (v) { c += v & 1; v >>= 1; } return c; });
  function brailleDist(a, b) {
    const n = Math.min(a.length, b.length);
    let d = Math.abs(a.length - b.length) * 5;
    for (let i = 0; i < n; i++) d += POP[(a[i] ^ b[i]) & 63];
    return d;
  }

  // ---- 3. 시험 수준 오답 변형기 ----
  const DIGIT_SWAP = {
    "0": ["8", "9", "6"], "1": ["2", "5", "4"], "2": ["1", "3", "6"], "3": ["2", "4", "9"],
    "4": ["5", "6", "7"], "5": ["4", "8", "1"], "6": ["4", "7", "2"], "7": ["6", "8", "4"],
    "8": ["7", "5", "0"], "9": ["0", "3", "5"],
  };
  const CMD_SWAP = {
    "\\times": ["\\div", "\\cdot", "+"], "\\div": ["\\times", "\\cdot", "-"], "\\cdot": ["\\times", "\\div", "+"],
    "\\pm": ["\\mp", "+", "-"], "\\mp": ["\\pm", "-", "+"],
    "\\neq": ["=", "\\leq", "\\geq"],
    "\\leq": ["\\geq", "<", "\\nleq"], "\\geq": ["\\leq", ">", "\\ngeq"],
    "\\nleq": ["\\ngeq", "\\leq", "\\nless"], "\\ngeq": ["\\nleq", "\\geq", "\\ngtr"],
    "\\nless": ["\\ngtr", "<", "\\nleq"], "\\ngtr": ["\\nless", ">", "\\ngeq"],
    "\\sin": ["\\cos", "\\tan"], "\\cos": ["\\sin", "\\tan"], "\\tan": ["\\sin", "\\cos"],
    "\\csc": ["\\sec", "\\cot"], "\\sec": ["\\csc", "\\cot"], "\\cot": ["\\tan", "\\sec"],
    "\\sinh": ["\\cosh", "\\tanh"], "\\cosh": ["\\sinh", "\\tanh"], "\\tanh": ["\\sinh", "\\cosh"],
    "\\arcsin": ["\\arccos", "\\arctan"], "\\arccos": ["\\arcsin", "\\arctan"], "\\arctan": ["\\arcsin", "\\arccos"],
    "\\subset": ["\\supset", "\\subseteq", "\\in"], "\\supset": ["\\subset", "\\supseteq", "\\ni"],
    "\\subseteq": ["\\supseteq", "\\subset"], "\\supseteq": ["\\subseteq", "\\supset"],
    "\\in": ["\\ni", "\\notin", "\\subset"], "\\ni": ["\\in", "\\supset"], "\\notin": ["\\in", "\\neq"],
    "\\cup": ["\\cap"], "\\cap": ["\\cup"], "\\land": ["\\lor"], "\\lor": ["\\land"],
    "\\rightarrow": ["\\leftarrow", "\\leftrightarrow"], "\\leftarrow": ["\\rightarrow", "\\leftrightarrow"],
    "\\leftrightarrow": ["\\rightarrow", "\\leftarrow"], "\\rightleftharpoons": ["\\leftrightarrow", "\\rightarrow"],
    "\\Rightarrow": ["\\Leftarrow", "\\Leftrightarrow"], "\\Leftarrow": ["\\Rightarrow", "\\Leftrightarrow"],
    "\\Leftrightarrow": ["\\Rightarrow", "\\Leftarrow"],
    "\\uparrow": ["\\downarrow"], "\\downarrow": ["\\uparrow"],
    "\\alpha": ["\\beta", "\\gamma", "\\delta"], "\\beta": ["\\alpha", "\\gamma"], "\\gamma": ["\\alpha", "\\delta"],
    "\\delta": ["\\gamma", "\\beta", "\\theta"], "\\theta": ["\\phi", "\\psi", "\\delta"],
    "\\phi": ["\\psi", "\\theta"], "\\psi": ["\\phi", "\\theta"], "\\pi": ["\\sigma", "\\omega"],
    "\\lambda": ["\\mu", "\\gamma"], "\\mu": ["\\lambda", "\\nu"], "\\sigma": ["\\omega", "\\pi"], "\\omega": ["\\sigma", "\\pi"],
    "\\parallel": ["\\perp", "="], "\\perp": ["\\parallel", "\\angle"],
    "\\equiv": ["\\sim", "\\cong", "="], "\\sim": ["\\equiv", "\\cong"], "\\cong": ["\\equiv", "\\sim"],
    "\\fallingdotseq": ["\\approx", "="], "\\approx": ["\\fallingdotseq", "="],
    "\\forall": ["\\exists"], "\\exists": ["\\forall"], "\\lim": ["\\sum", "\\int"],
  };
  const OP_SWAP = { "+": ["-", "\\times"], "-": ["+", "\\div"], "<": [">", "\\leq"], ">": ["<", "\\geq"], "=": ["\\neq", "<", ">"] };
  const VAR_SWAP = { x: ["y", "z"], y: ["x", "z"], z: ["x", "y"], a: ["b", "c"], b: ["a", "c"], c: ["a", "b"], m: ["n", "k"], n: ["m", "k"], p: ["q", "r"], q: ["p", "r"], f: ["g", "h"], g: ["f", "h"], t: ["s", "u"] };
  const ELEM_SWAP = { H: ["O", "N"], O: ["S", "N"], C: ["N", "S"], N: ["C", "P"], S: ["O", "P"], P: ["S", "N"], F: ["I", "B"], Cl: ["Br", "F"], Na: ["Mg", "K"], Ca: ["Mg", "Ba"], Fe: ["Cu", "Zn"], Cu: ["Fe", "Zn"] };

  function balanced(s) {
    let d = 0;
    for (const ch of s) { if (ch === "{") d++; else if (ch === "}") { if (--d < 0) return false; } }
    return d === 0;
  }

  /** 여러 티어에서 하나씩 라운드로빈으로 뽑아 다양한 함정 보기가 섞이게 한다 */
  function interleave(tiers, seed) {
    const queues = tiers.map((t, i) => sortByHash([...new Set(t)], `${seed}:t${i}`));
    const out = [], seen = new Set();
    let more = true;
    while (more) {
      more = false;
      for (const q of queues) {
        while (q.length) {
          const v = q.shift();
          if (!seen.has(v)) { seen.add(v); out.push(v); more = true; break; }
        }
      }
    }
    return out;
  }

  function safeReplaceToken(tokens, i, rep) {
    const a = tokens.slice();
    const next = tokens[i + 1] || "";
    a[i] = rep.startsWith("\\") && /^[A-Za-z]/.test(next) ? rep + " " : rep;
    return a.join("");
  }

  function mutateFormula(tex, seed) {
    const tokens = tex.match(/\\[a-zA-Z]+|\\.|[{}()[\]]|\d|[A-Za-z]+|[+\-=<>,.:;/|!?^_]|./g) || [];
    const tOps = [], tNums = [], tVars = [];
    const push = (bucket, s) => { if (s !== tex && balanced(s)) bucket.push(s); };
    const envArg = new Set();
    for (let i = 0; i < tokens.length - 2; i++) {
      if ((tokens[i] === "\\begin" || tokens[i] === "\\end") && tokens[i + 1] === "{") {
        for (let j = i + 2; j < tokens.length && tokens[j] !== "}"; j++) envArg.add(j);
      }
    }
    // 티어 1: 연산자·명령어 치환
    tokens.forEach((tk, i) => {
      if (envArg.has(i)) return;
      if (CMD_SWAP[tk]) {
        for (const rep of CMD_SWAP[tk]) push(tOps, safeReplaceToken(tokens, i, rep));
      } else if (OP_SWAP[tk]) {
        const prev = tokens[i - 1];
        if (tk === "=" && prev === "\\") return;
        for (const rep of OP_SWAP[tk]) {
          if ((rep === "\\times" || rep === "\\div") && (i === 0 || prev === "^" || prev === "{" || prev === "(" || prev === "<" || prev === ">")) continue;
          if (tk === "=" && prev === "{" && tokens[i + 1] === "}") continue;
          push(tOps, safeReplaceToken(tokens, i, rep));
        }
      }
    });
    // 티어 2: 숫자 1자리 치환 (0이 아닌 자릿수를 우선으로 바꿔 자연스러운 오답)
    tokens.forEach((tk, i) => {
      if (!/^\d$/.test(tk) || envArg.has(i)) return;
      const isLead = (i === 0 || !/\d/.test(tokens[i - 1])) && (tokens[i + 1] === "{" || /^\d$/.test(tokens[i + 1] || ""));
      for (const rep of DIGIT_SWAP[tk]) {
        if (isLead && rep === "0") continue;
        push(tNums, safeReplaceToken(tokens, i, rep));
      }
    });
    // 티어 3: 변수·화학 원소 치환
    tokens.forEach((tk, i) => {
      if (envArg.has(i) || !/^[A-Za-z]+$/.test(tk)) return;
      if (tokens[i - 1] === "\\" || tokens[i - 2] === "\\begin" || tokens[i - 2] === "\\end") return;
      if (tk.length === 1 && VAR_SWAP[tk]) {
        for (const rep of VAR_SWAP[tk]) push(tVars, safeReplaceToken(tokens, i, rep));
      } else if (/^[A-Z][a-z]?$/.test(tk) && ELEM_SWAP[tk]) {
        for (const rep of ELEM_SWAP[tk]) push(tVars, safeReplaceToken(tokens, i, rep));
      } else if (/[A-Z]/.test(tk)) {
        for (const [el, reps] of Object.entries(ELEM_SWAP)) {
          if (el.length === 1 && tk.includes(el)) {
            for (const rep of reps) push(tVars, safeReplaceToken(tokens, i, tk.replace(el, rep)));
          }
        }
      }
    });
    return interleave([tOps, tNums, tVars], seed);
  }

  // 한글 점자 혼동 자모표 (자연스러운 기본 모음·자음 우선)
  const CHO_MAP = { 0: [2, 3, 1, 15], 1: [0, 4, 10], 2: [0, 3, 6], 3: [2, 16, 4, 0], 4: [3, 8, 1], 5: [0, 2, 9], 6: [2, 7, 11], 7: [6, 17, 8, 18], 8: [7, 4, 10], 9: [12, 10, 5], 10: [9, 13, 1], 11: [6, 18, 2], 12: [14, 9, 13], 13: [12, 10, 4], 14: [12, 15, 16], 15: [0, 16, 17], 16: [3, 15, 17], 17: [7, 16, 18], 18: [11, 7, 17] };
  const JUNG_MAP = { 0: [4, 1, 8], 1: [5, 0, 6], 2: [6, 0, 4], 3: [7, 2, 1], 4: [0, 5, 8], 5: [1, 4, 20], 6: [2, 4, 13], 7: [3, 6, 5], 8: [13, 0, 4], 9: [14, 8, 0], 10: [15, 9, 11], 11: [16, 1, 19], 12: [17, 8, 13], 13: [8, 18, 4], 14: [9, 13, 4], 15: [10, 14, 5], 16: [11, 13, 20], 17: [12, 13, 8], 18: [20, 4, 13], 19: [20, 16, 11], 20: [18, 5, 4] };
  const JONG_MAP = { 0: [1, 4, 8, 16, 21], 1: [4, 8, 17, 21], 2: [1, 20], 4: [1, 8, 16, 21], 7: [4, 8, 19], 8: [1, 4, 16, 21], 16: [4, 17, 21, 8], 17: [16, 1, 19], 19: [7, 20, 22, 1], 20: [19, 2, 22], 21: [4, 16, 1, 8], 22: [23, 19, 7], 23: [22, 24, 25], 24: [1, 25, 26], 25: [7, 24, 26], 26: [17, 25, 27], 27: [21, 26, 4] };
  const KO_WORDS = ["그래서", "그러나", "그러면", "그러므로", "그런데", "그리고", "그리하여"];
  const KO_PUNCT = { ".": ["?", "!"], "?": [".", "!"], "!": [".", "?"], "·": [":", ","], ":": [";", "·"], ";": [":", ","] };
  const ROMAN_SWAP = { a: "e", b: "d", c: "e", d: "b", e: "a", f: "h", g: "q", h: "f", i: "j", j: "i", k: "l", l: "k", m: "n", n: "m", o: "u", p: "q", q: "p", r: "s", s: "t", t: "s", u: "o", v: "w", w: "v", x: "z", y: "v", z: "x" };

  function mutateHangulChar(ch, mode) {
    const code = ch.charCodeAt(0) - 0xac00;
    if (code < 0 || code >= 11172) return [];
    const l = Math.floor(code / 588), v = Math.floor(code / 28) % 21, t = code % 28;
    const mk = (L, V, T) => String.fromCharCode(0xac00 + (L * 21 + V) * 28 + T);
    if (mode === "v") return (JUNG_MAP[v] || []).map((nv) => mk(l, nv, t));
    if (mode === "l") return (CHO_MAP[l] || []).map((nl) => mk(nl, v, t));
    if (mode === "t") return (JONG_MAP[t] || (t ? [0, 1, 4, 8] : [1, 4, 8])).map((nt) => mk(l, v, nt));
    return [];
  }

  function mutateKorean(tex, seed) {
    const segs = tex.split(/(\$[^$]+\$|«[^»]*»|<\/?\w+>|\n)/).filter((s) => s !== "");
    const tSpecial = [], tNumPunct = [], tHangul = [];
    const push = (bucket, arr) => { const s = arr.join(""); if (s !== tex) bucket.push(s); };

    for (let si = 0; si < segs.length; si++) {
      const seg = segs[si];
      if (!seg) continue;
      // 티어 1a: 내장 수식($...$) 변형 (화학식·수학 문장제에서 핵심!)
      if (seg.startsWith("$") && seg.endsWith("$") && seg.length > 2) {
        for (const f of mutateFormula(seg.slice(1, -1), seed + ":f").slice(0, 5)) {
          const a = segs.slice(); a[si] = "$" + f + "$"; push(tSpecial, a);
        }
        continue;
      }
      if (/^[«<\n]/.test(seg)) continue;
      // 티어 1b: 약어 치환
      for (const w of KO_WORDS) {
        if (seg.includes(w)) {
          for (const rep of KO_WORDS) if (rep !== w) { const a = segs.slice(); a[si] = seg.replace(w, rep); push(tSpecial, a); }
        }
      }
      // 티어 2a: 숫자 1자리 변형
      for (let i = 0; i < seg.length; i++) {
        if (/\d/.test(seg[i])) {
          const isLead = (i === 0 || !/\d/.test(seg[i - 1])) && /\d|,/.test(seg[i + 1] || "");
          for (const rep of DIGIT_SWAP[seg[i]]) {
            if (isLead && rep === "0") continue;
            const a = segs.slice(); a[si] = seg.slice(0, i) + rep + seg.slice(i + 1); push(tNumPunct, a);
          }
        }
      }
      // 티어 2b: 로마자·문장부호 변형
      const rPos = [];
      for (let i = 0; i < seg.length; i++) if (/[A-Za-z]/.test(seg[i])) rPos.push(i);
      for (const i of rPos.slice(0, 4)) {
        const ch = seg[i], lo = ch.toLowerCase(), rep = ROMAN_SWAP[lo];
        if (rep) {
          const outCh = ch === lo ? rep : rep.toUpperCase();
          const a = segs.slice(); a[si] = seg.slice(0, i) + outCh + seg.slice(i + 1); push(tNumPunct, a);
        }
      }
      const pairs = [["“", "”", "‘", "’"], ["‘", "’", "“", "”"], ["(", ")", "[", "]"], ["[", "]", "(", ")"], ["「", "」", "『", "』"], ["『", "』", "「", "」"], ["〈", "〉", "《", "》"], ["《", "》", "〈", "〉"]];
      for (const [o1, c1, o2, c2] of pairs) {
        if (seg.includes(o1) && seg.includes(c1)) {
          const a = segs.slice(); a[si] = seg.replace(o1, o2).replace(c1, c2); push(tNumPunct, a);
        }
      }
      for (let i = seg.length - 1; i >= 0; i--) {
        if (KO_PUNCT[seg[i]]) {
          for (const rep of KO_PUNCT[seg[i]]) {
            const a = segs.slice(); a[si] = seg.slice(0, i) + rep + seg.slice(i + 1); push(tNumPunct, a);
          }
          break;
        }
      }
      // 티어 3: 한글 음절 변형
      const hPos = [];
      for (let i = 0; i < seg.length; i++) if (seg.charCodeAt(i) >= 0xac00 && seg.charCodeAt(i) <= 0xd7a3) hPos.push(i);
      const sample = sortByHash(hPos, seed + ":h", String).slice(0, 6);
      for (const i of sample) {
        for (const mode of ["v", "l", "t"]) {
          for (const rep of mutateHangulChar(seg[i], mode).slice(0, 2)) {
            const a = segs.slice(); a[si] = seg.slice(0, i) + rep + seg.slice(i + 1); push(tHangul, a);
          }
        }
      }
    }
    // 약어·내장수식이 충분하면 최우선으로 쓰고, 그다음 숫자·부호·한글을 채운다
    const ordered = [
      ...sortByHash([...new Set(tSpecial)], seed + ":sp"),
      ...interleave([tNumPunct, tHangul], seed + ":rest"),
    ];
    return [...new Set(ordered)];
  }

  function mutateText(tex, subject, seed) {
    if (tex.startsWith("fig:")) return [];
    if (["국어", "영어", "음악"].includes(subject) || /[가-힣$]/.test(tex)) return mutateKorean(tex, seed);
    if (/^[^\x00-\x7f]+$/.test(tex)) return [];
    return mutateFormula(tex, seed);
  }

  /** 묶음 문제의 함정 보기 3개를 만든다 (항목 1개 치환·변형 또는 인접 순서 뒤바꿈) */
  function mutateGroup(problem, unit, allUnits) {
    const items = problem.items, isSign = problem.source === "규정 기호";
    const wantBraille = new Set(items.map((x) => brailleKey(x.braille)));
    const wantTex = new Set(items.map((x) => x.tex));
    const unitPool = unit.problems
      .filter((p) => (p.source === "규정 기호") === isSign && !p.tex.startsWith("fig:") && !/[` \n]/.test(p.braille))
      .map((p) => [p, true]);
    const otherPool = allUnits
      .filter((u) => u.subject === unit.subject && u.id !== unit.id)
      .flatMap((u) => u.problems
        .filter((p) => (p.source === "규정 기호") === isSign && !p.tex.startsWith("fig:") && !/[` \n]/.test(p.braille))
        .map((p) => [p, false]));
    const samePool = [...unitPool, ...otherPool];

    const mk = (arr) => ({
      tex: problem.isTeX ? arr.map((x) => x.tex).join("\\quad ") : arr.map((x) => x.tex).join("  "),
      label: isSign ? arr.map((x) => x.label || x.tex).join(", ") : undefined,
    });
    const out = [], used = new Set([dispKey({ tex: problem.tex, label: problem.label, print2: "" })]);
    const add = (arr) => {
      const m = mk(arr), k = dispKey({ tex: m.tex, label: m.label, print2: "" });
      if (used.has(k)) return false;
      used.add(k);
      out.push({ problem: { ...problem, tex: m.tex, label: m.label, print2: undefined, braille: null, alt: undefined }, correct: false });
      return true;
    };

    const order = sortByHash(items.map((_, i) => i), problem.id + ":idx", String);
    for (const idx of order) {
      if (out.length >= 3) break;
      const target = items[idx];
      if (!isSign) {
        // 비기호 묶음: 해당 항목 자체의 미세 변형(묶음 내 기존 항목과 겹치지 않는 것만)
        for (const mt of mutateText(target.tex, unit.subject, problem.id + ":m:" + idx)) {
          if (wantTex.has(mt)) continue;
          const arr = items.slice(); arr[idx] = { ...target, tex: mt };
          if (add(arr)) break;
        }
        continue;
      }
      // 기호 묶음: 같은 단원 최우선 + 점자 해밍 거리가 가장 가까운 기호로 치환
      const tCells = MB.toCells(target.braille);
      const tTeX = isPlainTeX(target.tex, unit.subject);
      const sim = samePool
        .filter(([c]) => c.id !== target.id && !wantBraille.has(brailleKey(c.braille)) && !wantTex.has(c.tex) &&
          isPlainTeX(c.tex, unit.subject) === tTeX && c.tex.length <= 16 && !/\s/.test(c.tex))
        .sort(([a, sa], [b, sb]) => {
          const da = brailleDist(tCells, MB.toCells(a.braille)) + (sa ? 0 : 100);
          const db = brailleDist(tCells, MB.toCells(b.braille)) + (sb ? 0 : 100);
          return da !== db ? da - db : hash(problem.id + ":" + a.id) - hash(problem.id + ":" + b.id);
        });
      for (const [rep] of sim.slice(0, 3)) {
        const arr = items.slice(); arr[idx] = rep;
        if (add(arr)) break;
      }
    }
    // 부족하면 인접 두 항목 순서 뒤바꿈 (점자가 서로 다른 두 항목일 때만)
    for (let i = 0; i < items.length - 1 && out.length < 3; i++) {
      if (brailleKey(items[i].braille) === brailleKey(items[i + 1].braille)) continue;
      const arr = items.slice();
      [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
      add(arr);
    }
    // 그래도 부족하면 같은 단원 항목 치환
    if (out.length < 3) {
      for (const idx of order) {
        if (out.length >= 3) break;
        const target = items[idx], tCells = MB.toCells(target.braille), tTeX = isPlainTeX(target.tex, unit.subject);
        const sim = unitPool
          .filter(([c]) => c.id !== target.id && !wantBraille.has(brailleKey(c.braille)) && !wantTex.has(c.tex) && isPlainTeX(c.tex, unit.subject) === tTeX)
          .sort(([a], [b]) => brailleDist(tCells, MB.toCells(a.braille)) - brailleDist(tCells, MB.toCells(b.braille)));
        for (const [rep] of sim.slice(0, 3)) {
          const arr = items.slice(); arr[idx] = rep;
          if (add(arr)) break;
        }
      }
    }
    return out.slice(0, 3);
  }

  /** 읽기 문제(점자 → 묵자)의 4지선다 보기를 만든다. 시험 난이도로 유사 오답을 우선 생성한다. */
  MB.makeChoices = (problem, unit, allUnits) => {
    const cleanCorrect = { ...problem, print2: problem.print2 };
    const picked = [];
    const usedDisp = new Set([dispKey(cleanCorrect)]);

    // A. 묶음 문제: 묶음 내 1곳 변형·치환·순서바꿈
    if (problem.items && problem.items.length >= 2) {
      picked.push(...mutateGroup(problem, unit, allUnits));
      for (const x of picked) usedDisp.add(dispKey(x.problem));
    }
    // B. 단독 예문/AI(그림·옛글자·단독기호 제외): 정답 자체를 1~2곳 미세 변형
    else if (problem.source !== "규정 기호" && !problem.old && !problem.tex.startsWith("fig:")) {
      const muts = mutateText(problem.tex, unit.subject, problem.id);
      for (const mt of muts) {
        if (picked.length >= 3) break;
        const fake = { ...problem, tex: mt, braille: null, alt: undefined };
        const dk = dispKey(fake);
        if (usedDisp.has(dk)) continue;
        usedDisp.add(dk);
        picked.push({ problem: fake, correct: false });
      }
    }

    // C. 단독 기호·그림·옛글자 또는 부족분: 점자 유사도(길이+해밍거리)가 가장 가까운 후보 선별
    if (picked.length < 3) {
      const wantBraille = new Set([problem.braille, ...(problem.alt || [])].map(brailleKey));
      const wantCells = MB.toCells(problem.braille);
      const isSign = problem.source === "규정 기호", isFig = problem.tex.startsWith("fig:");
      const rank = (c, sameUnit) => {
        const cFig = c.tex.startsWith("fig:"), cSign = c.source === "규정 기호";
        let score = brailleDist(wantCells, MB.toCells(c.braille));
        if (isFig !== cFig) score += 1000;
        if (isSign !== cSign) score += 100;
        if (!sameUnit) score += 30;
        return score;
      };
      const allCands = [
        ...unit.problems.map((p) => [p, true]),
        ...allUnits.filter((u) => u.subject === unit.subject && u.id !== unit.id).flatMap((u) => u.problems.map((p) => [p, false])),
      ].sort((a, b) => {
        const ra = rank(a[0], a[1]), rb = rank(b[0], b[1]);
        return ra !== rb ? ra - rb : hash(problem.id + ":" + a[0].id) - hash(problem.id + ":" + b[0].id);
      });
      for (const [cand] of allCands) {
        if (picked.length >= 3) break;
        const dk = dispKey(cand);
        if (usedDisp.has(dk)) continue;
        const clash = [cand.braille, ...(cand.alt || [])].some((b) => wantBraille.has(brailleKey(b)));
        if (clash) continue;
        usedDisp.add(dk);
        picked.push({ problem: cand, correct: false });
      }
    }

    return [{ problem: cleanCorrect, correct: true }, ...picked.slice(0, 3)].sort(
      (a, b) => hash(problem.id + "|pos|" + a.problem.tex + "|" + (a.problem.label || "")) -
                hash(problem.id + "|pos|" + b.problem.tex + "|" + (b.problem.label || ""))
    );
  };

  // ---- 4. 기출 스타일 점자 교정(바른 점자 고르기) 4지선다 & 모의고사 편성 ----
  const normCells = (cells) => MB.lines(cells).map((r) => r.join(",")).join("\n");
  const MARK_MASKS = new Set([60, 48, 32, 56, 24, 40, 16, 8]); // 수표(#), 56점(;), 6점(,), 456점(_), 45점(^), 46점(.), 5점("), 4점(@)

  /** 묵자 1개에 대해 바른 점자 1개 + 시험 실수 기반 오답 점자 3개를 만든다. */
  MB.makeBrailleChoices = (problem, unit, allUnits) => {
    const want = MB.toCells(problem.braille);
    const wantKey = normCells(want);
    const banned = new Set([wantKey, ...(problem.alt || []).map((a) => normCells(MB.toCells(a)))]);
    const isLoose = problem.tex.startsWith("fig:") && problem.braille.includes("\n");

    const tMark = [], tSpace = [], tDot = [];
    const seenCand = new Set(banned);
    const push = (bucket, cells, flaw) => {
      if (!cells.length) return;
      const k = normCells(cells);
      if (!k || seenCand.has(k)) return;
      seenCand.add(k);
      bucket.push({ cells, ascii: MB.toBrf(cells), correct: false, flaw });
    };

    // 티어 1: 표지(수표·로마자표·대문자표 등) 누락 또는 중복
    if (want.length >= 2) {
      want.forEach((m, i) => {
        if (!MARK_MASKS.has(m)) return;
        const drop = want.slice(0, i).concat(want.slice(i + 1));
        push(tMark, drop, "표지 누락");
        const dup = want.slice(0, i).concat([m, m], want.slice(i + 1));
        push(tMark, dup, "표지 중복");
      });
    }

    // 티어 2: 띄어쓰기 오류 (빈칸 삭제 또는 중간 삽입)
    if (!isLoose && want.length >= 3) {
      want.forEach((m, i) => {
        if (m === 0 && i > 0 && i < want.length - 1) {
          push(tSpace, want.slice(0, i).concat(want.slice(i + 1)), "띄어쓰기 붙임");
        }
      });
      for (let i = 1; i < want.length; i++) {
        if (want[i - 1] > 0 && want[i - 1] < 64 && want[i] > 0 && want[i] < 64) {
          push(tSpace, want.slice(0, i).concat([0], want.slice(i)), "불필요한 띄어쓰기");
        }
      }
    }

    // 티어 3: 1점 추가/누락(실수 점형) 및 인접 2칸 뒤바뀜
    const solidIdx = [];
    want.forEach((m, i) => { if (m > 0 && m < 64) solidIdx.push(i); });
    for (const i of solidIdx) {
      for (let bit = 0; bit < 6; bit++) {
        const next = want[i] ^ (1 << bit);
        if (next <= 0 || next > 63) continue;
        const copy = want.slice();
        copy[i] = next;
        push(tDot, copy, "점형 1점 오차");
      }
    }
    for (let k = 1; k < solidIdx.length; k++) {
      const a = solidIdx[k - 1], b = solidIdx[k];
      if (b === a + 1 && want[a] !== want[b]) {
        const copy = want.slice();
        copy[a] = want[b]; copy[b] = want[a];
        push(tDot, copy, "칸 순서 바뀜");
      }
    }

    // 티어별 라운드로빈으로 다양한 실수 유형 3개 선별
    const queues = [tSpace, tMark, tDot].map((arr, ti) =>
      sortByHash(arr, `${problem.id}:p${ti}`, (x) => x.ascii));
    const picked = [];
    let more = true;
    while (picked.length < 3 && more) {
      more = false;
      for (const q of queues) {
        if (picked.length >= 3) break;
        if (q.length) { picked.push(q.shift()); more = true; }
      }
    }

    // 부족분 보충: 같은 과목 내 점자 거리가 가까운 다른 문제
    if (picked.length < 3) {
      const pool = [
        ...unit.problems,
        ...allUnits.filter((u) => u.subject === unit.subject && u.id !== unit.id).flatMap((u) => u.problems),
      ].sort((a, b) => brailleDist(want, MB.toCells(a.braille)) - brailleDist(want, MB.toCells(b.braille)));
      for (const cand of pool) {
        if (picked.length >= 3) break;
        const cc = MB.toCells(cand.braille);
        const k = normCells(cc);
        if (!k || seenCand.has(k)) continue;
        seenCand.add(k);
        picked.push({ cells: cc, ascii: MB.toBrf(cc), correct: false, flaw: "유사 점형" });
      }
    }

    const correctItem = { cells: want, ascii: MB.toBrf(want), correct: true, flaw: "" };
    return [correctItem, ...picked.slice(0, 3)].sort(
      (a, b) => hash(problem.id + "|bpos|" + a.ascii) - hash(problem.id + "|bpos|" + b.ascii)
    );
  };

  function shuffleCopy(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** 오기 점자 교정 주관식 1문항을 만든다 (수학·과학·영어·음악용). */
  MB.makeProofFix = (problem, unit, allUnits) => {
    const choices = MB.makeBrailleChoices(problem, unit, allUnits);
    const bad = choices.find((c) => !c.correct);
    return {
      unit,
      problem,
      kind: "fix",
      fixKind: "braille",
      wrongBraille: bad.ascii,
      flaw: bad.flaw,
    };
  };

  function makeSpellingFix(item, koUnit) {
    return {
      unit: koUnit,
      problem: {
        id: item.id,
        source: "맞춤법 교정",
        tex: item.rightText,
        braille: item.braille,
        alt: item.alt,
        hint: item.hint,
        article: 0,
        ko: true,
        wrongText: item.wrongText,
        wrongWord: item.wrongWord,
        rightWord: item.rightWord,
        rightText: item.rightText,
      },
      kind: "fix",
      fixKind: "spelling",
      wrongBraille: item.wrongBraille,
      flaw: `${item.wrongWord} → ${item.rightWord}`,
    };
  }

  function buildParagraphPool(units, subjects) {
    // 100% 규정집 원문(규정 예문 + 참고표 예문)을 최우선으로 문단·수식 세트를 구성한다 (AI 출제 제외)
    const rawEx = units
      .filter((u) => subjects.includes(u.subject))
      .flatMap((u) => [
        ...u.problems.filter((p) => !p.old && p.source === "규정 예문"),
        ...MB.unitNoteExamples(u),
      ].filter((p) => !p.tex.startsWith("fig:") && !p.braille.includes("\n") && !(p.alt && p.alt.length))
       .map((p) => ({ unit: u, problem: p })));
    const rawSign = units
      .filter((u) => subjects.includes(u.subject))
      .flatMap((u) => u.problems
        .filter((p) => !p.old && p.source === "규정 기호" && !p.tex.startsWith("fig:") && !p.braille.includes("\n") && !(p.alt && p.alt.length))
        .map((p) => ({ unit: u, problem: p })));
    const rich = shuffleCopy(rawEx.filter((x) => MB.toCells(x.problem.braille).length >= 5));
    const restEx = shuffleCopy(rawEx.filter((x) => MB.toCells(x.problem.braille).length < 5));
    const ordered = [...rich, ...restEx, ...shuffleCopy(rawSign)];
    const groups = [];
    for (let i = 0; i + 4 <= ordered.length && groups.length < 12; i += 4) {
      const chunk = ordered.slice(i, i + 4);
      const u0 = chunk[0].unit;
      const lines = chunk.map((x) => ({ ...x.problem, subject: x.unit.subject }));
      const p = {
        id: `exam-para-${i / 4 + 1}`,
        source: "규정 문단 점역",
        tex: lines.map((x) => x.tex).join("\n"),
        braille: lines.map((x) => x.braille).join("\n"),
        hint: [...new Set(lines.map((x) => x.hint))].slice(0, 3).join(" / "),
        article: lines[0].article,
        ko: lines.some((x) => x.ko),
        writeHint: "규정 예문 4줄을 차례대로 점역하세요 (줄바꿈: Enter 또는 Shift+Enter)",
        paragraph: true,
        lines,
      };
      groups.push({ unit: u0, problem: p, kind: "write" });
    }
    return groups;
  }

  /**
   * 실전 모의고사 편성 (100% 규정집 원문 기반, AI 출제 제외).
   * - mode "mixed" (기본, 10문항 · 점역 80% / 객관식 20%):
   *   1~6번 문단·수식 세트 점역(각 4줄, 규정 예문 최우선) + 7~8번 점자 교정 주관식 + 9번 점자 읽기 + 10번 바른 점자 고르기
   * - mode "fix" (교정 주관식 집중, 10문항):
   *   국어는 한글 맞춤법 점자 교정 주관식 10문항, 그 외 과목은 오기 점자 교정 주관식 10문항
   */
  MB.buildExamDeck = (units, subjects, mode = "mixed", proofreadPool = MB.koreanProofread || []) => {
    const koUnit = units.find((u) => u.subject === "국어") || units[0];
    const regOnly = units
      .filter((u) => subjects.includes(u.subject))
      .flatMap((u) => [
        ...MB.packProblems(u).filter((p) => p.source !== "AI 출제"),
        ...MB.unitNoteExamples(u),
      ].map((p) => ({ unit: u, problem: p })));
    const singlePool = shuffleCopy(regOnly);

    if (mode === "fix" || mode === "proofread") {
      if (subjects.length === 1 && subjects[0] === "국어" && proofreadPool.length >= 10) {
        return shuffleCopy(proofreadPool).slice(0, 10).map((it) => makeSpellingFix(it, koUnit));
      }
      if (subjects.includes("국어") && subjects.length > 1 && proofreadPool.length >= 5) {
        const sp = shuffleCopy(proofreadPool).slice(0, 5).map((it) => makeSpellingFix(it, koUnit));
        const other = singlePool.filter((x) => x.unit.subject !== "국어").slice(0, 5)
          .map((x) => MB.makeProofFix(x.problem, x.unit, units));
        return shuffleCopy([...sp, ...other]);
      }
      return singlePool.slice(0, 10).map((x) => MB.makeProofFix(x.problem, x.unit, units));
    }

    // 실전 모의고사 (총 10문항: 문단·수식 세트 6 + 교정 주관식 2 + 객관식 2)
    const writes = buildParagraphPool(units, subjects).slice(0, 6);
    while (writes.length < 6 && singlePool.length) writes.push({ ...singlePool.shift(), kind: "write" });

    let fixes = [];
    if (subjects.includes("국어") && proofreadPool.length >= 2) {
      const spCount = subjects.length === 1 ? 2 : 1;
      fixes.push(...shuffleCopy(proofreadPool).slice(0, spCount).map((it) => makeSpellingFix(it, koUnit)));
    }
    for (const cand of singlePool) {
      if (fixes.length >= 2) break;
      if (subjects.length > 1 && cand.unit.subject === "국어") continue;
      fixes.push(MB.makeProofFix(cand.problem, cand.unit, units));
    }
    while (fixes.length < 2 && singlePool.length) {
      const cand = singlePool.pop();
      fixes.push(MB.makeProofFix(cand.problem, cand.unit, units));
    }

    const rest = singlePool.slice(2);
    const readItem = {
      ...rest[0],
      kind: "read",
      choices: MB.makeChoices(rest[0].problem, rest[0].unit, units),
    };
    const proofItem = {
      ...rest[1],
      kind: "proof",
      choices: MB.makeBrailleChoices(rest[1].problem, rest[1].unit, units),
    };
    return [...writes, ...fixes, readItem, proofItem];
  };

  if (typeof module !== "undefined") module.exports = MB;
})(globalThis);
