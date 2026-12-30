// 점자 칸, 6키 입력, 채점. 칸은 6비트 값(1점=1, 2점=2, 3점=4, 4점=8, 5점=16, 6점=32).
(function (root) {
  const MB = (root.MB = root.MB || {});

  // [점 번호, ASCII 점자]. BrailleStudio src/braille.rs 와 같은 표.
  MB.TABLE = (
    "1a 12b 14c 145d 15e 124f 1245g 125h 24i 245j 13k 123l 134m 1345n 135o 1234p 12345q 1235r 234s 2345t " +
    "136u 1236v 2456w 1346x 13456y 1356z 2:1 23:2 25:3 256:4 26:5 235:6 2356:7 236:8 35:9 356:0 " +
    "3' 34/ 36- 4@ 5\" 6, 45^ 46. 56; 16* 126< 346+ 345> 246[ 12346& 1256\\ 12456] 123456= 2346! 1246$ " +
    "23456) 12356( 146% 1456? 156:: 3456# 456_"
  ).split(" ").map((s) => {
    const dots = /^[1-6]+/.exec(s.length > 2 && s.at(-2) === ":" ? s.slice(0, -2) : s.slice(0, -1))[0];
    return [dots, s.at(-1)];
  });

  const byChar = new Map([[" ", 0], ["`", 0]]); // 규정 원문에서 ` 는 빈칸이다 (BrailleStudio 와 다름)
  const byMask = new Array(64).fill(" ");
  for (const [dots, ch] of MB.TABLE) {
    const mask = [...dots].reduce((m, d) => m | (1 << (d - 1)), 0);
    byChar.set(ch, mask);
    byMask[mask] = ch.toUpperCase();
  }
  byChar.set("~", byChar.get("^"));
  byChar.set("{", byChar.get("["));
  MB.NL = 64; // 줄바꿈 칸. 점자 문자열에서는 \n
  byChar.set("\n", MB.NL);

  MB.toCells = (ascii) =>
    [...ascii.toLowerCase()].map((ch) => {
      if (!byChar.has(ch)) throw new Error("점자로 바꿀 수 없는 글자: " + ch);
      return byChar.get(ch);
    });

  /** 점자 칸 배열을 표준 BRF(대문자 ASCII) 문자열로 바꾼다. */
  MB.toBrf = (cells) => (cells || []).map((c) => (c === MB.NL ? "\n" : byMask[c & 63] || " ")).join("");

  /** 점자 칸 배열을 점자 유니코드(U+2800~U+283F) 문자열로 바꾼다. */
  MB.toUnicode = (cells) => (cells || []).map((c) => (c === MB.NL ? "\n" : String.fromCharCode(0x2800 + (c & 63)))).join("");

  /**
   * 32칸(기본) 점자 용지 기준 띄어쓰기(빈칸) 단위 워드랩.
   * 예: 30칸 + 빈칸 + 5칸 단어 -> 5칸 단어 전체가 다음 줄로 내려간다.
   * 반환: 시각 줄 배열 (각 줄은 [{ mask, idx }, ...] 형태; idx는 원본 cells 인덱스)
   */
  MB.wrapRows = (cells, limit = 32) => {
    const out = [[]];
    const items = (cells || []).map((mask, idx) => ({ mask, idx }));
    let i = 0;
    while (i < items.length) {
      if (items[i].mask === MB.NL) {
        out.push([]);
        i++;
        continue;
      }
      // 빈칸 연속 구간
      if (items[i].mask === 0) {
        while (i < items.length && items[i].mask === 0) {
          const row = out.at(-1);
          if (row.length < limit) row.push(items[i]);
          else out.push([items[i]]);
          i++;
        }
        continue;
      }
      // 단어(비공백, 비줄바꿈 연속 구간)
      const start = i;
      while (i < items.length && items[i].mask !== 0 && items[i].mask !== MB.NL) i++;
      let word = items.slice(start, i);
      let row = out.at(-1);
      // 현재 줄에 이미 내용이 있고, 이 단어를 붙이면 limit을 넘으면 단어 통째로 다음 줄로 내린다
      if (row.length > 0 && row.length + word.length > limit) {
        // 줄 끝의 구분용 빈칸은 윗줄 끝에 남기거나 그대로 두고 새 줄 시작
        out.push([]);
        row = out.at(-1);
      }
      // 단어 자체가 limit보다 길면 limit 단위로 끊어 내린다
      while (word.length > limit) {
        row.push(...word.slice(0, limit));
        word = word.slice(limit);
        out.push([]);
        row = out.at(-1);
      }
      row.push(...word);
    }
    return out;
  };

  /** 워드랩이 적용된 점자 칸 배열(줄바꿈 MB.NL 삽입, 각 줄 끝 공백 정리)을 돌려준다. */
  MB.wrapCells = (cells, limit = 32) => {
    if (!cells || !cells.length) return [];
    const rows = MB.wrapRows(cells, limit);
    const flat = [];
    rows.forEach((row, rIdx) => {
      if (rIdx > 0) flat.push(MB.NL);
      // 자동 줄바꿈된 윗줄 끝의 구분 빈칸은 깔끔하게 제거(단, 마지막 줄의 입력 중 빈칸은 유지)
      let end = row.length;
      if (rIdx < rows.length - 1) {
        while (end > 0 && row[end - 1].mask === 0) end--;
      }
      for (let k = 0; k < end; k++) flat.push(row[k].mask);
    });
    return flat;
  };

  /** 입력한 점자 칸의 줄·칸 수와 기준 칸수(기본 32칸) 초과 줄 수를 계산한다. */
  MB.padStats = (cells, lineLimit = 32) => {
    if (!cells || !cells.length) return { lines: 0, totalCells: 0, currentLineCells: 0, overLimitLines: 0 };
    const rows = [[]];
    let totalCells = 0;
    for (const c of cells) {
      if (c === MB.NL) rows.push([]);
      else { rows.at(-1).push(c); totalCells++; }
    }
    const overLimitLines = rows.filter((r) => r.length > lineLimit).length;
    return { lines: rows.length, totalCells, currentLineCells: rows.at(-1).length, overLimitLines };
  };

  MB.dots = (mask) => [1, 2, 3, 4, 5, 6].filter((d) => (mask >> (d - 1)) & 1).join("");

  // 칸을 가장 적게 고치는 짝을 찾는다. 빈칸(줄바꿈)과 점 있는 칸은 서로 바꾼 것으로 보지 않는다.
  const blank = (c) => c === 0 || c === MB.NL;
  function align(want, got) {
    const n = want.length, m = got.length;
    const cost = (i, j) => (want[i] === got[j] ? 0 : blank(want[i]) !== blank(got[j]) ? 3 : 1);
    const d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n; i >= 0; i--)
      for (let j = m; j >= 0; j--) {
        if (i === n) d[i][j] = m - j;
        else if (j === m) d[i][j] = n - i;
        else d[i][j] = Math.min(cost(i, j) + d[i + 1][j + 1], 1 + d[i + 1][j], 1 + d[i][j + 1]);
      }
    const ops = [];
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && d[i][j] === cost(i, j) + d[i + 1][j + 1]) {
        ops.push({ t: want[i] === got[j] ? "same" : "wrong", want: want[i++], got: got[j++] });
      } else if (i < n && d[i][j] === 1 + d[i + 1][j]) ops.push({ t: "missing", want: want[i++], got: null });
      else ops.push({ t: "extra", want: null, got: got[j++] });
    }
    return ops;
  }

  /** 줄마다 끝 빈칸을 빼고, 앞뒤 빈 줄과 모든 줄에 똑같이 들어간 들여쓰기를 뺀다. */
  MB.lines = (cells) => {
    const rows = [[]];
    for (const c of cells) c === MB.NL ? rows.push([]) : rows.at(-1).push(c);
    for (const r of rows) while (r.length && !r.at(-1)) r.pop();
    while (rows.length && !rows[0].length) rows.shift();
    while (rows.length && !rows.at(-1).length) rows.pop();
    const indent = Math.min(...rows.filter((r) => r.length).map((r) => r.findIndex(Boolean)));
    return rows.map((r) => r.slice(indent));
  };
  const join = (rows) => rows.flatMap((r, i) => (i ? [MB.NL, ...r] : r));
  const solid = (cells) => cells.filter((c) => c && c !== MB.NL).join();
  // 공간 표기: 점형 사이의 빈칸 수가 한 칸 안쪽으로 달라도 같은 줄로 본다
  const gaps = (row) => { const out = [0]; for (const c of row) c ? out.push(0) : out[out.length - 1]++; return out; };
  const near = (a, b) => solid(a) === solid(b) && gaps(a).every((n, i) => Math.abs(n - gaps(b)[i]) <= 1);

  function compare(want, got, loose) {
    const ops = want.length === got.length
      ? want.flatMap((w, i) => {
          const row = loose && near(w, got[i]) ? got[i].map((c) => ({ t: "same", want: c, got: c })) : align(w, got[i]);
          return i ? [{ t: "same", want: MB.NL, got: MB.NL }, ...row] : row;
        })
      : align(join(want), join(got));
    const bad = ops.filter((o) => o.t !== "same").length;
    return { result: !bad ? "correct" : solid(join(want)) === solid(join(got)) ? "spacing" : "wrong", ops, bad };
  }

  /** alt: 함께 인정하는 정답들, loose: 공간 표기라 빈칸 수를 한 칸까지 봐준다 */
  MB.grade = (want, gotRaw, { alt = [], loose = false } = {}) => {
    const got = MB.lines(gotRaw);
    if (!got.length) return { result: "empty", ops: [] };
    const tries = [want, ...alt].map((w) => compare(MB.lines(w), got, loose));
    const { result, ops } = tries.reduce((best, t) => (t.bad < best.bad ? t : best));
    return { result, ops };
  };

  const KEYS = { KeyF: 1, KeyD: 2, KeyS: 4, KeyJ: 8, KeyK: 16, KeyL: 32, Space: 0 };

  MB.Chord = class {
    constructor() { this.reset(); }
    reset() { this.held = new Set(); this.mask = 0; }
    /** 점자 입력 키이면 true. 길게 눌러 반복되는 신호는 결과를 바꾸지 않는다. */
    down(code) {
      if (!(code in KEYS)) return false;
      this.held.add(code);
      this.mask |= KEYS[code];
      return true;
    }
    /** 누른 키가 모두 떨어지면 칸 하나를 돌려준다. */
    up(code) {
      if (!this.held.delete(code) || this.held.size) return null;
      const cell = this.mask;
      this.mask = 0;
      return cell;
    }
  };

  if (typeof module !== "undefined") module.exports = MB;
})(globalThis);
