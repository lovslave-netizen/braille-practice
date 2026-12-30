(function () {
  const MB = globalThis.MB;
  const app = document.getElementById("app");
  const who = document.getElementById("who");
  const syncEl = document.getElementById("sync-state");
  const store = new MB.Store(localStorage, {
    onStatus(_state, text) { if (syncEl) syncEl.textContent = user ? text : ""; },
  });
  const read = MB.makeReader(MB.units);
  const titleOf = (u) => `${u.subject} ${u.no}단원 ${u.title}`;
  const GROUPS = [
    ["국어", ["국어"], "한글 점자"],
    ["수학·과학", ["수학", "과학"], "수학 점자, 과학 점자"],
    ["영어 (UEB)", ["영어"], "통일영어점자 (UEB)"],
    ["음악", ["음악"], "서양 음악 점자 · 국제 공통"],
  ];
  const groupOf = (u) => GROUPS.find(([, subjects]) => subjects.includes(u.subject));
  const unitsOf = (group) => MB.units.filter((u) => group[1].includes(u.subject));
  const percent = (s) => (s.total ? Math.floor((s.solved.length / s.total) * 100) : 0);
  const articleName = (u, n) => {
    if (u.subject === "국어") return n ? `한글 점자 제${n}항` : "한글 점자 부록";
    if (u.subject === "영어") return n ? `영어 UEB ${n}단계` : "영어 UEB";
    if (u.subject === "음악") return n ? `서양 음악 점자 제${n}항` : "서양 음악 점자";
    return n ? `${u.subject} 점자 제${n}항` : `${u.subject} 점자 부록`;
  };
  const isLoose = (p) => p.tex.startsWith("fig:") && p.braille.includes("\n"); // 공간 표기
  const KEY_BIT = { KeyF: 1, KeyD: 2, KeyS: 4, KeyJ: 8, KeyK: 16, KeyL: 32 };
  const PAD_KEYS = [
    ["S", 4, "3점"], ["D", 2, "2점"], ["F", 1, "1점"],
    ["Space", 0, "빈칸"],
    ["J", 8, "4점"], ["K", 16, "5점"], ["L", 32, "6점"],
  ];

  let user = null;
  let onKeyDown = null, onKeyUp = null, onBlur = null;
  const navBtns = {
    exam: document.getElementById("nav-exam"),
    ref: document.getElementById("nav-ref"),
    kbd: document.getElementById("nav-kbd"),
  };

  function getInputMode() {
    try { return localStorage.getItem("mathbraille:inputMode") === "latch" ? "latch" : "chord"; } catch { return "chord"; }
  }
  function setInputMode(m) {
    try { localStorage.setItem("mathbraille:inputMode", m); } catch {}
  }
  function setNav(active) {
    for (const [k, btn] of Object.entries(navBtns)) {
      if (!btn) continue;
      if (k === active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    }
  }
  function setKeyHandlers({ down = null, up = null, blur = null } = {}) {
    onKeyDown = down; onKeyUp = up; onBlur = blur;
  }

  // ---- 화면 조각 ----
  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.flat(Infinity).filter((k) => k != null && k !== false));
    return n;
  }
  const button = (text, onclick, cls = "", more = {}) => el("button", { type: "button", class: cls, onclick, ...more }, text);

  function tex(src, display = false) {
    const n = el("span", { class: "formula" });
    katex.render(src, n, { displayMode: display, throwOnError: false, strict: false });
    return n;
  }

  /** 문장: $수식$, «점자», 줄바꿈, 그리고 정해 둔 꾸밈(<b> <u> <i> <sup> <sub> <dot> <box> <ring> <hl>) */
  function prose(src) {
    return src.split(/(\$[^$]+\$|«[^»]*»|\n|<(?:b|u|i|sup|sub|dot|box|ring|hl)>.*?<\/\w+>)/).filter(Boolean).map((s) => {
      if (s === "\n") return el("br");
      if (s[0] === "$" && s.length > 2) return tex(s.slice(1, -1));
      if (s[0] === "«") return braille(s.slice(1, -1));
      const m = /^<(\w+)>(.*)<\/\w+>$/.exec(s);
      if (!m) return s;
      return ["dot", "box", "ring", "hl"].includes(m[1]) ? el("span", { class: "mark-" + m[1] }, m[2]) : el(m[1], {}, m[2]);
    });
  }

  /** 묵자 하나를 그린다. 그림, 문장, 기호, 수식 가운데 하나. */
  function rich(src, subject, display = false) {
    if (src.startsWith("fig:")) {
      const [name, alt] = src.slice(4).split("|");
      return el("img", { class: "fig", src: `data/fig/${name}.png`, alt });
    }
    if (["국어", "영어", "음악"].includes(subject) || /[가-힣$]/.test(src)) return el("span", { class: "prose" }, prose(src));
    if (/^[^\x00-\x7f]+$/.test(src)) return el("span", { class: "prose" }, src);
    return tex(src, display);
  }

  const POS = [[7, 6], [7, 15], [7, 24], [16, 6], [16, 15], [16, 24]];
  const cellName = (m) => (m === null ? "빠진 칸" : m ? MB.dots(m) + "점" : "빈칸");
  function cell(mask, cls = "") {
    const n = el("span", { class: "cell " + cls, role: "img", "aria-label": cellName(mask) });
    n.innerHTML = `<svg viewBox="0 0 23 30" aria-hidden="true">${POS.map(([x, y], i) =>
      (mask >> i) & 1 ? `<circle class="on" cx="${x}" cy="${y}" r="3.4"/>` : `<circle class="off" cx="${x}" cy="${y}" r="1.1"/>`).join("")}</svg>`;
    return n;
  }
  const toRows = (cells) => cells.reduce((rows, c) => { c === MB.NL ? rows.push([]) : rows.at(-1).push(c); return rows; }, [[]]);
  const longest = (ascii) => Math.max(...ascii.split("\n").map((l) => l.length));
  // 32칸(점자 한 줄)까지는 줄을 나누지 않는다
  function braille(ascii) {
    const rows = toRows(MB.toCells(ascii)).map((r) =>
      el("span", { class: "braille" + (r.length <= 32 ? " oneline" : "") }, r.length ? r.map((m) => cell(m)) : cell(0)));
    return rows.length === 1 ? rows[0] : el("span", { class: "lines" }, rows);
  }

  /** 점자를 뜻 단위로 묶어 아래에 읽은 글자를 적는다. side: "got"(내 입력) | "want"(정답) */
  function reading(ops, side, u, p) {
    if (isLoose(p)) return spatial(ops, side);
    const tokens = read(ops.map((o) => o[side]).filter((m) => m !== null), u, p.ko);
    const groups = [];
    let t = 0, left = tokens.length ? tokens[0].n : 0, open = null;
    for (const o of ops) {
      const m = o[side];
      if (m === null) {
        if (side === "want") continue; // 더 넣은 칸은 내 입력 줄에서만 보인다
        if (open) open.cells.push(cell(null, "bad gap"));
        else groups.push({ cells: [cell(null, "bad gap")], text: "빠짐", bad: true });
        continue;
      }
      if (!open) groups.push((open = { cells: [], text: tokens[t].text, bad: false }));
      open.cells.push(m === MB.NL ? el("span", { class: "newline", "aria-label": "줄 바꿈" }, "↵") : cell(m, o.t === "same" ? "" : "bad"));
      if (m === MB.NL) open.end = true;
      if (o.t !== "same") open.bad = true;
      if (--left === 0) { open = null; t++; left = t < tokens.length ? tokens[t].n : 0; }
    }
    return el("div", { class: "reading" }, groups.flatMap((g) => [
      el("span", { class: "group" + (g.bad ? " bad" : "") }, el("span", { class: "braille" }, g.cells), el("span", { class: "means" }, g.text)),
      g.end ? el("span", { class: "wrap" }) : null]));
  }

  /** 공간 표기는 모양이 중요하므로 뜻 없이 줄을 맞춰 칸만 보여 준다 */
  function spatial(ops, side) {
    const rows = [[]];
    for (const o of ops) {
      const m = o[side], bad = o.t !== "same";
      if (m === null) { if (side === "got") rows.at(-1).push(cell(null, "bad gap")); }
      else if (m === MB.NL) rows.push([]);
      else rows.at(-1).push(cell(m, bad ? "bad" : ""));
    }
    return el("div", { class: "lines spatial" }, rows.map((r) => el("span", { class: "braille oneline" }, r.length ? r : cell(0))));
  }

  /** 공통 6점 입력기 (6키 동시 입력 + 래치 모드 + 실시간 미리보기 + 다시 쓰기 + 화면 키패드) */
  function createPad({ initial = [], onChange = () => {}, onEnter = () => {}, lockedFn = () => false } = {}) {
    let cells = initial.slice();
    let caret = cells.length;
    let latchMask = 0;
    const chord = new MB.Chord();

    const pad = el("div", { class: "pad", tabindex: 0, role: "textbox", "aria-label": "점자 입력칸" });
    const keypad = el("div", { class: "keypad", hidden: true });
    const kpGrid = el("div", { class: "keypad-keys" });
    const kpDots = new Map();
    let spaceBtn = null;

    for (const [k, bit, sub] of PAD_KEYS) {
      const btn = el("button", { type: "button", onclick: () => {
        if (lockedFn()) return;
        if (bit === 0) {
          if (latchMask) { insert(latchMask); latchMask = 0; }
          else insert(0);
        } else {
          latchMask ^= bit;
        }
        draw();
        pad.focus();
      } }, el("span", {}, k), el("span", { class: "sub" }, sub));
      if (bit === 0) spaceBtn = btn;
      else kpDots.set(bit, btn);
      kpGrid.append(btn);
    }
    kpGrid.append(el("button", { type: "button", onclick: () => {
      if (lockedFn()) return;
      if (latchMask) latchMask = 0;
      else if (caret) cells.splice(--caret, 1);
      draw(); onChange(cells.slice()); pad.focus();
    } }, el("span", {}, "지우기"), el("span", { class: "sub" }, "BS")));

    const modeChord = button("6키 동시", () => { setInputMode("chord"); latchMask = 0; syncMode(); draw(); pad.focus(); });
    const modeLatch = button("래치(한 점씩)", () => { setInputMode("latch"); chord.reset(); syncMode(); draw(); pad.focus(); });
    keypad.append(
      el("div", { class: "row" }, el("span", { class: "soft small" }, "화면 6점 키패드 · 입력 방식:"), el("div", { class: "modes row push" }, modeChord, modeLatch)),
      kpGrid);

    const clearBtn = button("다시 쓰기", () => {
      if (lockedFn()) return;
      cells = []; caret = 0; latchMask = 0; chord.reset();
      draw(); onChange([]); pad.focus();
    });
    const kpToggle = button("6점 키패드", () => {
      keypad.hidden = !keypad.hidden;
      kpToggle.setAttribute("aria-pressed", String(!keypad.hidden));
      pad.focus();
    }, "", { "aria-pressed": "false" });
    const lineBtn = button("줄 바꾸기", () => { if (!lockedFn()) { commitLatch(); insert(MB.NL); } pad.focus(); });
    const tools = el("div", { class: "row" }, clearBtn, lineBtn, kpToggle);
    const root = el("div", {}, pad, keypad);

    function syncMode() {
      const m = getInputMode();
      modeChord.setAttribute("aria-pressed", String(m === "chord"));
      modeLatch.setAttribute("aria-pressed", String(m === "latch"));
    }

    const commitLatch = () => { if (latchMask) { insert(latchMask); latchMask = 0; } };
    const insert = (m) => { cells.splice(caret++, 0, m); draw(); onChange(cells.slice()); };

    function vertical(d) {
      const rows = toRows(cells);
      let row = 0, col = caret;
      while (col > rows[row].length) col -= rows[row++].length + 1;
      if (!rows[row + d]) return caret;
      const start = rows.slice(0, row + d).reduce((n, r) => n + r.length + 1, 0);
      return start + Math.min(col, rows[row + d].length);
    }

    function draw() {
      const live = getInputMode() === "latch" ? latchMask : (chord.mask || latchMask);
      for (const [bit, btn] of kpDots) btn.classList.toggle("on", (live & bit) !== 0);
      if (spaceBtn) spaceBtn.firstChild.textContent = latchMask ? "칸 입력 ✓" : "Space";

      const rows = [[]];
      cells.forEach((m, i) => {
        if (i === caret) {
          if (live) rows.at(-1).push(el("span", { class: "live-cell", title: "입력 중인 점자" }, cell(live)));
          rows.at(-1).push(el("span", { class: "caret" }));
        }
        if (m === MB.NL) { rows.push([]); return; }
        const c = cell(m);
        c.addEventListener("click", () => { caret = i + 1; draw(); });
        rows.at(-1).push(c);
      });
      if (caret === cells.length) {
        if (live) rows.at(-1).push(el("span", { class: "live-cell", title: "입력 중인 점자" }, cell(live)));
        rows.at(-1).push(el("span", { class: "caret" }));
      }
      if (!cells.length && !live) rows[0].push(el("span", { class: "empty" }, getInputMode() === "latch" ? "한 점씩 누르고 스페이스로 한 칸 입력" : "여기에 점자를 입력하세요"));
      pad.replaceChildren(...rows.map((r) => el("div", { class: "braille padline" }, r)));
    }

    const handlers = {
      down(e) {
        if (e.target !== pad || e.ctrlKey || e.altKey || e.metaKey) return;
        if (e.code === "Escape") {
          if (!lockedFn()) { e.preventDefault(); cells = []; caret = 0; latchMask = 0; chord.reset(); draw(); onChange([]); }
          return;
        }
        if (e.code === "Enter" || e.code === "NumpadEnter") {
          e.preventDefault();
          if (e.repeat) return;
          if (e.shiftKey) { if (!lockedFn()) { commitLatch(); insert(MB.NL); } return; }
          if (!lockedFn() && latchMask) { commitLatch(); return; }
          onEnter();
          return;
        }
        if (lockedFn()) { if (e.code === "Space") e.preventDefault(); return; }
        if (getInputMode() === "latch") {
          if (e.code in KEY_BIT) { e.preventDefault(); if (!e.repeat) { latchMask ^= KEY_BIT[e.code]; draw(); } return; }
          if (e.code === "Space") { e.preventDefault(); if (latchMask) commitLatch(); else insert(0); return; }
        } else {
          if (e.code === "Space" && latchMask) { e.preventDefault(); commitLatch(); return; }
          if (chord.down(e.code)) { e.preventDefault(); draw(); return; }
        }
        const moves = { ArrowLeft: caret - 1, ArrowRight: caret + 1, Home: 0, End: cells.length, ArrowUp: e.code === "ArrowUp" && vertical(-1), ArrowDown: e.code === "ArrowDown" && vertical(1) };
        if (e.code in moves) caret = Math.min(cells.length, Math.max(0, moves[e.code]));
        else if (e.code === "Backspace") { if (latchMask) latchMask = 0; else if (caret) { cells.splice(--caret, 1); onChange(cells.slice()); } }
        else if (e.code === "Delete") { cells.splice(caret, 1); onChange(cells.slice()); }
        else return;
        e.preventDefault();
        draw();
      },
      up(e) {
        if (getInputMode() === "latch") return;
        const m = chord.up(e.code);
        if (m === null) { draw(); return; }
        if (!lockedFn()) insert(m);
        else draw();
      },
      blur() { chord.reset(); draw(); },
    };

    pad.addEventListener("blur", handlers.blur);
    syncMode();
    draw();

    return {
      root, pad, tools, clearBtn, lineBtn, kpToggle, handlers,
      getCells: () => cells.slice(),
      reset(next = []) { cells = next.slice(); caret = cells.length; latchMask = 0; chord.reset(); syncMode(); draw(); },
      focus: () => pad.focus(),
    };
  }

  function show(...nodes) {
    setKeyHandlers({});
    app.className = "";
    app.replaceChildren(...nodes);
    who.textContent = user ? "ID: " + user : "";
    scrollTo(0, 0);
  }

  const goHome = () => (user ? subjectView() : startView());

  // ---- 시작 (ID + 4자리 PIN 입력) ----
  function startView() {
    setNav(null);
    if (syncEl) syncEl.textContent = "";
    const input = el("input", { id: "uid", autocomplete: "username", maxlength: 20, placeholder: "예: 점자_1", value: localStorage.getItem("mathbraille:lastId") || "" });
    const pinInput = el("input", { id: "upin", type: "password", inputmode: "numeric", autocomplete: "current-password", maxlength: 4, placeholder: "숫자 4자리 (예: 1234)" });
    const msg = el("p", { class: "error", role: "alert" });
    const go = el("button", { class: "main", type: "submit" }, "시작");
    let pending = null, busy = false;

    const enter = (id) => {
      user = id;
      localStorage.setItem("mathbraille:lastId", id);
      if (syncEl) syncEl.textContent = store.getSyncUrl() ? "구글 시트 연결됨" : "이 PC에만 저장";
      store.push(id);
      subjectView();
    };
    const form = el("form", {
      class: "start",
      async onsubmit(e) {
        e.preventDefault();
        if (busy) return;
        const id = input.value.trim();
        const pin = pinInput.value.trim();
        if (!store.validId(id)) { msg.textContent = "ID는 한글, 영어, 숫자, _ - 만 20자까지 쓸 수 있습니다."; input.focus(); return; }
        if (!store.validPin(pin)) { msg.textContent = "비밀번호(PIN)는 숫자 4자리로 입력해 주세요."; pinInput.focus(); return; }
        if (pending && pending.id === id && pending.pin === pin) { store.create(id, pin); return enter(id); }

        if (store.getSyncUrl()) {
          busy = true; go.disabled = true; go.textContent = "기록 확인 중…";
          const res = await store.pull(id, pin);
          busy = false; go.disabled = false; go.textContent = "시작";
          if (res.badPin) { msg.textContent = "비밀번호(PIN)가 틀렸습니다. 다시 확인해 주세요."; pinInput.select(); return; }
          if (res.exists) return enter(id);
        } else if (store.exists(id)) {
          if (!store.checkLocalPin(id, pin)) { msg.textContent = "비밀번호(PIN)가 틀렸습니다. 다시 확인해 주세요."; pinInput.select(); return; }
          return enter(id);
        }
        pending = { id, pin };
        msg.textContent = `"${id}"는 처음 쓰는 ID입니다. 입력한 4자리 PIN으로 새로 시작할까요?`;
        go.textContent = "새로 시작";
      },
    },
      el("h1", {}, "점자 연습"),
      el("label", { for: "uid" }, "ID"),
      input,
      el("label", { for: "upin" }, "비밀번호 (숫자 4자리 PIN)"),
      pinInput,
      msg, go,
      el("p", { class: "soft small" }, store.getSyncUrl()
        ? "ID와 4자리 PIN으로 기록이 보호되며, 다른 PC에서도 이어서 할 수 있습니다."
        : "ID와 4자리 PIN으로 기록을 보호합니다. 다른 PC에서도 이어 하려면 아래에서 구글 시트 주소를 연결하세요."));

    // 구글 시트 주소 설정 (접기/펼치기)
    const urlInput = el("input", { type: "url", placeholder: "https://script.google.com/macros/s/.../exec", value: store.getSyncUrl() });
    const urlMsg = el("p", { class: "soft small" });
    const syncDetails = el("details", { class: "panel", style: "max-width:28rem;margin:1.25rem auto 0" },
      el("summary", { style: "cursor:pointer;font-weight:700" }, "구글 시트 동기화 주소 설정"),
      el("p", { class: "soft small", style: "margin:.6rem 0" }, "Apps Script 웹앱 주소를 넣으면 여러 PC에서 기록이 자동으로 이어집니다."),
      urlInput,
      el("div", { class: "actions row" },
        button("주소 저장", () => {
          if (!store.setSyncUrl(urlInput.value)) { urlMsg.textContent = "https:// 로 시작하는 주소를 넣거나 비워 두세요."; return; }
          urlMsg.textContent = urlInput.value.trim() ? "저장했습니다. 이제 로그인하면 구글 시트와 동기화됩니다." : "주소를 비웠습니다. 이 브라우저에만 저장합니다.";
        }, "main"),
        button("연결 해제", () => { store.setSyncUrl(""); urlInput.value = ""; urlMsg.textContent = "연결을 해제했습니다."; })),
      urlMsg);

    const resetPending = () => { pending = null; msg.textContent = ""; go.textContent = "시작"; };
    input.addEventListener("input", resetPending);
    pinInput.addEventListener("input", resetPending);
    show(form, syncDetails);
    (input.value ? pinInput : input).focus();
  }

  const progress = (s, label) => el("div", { class: "progress" },
    el("progress", { max: s.total, value: s.solved.length, "aria-label": label + " 진행률" }), el("span", {}, percent(s) + "%"));

  // ---- 과목 고르기 ----
  function subjectView() {
    setNav(null);
    const data = store.load(user);
    show(
      el("div", { class: "row" },
        el("h1", {}, "과목"),
        button("실전 모의고사 (20문항)", () => MB.extras.examView(ui), "push")),
      el("ol", { class: "units" }, GROUPS.map((g) => {
        const units = unitsOf(g), s = MB.summary(data.attempts, units.flatMap((u) => MB.allItems(MB.packProblems(u))));
        const last = data.last[g[0]], u = last && MB.units.find((x) => x.id === last.unit);
        return el("li", {},
          el("div", {}, el("h2", {}, g[0]),
            el("p", { class: "soft small" }, `${g[2]} · ${units.length}단원 · ${s.total}문제 중 ${s.solved.length}개 맞힘`), progress(s, g[0])),
          el("div", { class: "row" },
            u ? button(`이어서 하기: ${titleOf(u)}`, () => practiceView(u, last.mode || "mix", last.problem)) : null,
            button("단원 보기", () => unitsView(g), "main")));
      })));
  }

  // ---- 단원 목록 ----
  function unitsView(group) {
    setNav(null);
    const data = store.load(user);
    const spot = data.last[group[0]], last = spot && MB.units.find((u) => u.id === spot.unit);
    show(
      el("div", { class: "row" },
        button("← 과목", subjectView, "quiet"),
        el("h1", {}, group[0] + " 점자 연습"),
        last && button(`이어서 하기: ${titleOf(last)}`, () => practiceView(last, spot.mode || "mix", spot.problem), "main push")),
      el("ol", { class: "units" }, unitsOf(group).map((u) => {
        const s = MB.summary(data.attempts, MB.allItems(MB.packProblems(u)));
        return el("li", {},
          el("div", {},
            el("h2", {}, titleOf(u)),
            el("p", { class: "soft small" }, `${u.articles} · ${s.total}문제 중 ${s.solved.length}개 맞힘`),
            progress(s, u.title)),
          el("div", { class: "row" },
            button("배우기", () => learnView(u)),
            button("연습하기", () => practiceView(u, "mix"), "main"),
            button(`틀린 문제 ${s.wrong.length}`, () => practiceView(u, "wrong"), "", { disabled: !s.wrong.length })));
      })));
  }

  // ---- 배우기 ----
  function learnView(u) {
    setNav(null);
    let no = 0;
    function row(l) {
      const num = el("td", { class: "no" }, String(++no));
      const print = el("div", { class: "tex" }, rich(l.tex, u.subject));
      const extra = l.print2 ? el("div", { class: "soft small" }, l.print2) : null;
      const refLabel = u.subject === "영어" ? `UEB ${l.article}단계` : (l.article ? `제${l.article}항` : "부록");
      const about = [...prose(l.text), " ", el("span", { class: "soft small" }, refLabel),
        l.flag ? el("div", { class: "flag" }, "확인 필요: ", ...prose(l.flag)) : null].filter(Boolean);
      const wide = longest(l.braille) > 17 || (!/^fig:/.test(l.tex) && (["국어", "영어", "음악"].includes(u.subject) || /[가-힣]/.test(l.tex)) && l.tex.length > 10);
      if (!wide)
        return el("tr", {}, num, el("td", {}, print, extra), el("td", {}, l.name), el("td", {}, braille(l.braille)), el("td", {}, about));
      return el("tr", { class: "long" }, num,
        el("td", { colspan: 2 }, print, extra, el("div", { class: "soft small" }, l.name)),
        el("td", { colspan: 2 }, braille(l.braille), el("div", {}, about)));
    }
    const section = (title, text, rows) => el("section", { class: "note" },
      el("h2", {}, title), text ? el("p", {}, prose(text)) : null,
      el("div", { class: "scroll" }, el("table", { class: "learn" },
        el("thead", {}, el("tr", {}, ["번호", "묵자", "이름", "점자", "설명"].map((t) => el("th", { scope: "col" }, t)))),
        el("tbody", {}, rows.map(row)))));
    const notes = u.notes.map((n) => [n.title, n.text, n.samples.map(([t, b, name, text]) => ({ tex: t, braille: b, name, text, article: n.article }))]);
    const seen = new Set(notes.flatMap(([, , rows]) => rows.map((l) => l.braille)));
    const examples = u.problems.filter((p) => p.source === "규정 예문" && !seen.has(p.braille))
      .map((p) => ({ ...p, name: MB.articles[u.subject][p.article], text: p.hint }));
    const rules = el("section", { class: "note" }, el("h2", {}, "규정"),
      el("table", { class: "rules" }, el("tbody", {}, u.rules.map(([a, text]) =>
        el("tr", {}, el("th", { scope: "row" }, u.subject === "영어" ? `${a}단계` : (a ? `제${a}항` : "부록")), el("td", {}, prose(text)))))));
    show(
      el("div", { class: "row" }, button("← 단원", () => unitsView(groupOf(u)), "quiet"), el("h1", {}, titleOf(u) + " 배우기"),
        button("연습하기", () => practiceView(u, "mix"), "main push")),
      rules,
      u.learn.length ? section("기호", "", u.learn) : "",
      ...notes.map((n) => section(...n)),
      examples.length ? section("규정 예문", "", examples) : "",
      el("div", { class: "foot row" }, button("연습하기", () => practiceView(u, "mix"), "main")));
    app.className = "wide";
  }

  // ---- 연습하기 ----
  const MODES = [["mix", "섞어 풀기"], ["write", "쓰기만"], ["read", "읽기만"]];
  function practiceView(u, mode = "mix", startId) {
    setNav(null);
    if (mode === "all") mode = "mix";
    const packed = MB.packProblems(u);
    const wrong = new Set(MB.summary(store.load(user).attempts, MB.allItems(packed)).wrong);
    const list = mode === "wrong"
      ? MB.buildDeck(packed, "mix").filter((item) => wrong.has(item.id))
      : MB.buildDeck(packed, mode);
    if (!list.length) return unitsView(groupOf(u));
    let at = Math.max(0, list.findIndex((p) => p.id === startId));
    let graded = null, tries = 0, choices = [], choiceBtns = [];

    const isWrite = () => list[at].kind === "write";
    const locked = () => graded === "correct" || graded === "shown";

    const count = el("span", { "aria-live": "polite" });
    const kindBadge = el("span", { class: "kind" });
    const source = el("span");
    const article = el("span", { class: "soft small" });
    const question = el("div", { class: "question" });
    const padWidget = createPad({ onEnter: () => submit(), lockedFn: locked });
    const choicesBox = el("div", { class: "choices", role: "group", "aria-label": "묵자 보기" });
    const flag = el("p", { class: "flag" });
    const hint = el("p", { hidden: true });
    const verdict = el("div", { class: "verdict", "aria-live": "polite" });
    const check = button("확인", () => { submit(); if (isWrite()) padWidget.focus(); }, "main");
    const hintBtn = button("힌트", () => { hint.hidden = !hint.hidden; hintBtn.setAttribute("aria-pressed", !hint.hidden); if (isWrite()) padWidget.focus(); }, "", { "aria-pressed": "false" });
    const answerBtn = button("정답 보기", () => { peek(); if (isWrite()) padWidget.focus(); });
    const prev = button("이전", () => move(-1));
    const next = button("다음", () => move(1));
    const guide = el("p", { class: "soft small" });
    const modeBar = mode === "wrong" ? null : el("div", { class: "modes row push" },
      MODES.map(([m, label]) => button(label, () => practiceView(u, m), "", { "aria-pressed": String(mode === m) })));

    show(
      el("div", { class: "row" }, button("← 단원", () => unitsView(groupOf(u)), "quiet"),
        el("h1", {}, titleOf(u) + (mode === "wrong" ? " · 틀린 문제" : "")), button("배우기", () => learnView(u), "push")),
      el("div", { class: "bar row" }, count, kindBadge, source, article, modeBar),
      question, padWidget.root, choicesBox, flag,
      el("div", { class: "actions row" }, check, hintBtn, answerBtn, padWidget.clearBtn, padWidget.lineBtn, padWidget.kpToggle, el("span", { class: "row push" }, prev, next)),
      verdict, guide);

    function drawChoices(p) {
      choices = MB.makeChoices(p.problem, u, MB.units);
      choiceBtns = choices.map((c, idx) => {
        const more = [c.problem.label, c.problem.print2].filter(Boolean).join(" · ");
        return el("button", { type: "button", class: "choice", onclick: () => pickChoice(idx) },
          el("span", { class: "num" }, String(idx + 1)),
          el("span", { class: "body" },
            el("span", { class: "choice-main" }, rich(c.problem.tex, u.subject, false)),
            more ? el("span", { class: "choice-sub soft small" }, more) : null));
      });
      choicesBox.replaceChildren(...choiceBtns);
    }

    function pickChoice(idx) {
      if (locked() || isWrite()) return;
      const btn = choiceBtns[idx], c = choices[idx];
      if (!btn || btn.disabled) return;
      const item = list[at];
      if (c.correct) {
        store.record(user, { problem: item.id, result: "correct" });
        btn.classList.add("right");
        choiceBtns.forEach((b) => { b.disabled = true; });
        lock("correct");
        verdict.replaceChildren(el("h2", { class: "ok" }, "정답입니다"), hint);
        return;
      }
      tries++;
      store.record(user, { problem: item.id, result: "wrong" });
      btn.classList.add("wrong");
      btn.disabled = true;
      verdict.replaceChildren(
        el("h2", { class: "no" }, `틀렸습니다 (${tries}번째)`),
        el("p", { class: "soft small" }, "다른 보기를 골라 보세요."),
        hint);
    }

    function load() {
      const p = list[at], write = p.kind === "write";
      graded = null; tries = 0; choices = []; choiceBtns = [];
      count.textContent = `${at + 1} / ${list.length}`;
      kindBadge.textContent = write ? "점자 쓰기" : "점자 읽기";
      kindBadge.className = "kind " + (write ? "write" : "read");
      const ai = p.source === "AI 출제";
      source.className = "source" + (ai ? " ai" : "");
      source.textContent = ai ? "AI 출제 (틀릴 수 있음)" : p.source;
      article.textContent = articleName(u, p.article);
      flag.replaceChildren(...(p.flag ? ["확인 필요: ", ...prose(p.flag)] : []));
      hint.replaceChildren(...prose(p.hint)); hint.hidden = true;
      hintBtn.setAttribute("aria-pressed", "false");
      verdict.replaceChildren(hint);
      prev.disabled = at === 0;
      next.disabled = at === list.length - 1;
      answerBtn.disabled = false;
      padWidget.root.hidden = !write;
      padWidget.clearBtn.hidden = !write;
      padWidget.lineBtn.hidden = !write;
      padWidget.kpToggle.hidden = !write;
      choicesBox.hidden = write;
      check.hidden = !write;
      check.textContent = "확인";
      if (write) {
        question.className = "question" + (/[가-힣]/.test(p.tex) && p.tex.length > 14 && !p.tex.startsWith("fig:") ? " text" : "");
        const more = [p.label, p.print2, p.writeHint].filter(Boolean).join(" · ");
        question.replaceChildren(rich(p.tex, u.subject, true), more ? el("p", { class: "label" }, more) : "");
        guide.textContent = getInputMode() === "latch"
          ? "래치 모드: F D S(1 2 3점) J K L(4 5 6점) 한 점씩 누르고 스페이스/엔터 = 한 칸 입력. Esc = 다시 쓰기"
          : "F D S = 1 2 3점, J K L = 4 5 6점을 함께 눌렀다 떼면 한 칸. 스페이스 = 빈칸, Esc = 다시 쓰기, 엔터 = 확인 후 다음, Shift+엔터 = 줄 바꾸기";
        padWidget.reset();
        setKeyHandlers(padWidget.handlers);
        padWidget.focus();
      } else {
        question.className = "question braille-q";
        question.replaceChildren(braille(p.braille), el("p", { class: "label" }, "이 점자에 맞는 묵자를 고르세요"));
        guide.textContent = "점자를 보고 맞는 묵자를 고르세요. 숫자 키 1~4 = 보기 선택, 엔터 = 다음 문제";
        drawChoices(p);
        setKeyHandlers({
          down(e) {
            if (e.ctrlKey || e.altKey || e.metaKey || (e.target && e.target.tagName === "INPUT")) return;
            const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
            if (m && !locked()) { e.preventDefault(); pickChoice(Number(m[1]) - 1); return; }
            if ((e.code === "Enter" || e.code === "NumpadEnter") && locked()) { e.preventDefault(); if (!e.repeat) move(1); }
          },
        });
      }
      if (mode !== "wrong") store.setLast(user, groupOf(u)[0], { unit: u.id, problem: p.id, mode });
    }

    function move(d) {
      if (at + d < 0) return;
      if (at + d >= list.length) return finish();
      at += d;
      load();
    }

    function finish() {
      const s = MB.summary(store.load(user).attempts, list);
      const todo = s.total - s.solved.length - s.wrong.length;
      show(el("h1", {}, `${titleOf(u)}, 끝까지 왔습니다`),
        el("p", { class: "bar" }, `${s.total}문제 중 맞힘 ${s.solved.length}개, 틀림 ${s.wrong.length}개` + (todo ? `, 안 푼 문제 ${todo}개` : "")),
        el("div", { class: "foot row" },
          s.wrong.length ? button(`틀린 문제 ${s.wrong.length}개 다시 풀기`, () => practiceView(u, "wrong"), "main") : null,
          button("단원 목록", () => unitsView(groupOf(u)))));
    }

    function lock(result) {
      graded = result;
      answerBtn.disabled = true;
      check.hidden = false;
      check.textContent = at === list.length - 1 ? "끝내기" : "다음 문제";
    }

    const grade = (p) => MB.grade(MB.toCells(p.braille), padWidget.getCells(), { alt: (p.alt || []).map(MB.toCells), loose: isLoose(p) });
    function submit() {
      if (locked()) return move(1);
      if (!isWrite()) return;
      const p = list[at];
      const g = grade(p);
      if (g.result === "empty") { verdict.replaceChildren(el("p", { class: "soft" }, "점자를 입력한 뒤 확인을 누르세요."), hint); return; }
      store.record(user, { problem: p.id, result: g.result });
      if (g.result === "correct") {
        lock("correct");
        verdict.replaceChildren(el("h2", { class: "ok" }, "정답입니다"), reading(g.ops, "got", u, p), hint);
        return;
      }
      tries++;
      const spacing = g.result === "spacing";
      verdict.replaceChildren(
        el("h2", { class: spacing ? "sp" : "no" }, (spacing ? "틀렸습니다. 점형은 맞고 띄어쓰기가 다릅니다" : "틀렸습니다") + ` (${tries}번째)`),
        el("p", { class: "soft small" }, isLoose(p) ? "틀린 자리를 표시했습니다." : "내가 쓴 점자를 읽으면 이렇습니다."),
        reading(g.ops, "got", u, p), hint);
    }

    function peek() {
      const p = list[at];
      store.record(user, { problem: p.id, result: "shown" });
      lock("shown");
      hint.hidden = false;
      hintBtn.setAttribute("aria-pressed", "true");
      if (!isWrite()) {
        choices.forEach((c, idx) => {
          if (c.correct) choiceBtns[idx].classList.add("right");
          choiceBtns[idx].disabled = true;
        });
        verdict.replaceChildren(el("h2", { class: "no" }, "정답을 봤습니다. 틀린 문제에 넣었습니다"), hint);
        return;
      }
      const want = MB.toCells(p.braille);
      const g = grade(p);
      const wantOps = g.result === "empty" ? want.map((m) => ({ t: "same", want: m, got: null })) : g.ops;
      verdict.replaceChildren(
        el("h2", { class: "no" }, "정답을 봤습니다. 틀린 문제에 넣었습니다"),
        el("div", { class: "compare" },
          ...(g.result === "empty" ? [] : [el("span", { class: "label" }, "내 입력"), reading(g.ops, "got", u, p)]),
          el("span", { class: "label" }, "정답"), reading(wantOps, "want", u, p)),
        hint);
    }

    load();
  }

  const ui = {
    el, button, rich, prose, cell, braille, reading, show, setNav, setKeyHandlers,
    getInputMode, setInputMode, createPad, store, getUser: () => user, goHome, articleName, app,
  };

  addEventListener("keydown", (e) => onKeyDown && onKeyDown(e));
  addEventListener("keyup", (e) => onKeyUp && onKeyUp(e));
  addEventListener("blur", () => onBlur && onBlur());
  addEventListener("online", () => { if (user) store.push(user); });
  addEventListener("pagehide", () => { if (user) store.push(user, { keepalive: true }); });

  document.getElementById("home").addEventListener("click", goHome);
  navBtns.exam.addEventListener("click", () => MB.extras.examView(ui));
  navBtns.ref.addEventListener("click", () => MB.extras.referenceView(ui));
  navBtns.kbd.addEventListener("click", () => MB.extras.keyboardCheckView(ui));
  document.getElementById("theme").addEventListener("click", () => {
    const now = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const to = now === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = to;
    localStorage.setItem("mathbraille:theme", to);
  });
  startView();
})();
