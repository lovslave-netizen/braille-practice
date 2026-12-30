// 부가 화면: 키보드 동시입력 점검, 빠른 규정 일람표·검색, 실전 모의고사.
(function (root) {
  const MB = (root.MB = root.MB || {});

  const KBD_STEPS = [
    { id: "left3", title: "1단계: 왼손 3키 동시 입력 (F + D + S)", mask: 1 | 2 | 4, desc: "왼손 검지(F), 중지(D), 약지(S) 세 키를 동시에 눌렀다 떼어 보세요." },
    { id: "right3", title: "2단계: 오른손 3키 동시 입력 (J + K + L)", mask: 8 | 16 | 32, desc: "오른손 검지(J), 중지(K), 약지(L) 세 키를 동시에 눌렀다 떼어 보세요." },
    { id: "all6", title: "3단계: 6키 전체 동시 입력 (S + D + F + J + K + L)", mask: 63, desc: "여섯 키(S, D, F, J, K, L)를 모두 동시에 눌렀다 떼어 보세요." },
  ];
  const KEY_LAYOUT = [
    { code: "KeyS", k: "S", bit: 4, sub: "3점" },
    { code: "KeyD", k: "D", bit: 2, sub: "2점" },
    { code: "KeyF", k: "F", bit: 1, sub: "1점" },
    { code: "Space", k: "Space", bit: 0, sub: "빈칸" },
    { code: "KeyJ", k: "J", bit: 8, sub: "4점" },
    { code: "KeyK", k: "K", bit: 16, sub: "5점" },
    { code: "KeyL", k: "L", bit: 32, sub: "6점" },
  ];

  // ---- 1. 키보드 동시입력 점검 ----
  function keyboardCheckView(ui) {
    const { el, button, icon, backBtn, cell, show, setNav, setKeyHandlers, getInputMode, setInputMode, goHome } = ui;
    setNav("kbd");
    let stepIdx = 0;
    const passed = new Set();
    const chord = new MB.Chord();
    let lastMask = 0;

    const pills = el("div", { class: "pills" });
    const stepTitle = el("h2", {});
    const stepDesc = el("p", { class: "soft" });
    const keyRow = el("div", { class: "keypad-keys" });
    const keyNodes = KEY_LAYOUT.map((item) => {
      const n = el("button", { type: "button", tabindex: -1 }, el("span", {}, item.k), el("span", { class: "sub" }, item.sub));
      return [item.bit, n];
    });
    keyRow.append(...keyNodes.map(([, n]) => n));
    const preview = el("div", { class: "row" });
    const msg = el("p", { class: "bar", "aria-live": "polite" }, "아래 입력칸을 클릭한 뒤 안내된 키를 동시에 눌렀다 떼어 보세요.");
    const modeChord = button("6키 동시 입력", () => { setInputMode("chord"); syncMode(); });
    const modeLatch = button("래치 모드 (한 점씩)", () => { setInputMode("latch"); syncMode(); });
    const pad = el("div", { class: "pad", tabindex: 0, role: "textbox", "aria-label": "키보드 점검 입력칸" },
      el("span", { class: "empty" }, "여기를 클릭하고 F·D·S / J·K·L 키를 동시에 눌러 보세요"));

    function syncMode() {
      const m = getInputMode();
      modeChord.setAttribute("aria-pressed", String(m === "chord"));
      modeLatch.setAttribute("aria-pressed", String(m === "latch"));
    }

    function render() {
      const live = chord.mask;
      keyNodes.forEach(([bit, n]) => n.classList.toggle("on", bit > 0 && (live & bit) !== 0));
      pills.replaceChildren(...KBD_STEPS.map((st, idx) =>
        el("span", { class: "pill" + (passed.has(st.id) ? " done" : idx === stepIdx ? " now" : "") },
          passed.has(st.id) ? icon("check", 13) : `${idx + 1}.`,
          st.title.split(": ")[1])));
      const allDone = passed.size === KBD_STEPS.length;
      if (allDone) {
        stepTitle.textContent = "점검 완료: 6키 동시 입력이 정상 작동합니다";
        stepDesc.textContent = "지금 키보드로 바로 6키 동시 입력 연습을 할 수 있습니다.";
      } else {
        stepTitle.textContent = KBD_STEPS[stepIdx].title;
        stepDesc.textContent = KBD_STEPS[stepIdx].desc;
      }
      const showMask = live || lastMask;
      preview.replaceChildren(
        el("span", { class: "soft small" }, live ? "지금 누른 점자:" : lastMask ? "방금 입력된 점자:" : "현재 입력 없음"),
        cell(showMask));
    }

    show(
      el("div", { class: "row page-head" }, backBtn("돌아가기", goHome), el("h1", {}, "키보드 동시입력 점검")),
      el("p", { class: "bar soft" }, "일부 노트북 키보드는 6키 동시 입력이 제한될 수 있습니다. 3단계로 확인해 보고, 안 되면 래치 모드로 바꿔 연습할 수 있습니다."),
      el("div", { class: "panel" },
        el("div", { class: "row" }, el("strong", {}, "현재 입력 방식"), el("div", { class: "modes row push" }, modeChord, modeLatch)),
        el("p", { class: "soft small", style: "margin-top:.4rem" }, "래치 모드에서는 점을 한 번에 누르지 않고 한 점씩 차례로 고른 뒤 스페이스나 엔터로 한 칸을 입력합니다.")),
      el("div", { class: "panel" },
        pills, stepTitle, stepDesc,
        el("div", { style: "margin-top:.8rem" }, keyRow),
        el("div", { style: "margin-top:.8rem" }, pad),
        el("div", { style: "margin-top:.8rem" }, preview),
        msg,
        el("div", { class: "actions row" },
          button("다시 점검", () => { passed.clear(); stepIdx = 0; lastMask = 0; chord.reset(); msg.textContent = "처음부터 다시 점검합니다."; render(); pad.focus(); }),
          button("6키가 안 눌리면 래치 모드 쓰기", () => { setInputMode("latch"); syncMode(); msg.textContent = "래치 모드로 바꿨습니다. 이제 한 점씩 눌러 점자를 입력할 수 있습니다."; }))));

    syncMode();
    render();
    pad.focus();

    setKeyHandlers({
      down(e) {
        if (e.target !== pad || e.ctrlKey || e.altKey || e.metaKey) return;
        if (chord.down(e.code)) { e.preventDefault(); render(); }
      },
      up(e) {
        const m = chord.up(e.code);
        if (m === null) { render(); return; }
        lastMask = m;
        const st = KBD_STEPS[stepIdx];
        if (passed.size < KBD_STEPS.length && st) {
          if (m === st.mask) {
            passed.add(st.id);
            if (passed.size === KBD_STEPS.length) {
              setInputMode("chord"); syncMode();
              msg.textContent = "완벽합니다! 6키 동시 입력이 모두 정상 작동합니다.";
            } else {
              stepIdx++;
              msg.textContent = `${st.title} 통과! 다음 단계를 눌러 보세요.`;
            }
          } else {
            msg.textContent = "목표 점형과 다릅니다. 키를 동시에 눌렀다 떼어 보세요. 6키가 동시에 안 눌리면 아래 ‘래치 모드 쓰기’를 누르세요.";
          }
        }
        render();
      },
      blur() { chord.reset(); render(); },
    });
  }

  // ---- 2. 빠른 규정 일람표 · 검색 ----
  function referenceView(ui) {
    const { el, button, backBtn, rich, prose, braille, show, setNav, goHome, app } = ui;
    setNav("ref");
    const subjects = ["국어", "수학", "과학", "영어", "음악"];
    let cur = "국어", query = "";

    const rowsBySubject = new Map();
    for (const s of subjects) {
      const list = [];
      for (const u of MB.units.filter((x) => x.subject === s)) {
        const seen = new Set();
        for (const l of u.learn) {
          const k = l.tex + "|" + l.braille;
          if (seen.has(k)) continue;
          seen.add(k);
          list.push({ tex: l.tex, name: l.name, braille: l.braille, text: l.text, where: `${u.no}단원 · ${l.article ? `제${l.article}항` : "부록"}`, subject: s });
        }
        for (const n of u.notes) {
          for (const [tex, b, name, text] of n.samples) {
            const k = tex + "|" + b;
            if (seen.has(k)) continue;
            seen.add(k);
            list.push({ tex, name, braille: b, text, where: `${u.no}단원 · ${n.title}`, subject: s });
          }
        }
      }
      rowsBySubject.set(s, list);
    }

    const tabs = el("div", { class: "modes row" });
    const search = el("input", { type: "search", placeholder: "기호, 이름, 설명, 항 번호로 검색", "aria-label": "규정 검색" });
    const count = el("span", { class: "soft small" });
    const tbody = el("tbody", {});

    function drawTabs() {
      tabs.replaceChildren(...subjects.map((s) =>
        button(`${s} (${rowsBySubject.get(s).length})`, () => { cur = s; drawTabs(); drawTable(); }, "", { "aria-pressed": String(cur === s) })));
    }

    function drawTable() {
      const q = query.trim().toLowerCase();
      const all = q ? subjects.flatMap((s) => rowsBySubject.get(s)) : rowsBySubject.get(cur);
      const filtered = q
        ? all.filter((r) => (r.tex + " " + r.name + " " + r.text + " " + r.where + " " + r.subject).toLowerCase().includes(q))
        : all;
      count.textContent = q ? `전체 과목에서 ${filtered.length}개 찾음` : `${cur} 기호·참고표 ${filtered.length}개`;
      const showRows = filtered.slice(0, 200);
      tbody.replaceChildren(...showRows.map((r, i) => el("tr", {},
        el("td", { class: "no" }, String(i + 1)),
        el("td", {}, el("div", { class: "tex" }, rich(r.tex, r.subject))),
        el("td", {}, r.name),
        el("td", {}, braille(r.braille)),
        el("td", {}, ...prose(r.text), " ", el("span", { class: "soft small" }, q ? `${r.subject} ${r.where}` : r.where)))));
    }

    search.addEventListener("input", () => { query = search.value; drawTable(); });

    show(
      el("div", { class: "row page-head" }, backBtn("돌아가기", goHome), el("h1", {}, "규정 일람표")),
      el("div", { class: "search-bar" }, tabs, search, count),
      el("div", { class: "scroll" }, el("table", { class: "learn" },
        el("thead", {}, el("tr", {}, ["번호", "묵자", "이름", "점자", "설명"].map((t) => el("th", { scope: "col" }, t)))),
        tbody)));
    app.className = "wide";
    drawTabs();
    drawTable();
  }

  // ---- 3. 기출문제 (2024~2026년 45~50회 점역사 점역·교정 + 자유 연습장) ----
  const PAST_EXAM_URL = "https://www.braillekorea.org/menu/115/bbs/105/bbsPostList.do";
  const FREE_DRAFT_KEY = "mathbraille:freeDraft";
  const FREE_PROMPT_KEY = "mathbraille:freePrompt";
  let timerHandle = null;

  function stopExamTimer() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  }

  function makeTimerBar(el, button) {
    let leftSec = 80 * 60;
    const fmtClock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    const clockEl = el("span", { class: "timer-clock" }, fmtClock(leftSec));
    const timerToggle = button("타이머 시작", () => {
      if (timerHandle) {
        stopExamTimer();
        timerToggle.textContent = "계속하기";
      } else {
        timerToggle.textContent = "일시정지";
        timerHandle = setInterval(() => {
          if (!document.body.contains(clockEl)) { stopExamTimer(); return; }
          if (leftSec > 0) leftSec--;
          clockEl.textContent = fmtClock(leftSec);
          clockEl.classList.toggle("warn", leftSec <= 600);
          if (leftSec === 0) { stopExamTimer(); timerToggle.textContent = "시간 종료"; }
        }, 1000);
      }
    });
    const timerReset = button("80분 초기화", () => {
      stopExamTimer();
      leftSec = 80 * 60;
      clockEl.textContent = fmtClock(leftSec);
      clockEl.classList.remove("warn");
      timerToggle.textContent = "타이머 시작";
    });
    return el("div", { class: "timer-bar" },
      el("strong", {}, "실전 시험 타이머"),
      clockEl, timerToggle, timerReset,
      el("span", { class: "soft small push" }, "점역·교정사 시험 기준 1시간 20분"));
  }

  function freePracticeView(ui) {
    const { el, button, icon, backBtn, prose, braille, reading, show, setNav, setKeyHandlers, createPad, goHome, getInputMode, app } = ui;
    stopExamTimer();
    setNav("free");

    const exams = Array.isArray(MB.pastExams) ? MB.pastExams : [];
    const draftKeyOf = (examId, part) => `mathbraille:past:${examId}:${part}`;
    const hasDraft = (examId) => {
      try {
        for (const pt of ["trans", "proof"]) {
          const raw = localStorage.getItem(draftKeyOf(examId, pt));
          if (raw && JSON.parse(raw).length > 0) return true;
        }
      } catch {}
      return false;
    };

    function pastLobby() {
      stopExamTimer();
      // 회차별 그룹핑 (최신 50회 -> 45회)
      const byRound = new Map();
      for (const ex of exams) {
        if (!byRound.has(ex.round)) byRound.set(ex.round, { year: ex.year, round: ex.round, list: [] });
        byRound.get(ex.round).list.push(ex);
      }
      const rounds = [...byRound.values()].sort((a, b) => b.round - a.round);
      const extLink = el("a", {
        class: "ext-link",
        href: PAST_EXAM_URL,
        target: "_blank",
        rel: "noopener noreferrer",
      }, "점자세상 게시판", icon("external", 14));

      show(
        el("div", { class: "row page-head" },
          backBtn("돌아가기", goHome),
          el("h1", {}, "기출문제 (점역사)"),
          el("span", { class: "row push" },
            button("자유 붙여넣기 연습장", openFreeScratch),
            extLink)),
        el("p", { class: "bar soft" }, "2024년 개정 점자 규정 이후(45~50회) 점역사 기출문제입니다. 회차와 과목을 고르면 점역 문제와 교정 문제(BRF)를 80분 타이머와 6키 답안지로 바로 풀어 볼 수 있습니다. (공식 정답은 공개되지 않아 스스로 역읽기·규정집과 대조해 점검합니다.)"),
        el("ol", { class: "units" }, rounds.map((r) =>
          el("li", {},
            el("span", { class: "unit-badge" }, `${r.round}회`),
            el("div", { class: "unit-meta" },
              el("h2", {}, `${r.year}년 제${r.round}회 점역사 기출`),
              el("p", { class: "soft small" }, `${r.list.map((x) => x.subject).join(" · ")} (점역 문제 + 교정 BRF)`)),
            el("div", { class: "row" }, r.list.map((ex) =>
              button(ex.subject + (hasDraft(ex.id) ? " · 작성중" : ""), () => openPastExam(ex), ex.subject === "국어" ? "main" : "")))))));
    }

    function openPastExam(exam) {
      stopExamTimer();
      let part = "trans"; // "trans" | "proof"
      let showGloss = false;
      const readSubject = exam.subject === "수학·과학" ? "수학" : exam.subject;

      const loadCells = (pt) => {
        try {
          const arr = JSON.parse(localStorage.getItem(draftKeyOf(exam.id, pt)) || "[]");
          return Array.isArray(arr) ? arr.filter((n) => Number.isInteger(n) && n >= 0 && n <= 64) : [];
        } catch { return []; }
      };
      const saveCells = (pt, cells) => {
        try { localStorage.setItem(draftKeyOf(exam.id, pt), JSON.stringify(cells)); } catch {}
      };

      const partTabs = el("div", { class: "modes row push" });
      const sheetHead = el("div", { class: "row" });
      const sheetBody = el("div", { class: "exam-sheet" });
      const statsBar = el("div", { class: "stats-bar", "aria-live": "polite" });
      const liveRead = el("div", { class: "live-read-box" });
      const toast = el("span", { class: "soft small", "aria-live": "polite" });

      let padWidget = null;
      padWidget = createPad({
        initial: loadCells(part),
        wrap: 32,
        onChange(cells) {
          saveCells(part, cells);
          renderPreview(cells);
        },
        onEnter() {
          padWidget.lineBtn.click();
        },
      });

      function renderSheet() {
        const glossBtn = part === "proof"
          ? button(showGloss ? "역읽기 숨기기" : "점자 역읽기 보기", () => { showGloss = !showGloss; renderSheet(); }, "", { "aria-pressed": String(showGloss) })
          : null;
        sheetHead.replaceChildren(
          el("h2", {}, part === "trans" ? "1. 점역 문제" : `2. 교정 문제 (${exam.proofPages.length}쪽)`),
          el("span", { class: "row push" }, glossBtn));

        if (part === "trans") {
          sheetBody.replaceChildren(...exam.trans.map((b, idx) => {
            if (b.t === "img") {
              return el("img", { class: "sheet-img", src: b.v, alt: `${exam.year}년 제${exam.round}회 ${exam.subject} 문제 그림 ${idx + 1}`, loading: "lazy" });
            }
            const isHead = idx < 4 || /^※/.test(b.v);
            return el("p", { class: isHead ? "sheet-head" : "" }, ...prose(b.v));
          }));
        } else {
          const pages = exam.proofPages.map((pg, pIdx) => {
            const lines = pg.split("\n");
            return el("div", { class: "brf-page" },
              el("div", { class: "brf-page-head" }, `${pIdx + 1}쪽`),
              ...lines.map((ln, lIdx) => {
                const cells = MB.toCells(ln);
                const ops = cells.map((m) => ({ t: "same", got: m, want: m }));
                return el("div", {},
                  el("div", { class: "brf-line" },
                    el("span", { class: "brf-lno" }, String(lIdx + 1)),
                    braille(ln)),
                  showGloss && ln.trim()
                    ? el("div", { class: "brf-gloss" }, reading(ops, "got", { subject: readSubject }, { tex: "", braille: "", ko: readSubject === "국어" }))
                    : null);
              }));
          });
          sheetBody.replaceChildren(...pages);
        }
      }

      function renderTabs() {
        partTabs.replaceChildren(
          button("1. 점역 문제", () => switchPart("trans"), "", { "aria-pressed": String(part === "trans") }),
          button(`2. 교정 문제 (${exam.proofPages.length}쪽)`, () => switchPart("proof"), "", { "aria-pressed": String(part === "proof") }));
      }

      function switchPart(next) {
        if (next === part) return;
        saveCells(part, padWidget.getCells());
        part = next;
        toast.textContent = "";
        const nextCells = loadCells(part);
        padWidget.reset(nextCells);
        renderTabs();
        renderSheet();
        renderPreview(nextCells);
        padWidget.focus();
      }

      function renderPreview(cells) {
        const wrapped = MB.wrapCells(cells, 32);
        const st = MB.padStats(wrapped, 32);
        statsBar.replaceChildren(
          el("span", { class: "stat-pill" }, `${st.lines}줄`),
          el("span", { class: "stat-pill" }, `총 ${st.totalCells}칸`),
          el("span", { class: "stat-pill" }, `현재 줄 ${st.currentLineCells} / 32칸`),
          el("span", { class: "soft small" }, "32칸 자동 줄바꿈(단어 단위)"));
        if (!wrapped.length) {
          liveRead.replaceChildren(el("p", { class: "soft small" }, "오른쪽 답안지에 6키로 점자를 입력하면 여기에 실시간 역읽기가 표시됩니다."));
          return;
        }
        const ops = wrapped.map((m) => ({ t: "same", got: m, want: m }));
        liveRead.replaceChildren(reading(ops, "got", { subject: readSubject }, { tex: "", braille: "", ko: readSubject === "국어" }));
      }

      async function copyText(text, label) {
        if (!text) { toast.textContent = "복사할 점자가 없습니다."; return; }
        try {
          await navigator.clipboard.writeText(text);
          toast.textContent = `${label} 클립보드에 복사했습니다.`;
        } catch {
          toast.textContent = "브라우저에서 클립보드 복사가 막혀 있습니다. .brf 저장을 이용해 주세요.";
        }
      }

      function downloadBrf() {
        const wrapped = MB.wrapCells(padWidget.getCells(), 32);
        if (!wrapped.length) { toast.textContent = "저장할 점자가 없습니다."; return; }
        const brf = MB.toBrf(wrapped).replace(/\n/g, "\r\n");
        const tag = `${exam.year}-${exam.round}회-${exam.subject}-${part === "trans" ? "점역" : "교정"}`;
        const blob = new Blob([brf], { type: "text/plain;charset=ascii" });
        const url = URL.createObjectURL(blob);
        const a = el("a", { href: url, download: `${tag}.brf` });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast.textContent = `${tag}.brf 파일로 저장했습니다.`;
      }

      const copyUniBtn = el("button", { type: "button", onclick: () => copyText(MB.toUnicode(MB.wrapCells(padWidget.getCells(), 32)), "점자 유니코드를") }, icon("copy", 14), "점자 복사");
      const copyBrfBtn = el("button", { type: "button", onclick: () => copyText(MB.toBrf(MB.wrapCells(padWidget.getCells(), 32)), "BRF를") }, icon("copy", 14), "BRF 복사");
      const saveBrfBtn = el("button", { type: "button", class: "main", onclick: downloadBrf }, icon("download", 14), ".brf 저장");

      show(
        el("div", { class: "row page-head" },
          backBtn("기출 목록", pastLobby),
          el("h1", {}, `${exam.year}년 제${exam.round}회 ${exam.subject} (점역사)`),
          partTabs),
        el("p", { class: "guide-bar" }, "점역·교정사 기출문제는 공식 정답이 공개되지 않아 자동 채점을 제공할 수 없습니다. 80분 타이머에 맞춰 실전처럼 점역·교정 연습을 해 보시고, 아래 실시간 역읽기와 .brf 저장으로 스스로 점검해 보세요."),
        makeTimerBar(el, button),
        el("div", { class: "exam-desk" },
          el("section", { class: "panel" }, sheetHead, sheetBody),
          el("section", { class: "panel sticky-pad" },
            el("div", { class: "row" },
              el("h2", {}, "6키 점자 답안지"),
              el("span", { class: "soft small push" }, "자동 임시 저장")),
            statsBar,
            el("div", { class: "free-pad", style: "margin-top:.85rem" }, padWidget.root),
            el("div", { class: "actions row" },
              padWidget.clearBtn, padWidget.lineBtn, padWidget.kpToggle,
              el("span", { class: "row push" }, copyUniBtn, copyBrfBtn, saveBrfBtn)),
            el("div", { class: "row", style: "margin-top:.55rem" }, toast),
            el("p", { class: "guide-bar" }, getInputMode() === "latch"
              ? "래치 모드: F D S(1 2 3점) J K L(4 5 6점) 한 점씩 누르고 스페이스 = 한 칸, 엔터 = 줄 바꾸기, Esc = 전체 지우기"
              : "F D S(1 2 3점) · J K L(4 5 6점) 동시 입력, 스페이스 = 빈칸, 엔터 = 줄 바꾸기, Esc = 전체 지우기"))),
        el("section", { class: "panel" },
          el("h2", {}, `실시간 점자 역읽기 (${readSubject} 기준)`),
          liveRead));
      app.className = "wide";

      renderTabs();
      renderSheet();
      renderPreview(padWidget.getCells());
      setKeyHandlers(padWidget.handlers);
      padWidget.focus();
    }

    function openFreeScratch() {
      stopExamTimer();
      const subjects = ["국어", "수학", "과학", "영어", "음악"];
      let subject = "국어";
      let initialCells = [];
      let savedPrompt = "";
      try {
        const saved = JSON.parse(localStorage.getItem(FREE_DRAFT_KEY) || "null");
        if (saved && subjects.includes(saved.subject)) subject = saved.subject;
        if (saved && Array.isArray(saved.cells)) initialCells = saved.cells.filter((n) => Number.isInteger(n) && n >= 0 && n <= 64);
        savedPrompt = localStorage.getItem(FREE_PROMPT_KEY) || "";
      } catch {}

      const saveDraft = (cells) => {
        try { localStorage.setItem(FREE_DRAFT_KEY, JSON.stringify({ subject, cells })); } catch {}
      };

      const promptArea = el("textarea", {
        class: "prompt-area",
        placeholder: "다른 회차 지문이나 연습할 글을 여기에 붙여넣고 오른쪽에 6키로 점역해 보세요.",
      });
      promptArea.value = savedPrompt;
      promptArea.addEventListener("input", () => {
        try { localStorage.setItem(FREE_PROMPT_KEY, promptArea.value); } catch {}
      });
      const fileInput = el("input", { type: "file", accept: ".txt,.md,.csv", hidden: true });
      fileInput.addEventListener("change", () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          promptArea.value = String(reader.result || "");
          try { localStorage.setItem(FREE_PROMPT_KEY, promptArea.value); } catch {}
        };
        reader.readAsText(f, "utf-8");
        fileInput.value = "";
      });

      const subjTabs = el("div", { class: "modes row" });
      const statsBar = el("div", { class: "stats-bar", "aria-live": "polite" });
      const liveRead = el("div", { class: "live-read-box" });
      const toast = el("span", { class: "soft small", "aria-live": "polite" });

      let padWidget = null;
      padWidget = createPad({
        initial: initialCells,
        wrap: 32,
        onChange(cells) { saveDraft(cells); renderPreview(cells); },
        onEnter() { padWidget.lineBtn.click(); },
      });

      function drawSubjectTabs() {
        subjTabs.replaceChildren(...subjects.map((s) =>
          button(s, () => {
            subject = s;
            drawSubjectTabs();
            const cur = padWidget.getCells();
            saveDraft(cur);
            renderPreview(cur);
            padWidget.focus();
          }, "", { "aria-pressed": String(subject === s) })));
      }

      function renderPreview(cells) {
        const wrapped = MB.wrapCells(cells, 32);
        const st = MB.padStats(wrapped, 32);
        statsBar.replaceChildren(
          el("span", { class: "stat-pill" }, `${st.lines}줄`),
          el("span", { class: "stat-pill" }, `총 ${st.totalCells}칸`),
          el("span", { class: "stat-pill" }, `현재 줄 ${st.currentLineCells} / 32칸`),
          el("span", { class: "soft small" }, "32칸 자동 줄바꿈(단어 단위)"));
        if (!wrapped.length) {
          liveRead.replaceChildren(el("p", { class: "soft small" }, "위 답안지에 점자를 치면 선택한 과목 규정 기준으로 실시간 역읽기가 표시됩니다."));
          return;
        }
        const ops = wrapped.map((m) => ({ t: "same", got: m, want: m }));
        liveRead.replaceChildren(reading(ops, "got", { subject }, { tex: "", braille: "", ko: subject === "국어" }));
      }

      async function copyText(text, label) {
        if (!text) { toast.textContent = "복사할 점자가 없습니다."; return; }
        try {
          await navigator.clipboard.writeText(text);
          toast.textContent = `${label} 클립보드에 복사했습니다.`;
        } catch {
          toast.textContent = "브라우저에서 클립보드 복사가 막혀 있습니다. .brf 저장을 이용해 주세요.";
        }
      }

      function downloadBrf() {
        const wrapped = MB.wrapCells(padWidget.getCells(), 32);
        if (!wrapped.length) { toast.textContent = "저장할 점자가 없습니다."; return; }
        const brf = MB.toBrf(wrapped).replace(/\n/g, "\r\n");
        const d = new Date();
        const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
        const blob = new Blob([brf], { type: "text/plain;charset=ascii" });
        const url = URL.createObjectURL(blob);
        const a = el("a", { href: url, download: `braille-${stamp}.brf` });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast.textContent = `braille-${stamp}.brf 파일로 저장했습니다.`;
      }

      const copyUniBtn = el("button", { type: "button", onclick: () => copyText(MB.toUnicode(MB.wrapCells(padWidget.getCells(), 32)), "점자 유니코드를") }, icon("copy", 14), "점자 복사");
      const copyBrfBtn = el("button", { type: "button", onclick: () => copyText(MB.toBrf(MB.wrapCells(padWidget.getCells(), 32)), "BRF를") }, icon("copy", 14), "BRF 복사");
      const saveBrfBtn = el("button", { type: "button", class: "main", onclick: downloadBrf }, icon("download", 14), ".brf 저장");

      show(
        el("div", { class: "row page-head" }, backBtn("기출 목록", pastLobby), el("h1", {}, "자유 붙여넣기 연습장")),
        makeTimerBar(el, button),
        el("div", { class: "exam-desk" },
          el("section", { class: "panel" },
            el("div", { class: "row" },
              el("h2", {}, "문제지 붙여넣기"),
              el("span", { class: "row push" },
                button(".txt 열기", () => fileInput.click()),
                button("지우기", () => { promptArea.value = ""; try { localStorage.removeItem(FREE_PROMPT_KEY); } catch {} }))),
            fileInput, promptArea),
          el("section", { class: "panel sticky-pad" },
            el("div", { class: "row" }, el("h2", {}, "6키 점자 답안지"), el("span", { class: "push" }), subjTabs),
            statsBar,
            el("div", { class: "free-pad", style: "margin-top:.85rem" }, padWidget.root),
            el("div", { class: "actions row" },
              padWidget.clearBtn, padWidget.lineBtn, padWidget.kpToggle,
              el("span", { class: "row push" }, copyUniBtn, copyBrfBtn, saveBrfBtn)),
            el("div", { class: "row", style: "margin-top:.55rem" }, toast))),
        el("section", { class: "panel" }, el("h2", {}, "실시간 점자 역읽기"), liveRead));
      app.className = "wide";

      drawSubjectTabs();
      renderPreview(padWidget.getCells());
      setKeyHandlers(padWidget.handlers);
      padWidget.focus();
    }

    pastLobby();
  }

  // ---- 4. 실전 모의고사 (쓰기 80% · 객관식 20% + 교정 주관식 집중) ----
  const EXAM_TRACKS = [
    ["전체", "전 과목 종합 (국어·영어·수학·과학·음악)", ["국어", "수학", "과학", "영어", "음악"]],
    ["국어", "한글 점자 제1~74항 · 맞춤법 교정", ["국어"]],
    ["영어", "통일영어점자 (UEB)", ["영어"]],
    ["수학", "수학 점자 제1~66항", ["수학"]],
    ["과학", "과학 점자 제1~32항·부록", ["과학"]],
    ["음악", "서양 음악 점자", ["음악"]],
  ];

  function examView(ui) {
    const { el, button, icon, backBtn, rich, renderLines, prose, braille, reading, show, setNav, setKeyHandlers, createPad, store, getUser, goHome, articleName } = ui;
    stopExamTimer();
    setNav("exam");
    const user = getUser();

    function histText(exams, key, label) {
      const hist = exams.filter((x) => x.track === key);
      if (!hist.length) return "";
      const last = hist.at(-1);
      const best = Math.max(...hist.map((x) => Math.round((x.score / x.total) * 100)));
      return `${label} 최근 ${last.score}/${last.total}점(최고 ${best}%)`;
    }

    function lobby() {
      const exams = user ? store.load(user).exams : [];
      show(
        el("div", { class: "row page-head" }, backBtn("돌아가기", goHome), el("h1", {}, "실전 모의고사")),
        el("p", { class: "bar soft" }, "실제 점역·교정사 시험 비율(점역 80% · 객관식 20%)에 맞춰 문단·수식 세트 6문항(각 4줄) + 점자 교정 주관식 2문항 + 객관식 2문항을 출제합니다. 맞춤법·교정 주관식 10문항만 집중 연습할 수도 있습니다(80% 이상 합격)."),
        el("ol", { class: "units" }, EXAM_TRACKS.map(([id, desc, subjects]) => {
          const hMix = histText(exams, id, "실전");
          const hFix = histText(exams, `${id}(교정)`, "교정");
          const histInfo = [hMix, hFix].filter(Boolean).join(" · ") || "아직 응시 기록 없음";
          return el("li", {},
            el("span", { class: "unit-badge" }, id === "영어" ? "UEB" : id === "음악" ? "악보" : id),
            el("div", { class: "unit-meta" },
              el("h2", {}, id + " 모의고사"),
              el("p", { class: "soft small" }, `${desc} · ${histInfo}`)),
            el("div", { class: "row" },
              button(id === "국어" ? "맞춤법 교정 10문항" : "교정 주관식 10문항", () => runExam(`${id}(교정)`, subjects, "fix")),
              button("실전 모의고사 (80:20)", () => runExam(id, subjects, "mixed"), "main")));
        })));
    }

    function runExam(trackId, subjects, mode = "mixed") {
      const items = MB.buildExamDeck(MB.units, subjects, mode);
      const isTextAnswer = (it) => it.kind === "write" || it.kind === "fix";
      const answers = items.map((it) => (isTextAnswer(it) ? { cells: [] } : { picked: null }));
      let at = 0, confirmPending = false;

      const count = el("span", { class: "count-chip", "aria-live": "polite" });
      const kindBadge = el("span", { class: "kind" });
      const meta = el("span", { class: "soft small" });
      const navBox = el("div", { class: "exam-nav" });
      const question = el("div", { class: "question" });
      const padHost = el("div", {});
      const choicesBox = el("div", { class: "choices", role: "group", "aria-label": "보기" });
      const statusMsg = el("p", { class: "soft small", "aria-live": "polite" });
      const prevBtn = button("이전", () => go(at - 1));
      const nextBtn = button("다음", () => go(at + 1));
      const submitBtn = button("답안 제출 및 채점", trySubmit, "main push");
      let activePad = null, choiceBtns = [];

      const isAnswered = (i) => (isTextAnswer(items[i]) ? answers[i].cells.length > 0 : answers[i].picked !== null);

      function drawNav() {
        navBox.replaceChildren(...items.map((_, i) =>
          button(String(i + 1), () => go(i), (i === at ? "cur" : isAnswered(i) ? "answered" : ""))));
      }

      function saveCurrentPad() {
        if (activePad && isTextAnswer(items[at])) answers[at].cells = activePad.getCells();
      }

      function pickChoice(idx) {
        if (isTextAnswer(items[at])) return;
        answers[at].picked = idx;
        confirmPending = false;
        statusMsg.textContent = `${idx + 1}번 보기를 골랐습니다.`;
        choiceBtns.forEach((b, i) => b.classList.toggle("right", i === idx));
        drawNav();
      }

      const kindLabel = (it) => (
        it.kind === "write" ? (it.problem.paragraph ? "문단·세트 점역" : "점자 쓰기")
        : it.kind === "fix" ? (it.fixKind === "spelling" ? "맞춤법 교정 (주관식)" : "점자 교정 (주관식)")
        : it.kind === "proof" ? "바른 점자 고르기"
        : "점자 읽기"
      );

      function load() {
        const it = items[at], p = it.problem, u = it.unit, kind = it.kind;
        const usesPad = isTextAnswer(it);
        confirmPending = false;
        statusMsg.textContent = "";
        count.textContent = `${at + 1} / ${items.length}`;
        kindBadge.textContent = kindLabel(it);
        kindBadge.className = "kind " + kind;
        meta.textContent = it.fixKind === "spelling" ? "국어 · 한글 맞춤법 점자 교정" : `${u.subject} · ${p.paragraph ? "4줄 실전 점역" : articleName(u, p.article)}`;
        prevBtn.disabled = at === 0;
        nextBtn.disabled = at === items.length - 1;
        padHost.hidden = !usesPad;
        choicesBox.hidden = usesPad;
        choicesBox.className = kind === "proof" ? "choices proof-choices" : "choices";
        activePad = null;
        choiceBtns = [];

        if (kind === "write") {
          question.className = "question" + (p.paragraph ? " para-q" : (/[가-힣]/.test(p.tex) && p.tex.length > 14 && !p.tex.startsWith("fig:") ? " text" : ""));
          const more = [p.label, p.print2, p.writeHint].filter(Boolean).join(" · ");
          question.replaceChildren(
            p.paragraph ? renderLines(p, u.subject) : rich(p.tex, u.subject, true),
            more ? el("p", { class: "label" }, more) : "");
          activePad = createPad({
            initial: answers[at].cells,
            onChange(cs) { answers[at].cells = cs; drawNav(); },
            onEnter() {
              if (p.paragraph) { activePad.lineBtn.click(); return; }
              if (at < items.length - 1) go(at + 1);
            },
          });
          padHost.replaceChildren(activePad.root, el("div", { class: "actions row" }, activePad.clearBtn, activePad.lineBtn, activePad.kpToggle));
          setKeyHandlers(activePad.handlers);
          activePad.focus();
        } else if (kind === "fix") {
          question.className = "question braille-q";
          if (it.fixKind === "spelling") {
            question.replaceChildren(
              el("div", { class: "fix-prompt" },
                braille(it.wrongBraille),
                el("p", { class: "label" }, "다음 점자 문장에서 맞춤법이 틀린 어절을 찾아 바르게 고쳐 6키 점자로 입력하세요 (문장 전체를 고쳐 입력해도 정답)")));
          } else {
            question.replaceChildren(
              el("div", { class: "fix-prompt" },
                el("div", { class: "fix-sub" }, rich(p.tex, u.subject, false)),
                braille(it.wrongBraille),
                el("p", { class: "label" }, "위 점자에서 규정에 어긋난 곳을 찾아 바른 점자로 6키 입력해 주세요")));
          }
          activePad = createPad({
            initial: answers[at].cells,
            onChange(cs) { answers[at].cells = cs; drawNav(); },
            onEnter() { if (at < items.length - 1) go(at + 1); },
          });
          const loadWrongBtn = it.fixKind === "braille"
            ? button("오기 점자 불러와 고치기", () => {
                const cs = MB.toCells(it.wrongBraille);
                answers[at].cells = cs;
                activePad.reset(cs);
                drawNav();
                activePad.focus();
              })
            : null;
          padHost.replaceChildren(activePad.root, el("div", { class: "actions row" }, activePad.clearBtn, activePad.lineBtn, activePad.kpToggle, loadWrongBtn));
          setKeyHandlers(activePad.handlers);
          activePad.focus();
        } else if (kind === "proof") {
          question.className = "question braille-q" + (/[가-힣]/.test(p.tex) && p.tex.length > 14 && !p.tex.startsWith("fig:") ? " text" : "");
          const more = [p.label, p.print2].filter(Boolean).join(" · ");
          question.replaceChildren(
            rich(p.tex, u.subject, true),
            el("p", { class: "label" }, (more ? `${more} · ` : "") + "바르게 점역된 점자를 고르세요 (숫자 키 1~4)"));
          choiceBtns = it.choices.map((c, idx) =>
            el("button", { type: "button", class: "choice choice-braille" + (answers[at].picked === idx ? " right" : ""), onclick: () => pickChoice(idx) },
              el("span", { class: "num" }, String(idx + 1)),
              el("span", { class: "body" }, braille(c.ascii))));
          choicesBox.replaceChildren(...choiceBtns);
          setKeyHandlers({
            down(e) {
              if (e.ctrlKey || e.altKey || e.metaKey || (e.target && e.target.tagName === "INPUT")) return;
              const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
              if (m) { e.preventDefault(); pickChoice(Number(m[1]) - 1); return; }
              if ((e.code === "Enter" || e.code === "NumpadEnter") && !e.repeat && at < items.length - 1) { e.preventDefault(); go(at + 1); }
            },
          });
        } else {
          question.className = "question braille-q";
          question.replaceChildren(braille(p.braille), el("p", { class: "label" }, "이 점자에 맞는 묵자를 고르세요 (숫자 키 1~4)"));
          choiceBtns = it.choices.map((c, idx) => {
            const more = [c.problem.label, c.problem.print2].filter(Boolean).join(" · ");
            const btn = el("button", { type: "button", class: "choice" + (answers[at].picked === idx ? " right" : ""), onclick: () => pickChoice(idx) },
              el("span", { class: "num" }, String(idx + 1)),
              el("span", { class: "body" },
                el("span", { class: "choice-main" }, rich(c.problem.tex, u.subject, false)),
                more ? el("span", { class: "choice-sub soft small" }, more) : null));
            return btn;
          });
          choicesBox.replaceChildren(...choiceBtns);
          setKeyHandlers({
            down(e) {
              if (e.ctrlKey || e.altKey || e.metaKey || (e.target && e.target.tagName === "INPUT")) return;
              const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
              if (m) { e.preventDefault(); pickChoice(Number(m[1]) - 1); return; }
              if ((e.code === "Enter" || e.code === "NumpadEnter") && !e.repeat && at < items.length - 1) { e.preventDefault(); go(at + 1); }
            },
          });
        }
        drawNav();
      }

      function go(idx) {
        if (idx < 0 || idx >= items.length) return;
        saveCurrentPad();
        at = idx;
        load();
      }

      function trySubmit() {
        saveCurrentPad();
        const left = items.filter((_, i) => !isAnswered(i)).length;
        if (left > 0 && !confirmPending) {
          confirmPending = true;
          statusMsg.textContent = `아직 답하지 않은 문항이 ${left}개 있습니다. 그대로 채점하려면 ‘답안 제출 및 채점’을 한 번 더 누르세요.`;
          return;
        }
        gradeExam();
      }

      function gradeExam() {
        const results = items.map((it, i) => {
          const p = it.problem, u = it.unit, ans = answers[i];
          if (it.kind === "write" || it.kind === "fix") {
            const loose = p.tex.startsWith("fig:") && p.braille.includes("\n");
            const g = MB.grade(MB.toCells(p.braille), ans.cells, { alt: (p.alt || []).map(MB.toCells), loose });
            return { it, ok: g.result === "correct", grade: g, ans };
          }
          const ok = ans.picked !== null && it.choices[ans.picked].correct;
          return { it, ok, ans };
        });
        const score = results.filter((r) => r.ok).length;
        const pct = Math.round((score / results.length) * 100);
        const passed = pct >= 80;
        if (user) store.saveExam(user, { track: trackId, score, total: results.length, passed });

        let onlyWrong = false;
        const reviewList = el("ol", { class: "exam-review" });
        const toggleBtn = button("틀린 문항만 보기", () => { onlyWrong = !onlyWrong; toggleBtn.setAttribute("aria-pressed", String(onlyWrong)); drawReview(); });

        function drawReview() {
          const shown = onlyWrong ? results.filter((r) => !r.ok) : results;
          if (!shown.length) { reviewList.replaceChildren(el("li", { class: "ok" }, "틀린 문항이 없습니다. 완벽합니다!")); return; }
          reviewList.replaceChildren(...shown.map((r) => {
            const idx = results.indexOf(r) + 1, p = r.it.problem, u = r.it.unit;
            const head = el("div", { class: "row" },
              el("strong", {}, `${idx}번`),
              el("span", { class: "kind " + r.it.kind }, kindLabel(r.it)),
              el("span", { class: "soft small" }, r.it.fixKind === "spelling" ? `한글 맞춤법 (${r.it.flaw})` : `${u.subject} · ${p.paragraph ? "4줄 점역" : articleName(u, p.article)}`),
              el("span", { class: "pill push" + (r.ok ? " done" : " bad") }, r.ok ? icon("check", 13) : null, r.ok ? "정답" : "오답"));
            if (r.it.kind === "write") {
              const wantOps = MB.toCells(p.braille).map((m) => ({ t: "same", want: m, got: null }));
              return el("li", { class: r.ok ? "ok" : "no" }, head,
                el("div", {}, p.paragraph ? renderLines(p, u.subject) : rich(p.tex, u.subject, false)),
                r.ans.cells.length ? el("div", {}, el("span", { class: "soft small" }, "내 입력: "), reading(r.grade.ops, "got", u, p))
                  : el("p", { class: "soft small" }, "내 입력: (미입력)"),
                !r.ok ? el("div", {}, el("span", { class: "soft small" }, "정답: "), reading(wantOps, "want", u, p)) : null,
                el("p", { class: "soft small" }, ...prose(p.hint)));
            }
            if (r.it.kind === "fix") {
              const wantOps = MB.toCells(p.braille).map((m) => ({ t: "same", want: m, got: null }));
              return el("li", { class: r.ok ? "ok" : "no" }, head,
                r.it.fixKind === "spelling"
                  ? el("p", { class: "small" }, el("strong", {}, "제시 문장: "), p.wrongText, " → ", el("strong", {}, `${p.wrongWord} → ${p.rightWord}`))
                  : el("div", {}, rich(p.tex, u.subject, false), el("p", { class: "soft small" }, `제시된 오류: ${r.it.flaw}`)),
                r.ans.cells.length ? el("div", {}, el("span", { class: "soft small" }, "내 입력: "), reading(r.grade.ops, "got", u, p))
                  : el("p", { class: "soft small" }, "내 입력: (미입력)"),
                !r.ok ? el("div", {}, el("span", { class: "soft small" }, "바른 점자: "), reading(wantOps, "want", u, p)) : null,
                el("p", { class: "soft small" }, ...prose(p.hint)));
            }
            if (r.it.kind === "proof") {
              const picked = r.ans.picked !== null ? r.it.choices[r.ans.picked] : null;
              const wantCells = MB.toCells(p.braille);
              const wantOps = wantCells.map((m) => ({ t: "same", want: m, got: null }));
              const loose = p.tex.startsWith("fig:") && p.braille.includes("\n");
              const diff = picked && !r.ok
                ? MB.grade(wantCells, picked.cells, { alt: (p.alt || []).map(MB.toCells), loose })
                : null;
              return el("li", { class: r.ok ? "ok" : "no" }, head,
                el("div", {}, rich(p.tex, u.subject, false)),
                picked
                  ? el("div", {},
                      el("span", { class: "soft small" }, `내 선택${picked.flaw ? ` (${picked.flaw})` : ""}: `),
                      diff ? reading(diff.ops, "got", u, p) : reading(wantOps, "want", u, p))
                  : el("p", { class: "soft small" }, "내 선택: (미선택)"),
                !r.ok ? el("div", {}, el("span", { class: "soft small" }, "바른 점자: "), reading(wantOps, "want", u, p)) : null,
                el("p", { class: "soft small" }, ...prose(p.hint)));
            }
            const correctChoice = r.it.choices.find((c) => c.correct).problem;
            const pickedChoice = r.ans.picked !== null ? r.it.choices[r.ans.picked].problem : null;
            return el("li", { class: r.ok ? "ok" : "no" }, head,
              el("div", {}, braille(p.braille)),
              el("p", { class: "small" }, el("span", { class: "soft" }, "내 선택: "), pickedChoice ? rich(pickedChoice.tex, u.subject, false) : "(미선택)"),
              !r.ok ? el("p", { class: "small" }, el("span", { class: "soft" }, "정답: "), rich(correctChoice.tex, u.subject, false)) : null,
              el("p", { class: "soft small" }, ...prose(p.hint)));
          }));
        }

        show(
          el("div", { class: "row page-head" }, backBtn("모의고사 목록", lobby), el("h1", {}, `${trackId} 모의고사 채점 결과`)),
          el("div", { class: "score-box" + (passed ? "" : " fail") },
            el("div", {},
              el("h2", {}, `${score} / ${results.length}점 (${pct}%) · ${passed ? "합격" : "재응시 권장"}`),
              el("p", { class: "soft small" }, passed ? "합격 기준(80% 이상)을 넘었습니다." : "합격 기준은 80% 이상입니다. 틀린 문항을 확인하고 다시 도전해 보세요.")),
            el("div", { class: "row" }, toggleBtn, button("새 문제로 다시 응시", () => runExam(trackId, subjects, mode), "main"))),
          reviewList);
        drawReview();
      }

      show(
        el("div", { class: "row page-head" }, backBtn("모의고사 목록", lobby), el("h1", {}, `${trackId} 모의고사`), submitBtn),
        navBox,
        el("div", { class: "bar row" }, count, kindBadge, meta),
        question, padHost, choicesBox, statusMsg,
        el("div", { class: "actions row" }, prevBtn, nextBtn, el("span", { class: "push" }), button("답안 제출 및 채점", trySubmit, "main")));
      load();
    }

    lobby();
  }

  MB.extras = { keyboardCheckView, referenceView, freePracticeView, examView };
})(globalThis);
