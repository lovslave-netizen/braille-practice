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
    const { el, button, cell, show, setNav, setKeyHandlers, getInputMode, setInputMode, goHome } = ui;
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
          (passed.has(st.id) ? "✓ " : `${idx + 1}. `) + st.title.split(": ")[1])));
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
      el("div", { class: "row" }, button("← 돌아가기", goHome, "quiet"), el("h1", {}, "키보드 동시입력 점검")),
      el("p", { class: "bar soft" }, "일부 노트북 키보드는 6키 동시 입력이 막혀 있을 수 있습니다. 3단계로 점검해 보고, 안 되면 래치 모드로 바꿔 연습할 수 있습니다."),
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
          button("6키가 안 눌려요 → 래치 모드 쓰기", () => { setInputMode("latch"); syncMode(); msg.textContent = "래치 모드로 바꿨습니다. 이제 한 점씩 눌러 점자를 입력할 수 있습니다."; }))));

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
    const { el, button, rich, prose, braille, show, setNav, goHome, app } = ui;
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
    const search = el("input", { type: "search", placeholder: "기호, 이름, 설명, 항 번호로 검색 (예: 분수, 약어, 스타카토, 제14항)", "aria-label": "규정 검색" });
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
      el("div", { class: "row" }, button("← 돌아가기", goHome, "quiet"), el("h1", {}, "규정 일람표 · 빠른 검색")),
      el("div", { class: "search-bar" }, tabs, search, count),
      el("div", { class: "scroll" }, el("table", { class: "learn" },
        el("thead", {}, el("tr", {}, ["번호", "묵자", "이름", "점자", "설명"].map((t) => el("th", { scope: "col" }, t)))),
        tbody)));
    app.className = "wide";
    drawTabs();
    drawTable();
  }

  // ---- 3. 실전 모의고사 ----
  const EXAM_TRACKS = [
    ["전체", "전 과목 종합 (국어·수학·과학·영어·음악)", ["국어", "수학", "과학", "영어", "음악"]],
    ["국어", "한글 점자 제1~74항", ["국어"]],
    ["수학", "수학 점자 제1~66항", ["수학"]],
    ["과학", "과학 점자 제1~32항·부록", ["과학"]],
    ["영어", "통일영어점자 (UEB)", ["영어"]],
    ["음악", "서양 음악 점자", ["음악"]],
  ];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function examView(ui) {
    const { el, button, rich, prose, braille, reading, show, setNav, setKeyHandlers, createPad, store, getUser, goHome, articleName } = ui;
    setNav("exam");
    const user = getUser();

    function lobby() {
      const exams = user ? store.load(user).exams : [];
      show(
        el("div", { class: "row" }, button("← 돌아가기", goHome, "quiet"), el("h1", {}, "실전 모의고사")),
        el("p", { class: "bar soft" }, "과목별로 무작위 20문항(점자 쓰기 10문항 + 4지선다 점자 읽기 10문항)을 출제합니다. 끝까지 푼 뒤 한 번에 채점합니다(80% 이상 합격)."),
        el("ol", { class: "units" }, EXAM_TRACKS.map(([id, desc, subjects]) => {
          const hist = exams.filter((x) => x.track === id);
          const last = hist.at(-1);
          const best = hist.length ? Math.max(...hist.map((x) => Math.round((x.score / x.total) * 100))) : null;
          return el("li", {},
            el("div", {},
              el("h2", {}, id + " 모의고사"),
              el("p", { class: "soft small" }, desc + (last ? ` · 최근 ${last.score}/${last.total}점(${Math.round((last.score / last.total) * 100)}%) · 최고 ${best}%` : " · 아직 응시 기록 없음"))),
            el("div", { class: "row" }, button("20문항 시작", () => runExam(id, subjects), "main")));
        })));
    }

    function runExam(trackId, subjects) {
      const pool = MB.units
        .filter((u) => subjects.includes(u.subject))
        .flatMap((u) => MB.packProblems(u).map((p) => ({ unit: u, problem: p })));
      const picked = shuffle(pool);
      const writes = picked.slice(0, 10).map((x) => ({ ...x, kind: "write" }));
      const reads = picked.slice(10, 20).map((x) => ({ ...x, kind: "read", choices: MB.makeChoices(x.problem, x.unit, MB.units) }));
      const items = shuffle([...writes, ...reads]);
      const answers = items.map((it) => (it.kind === "write" ? { cells: [] } : { picked: null }));
      let at = 0, confirmPending = false;

      const count = el("span", { "aria-live": "polite" });
      const kindBadge = el("span", { class: "kind" });
      const meta = el("span", { class: "soft small" });
      const navBox = el("div", { class: "exam-nav" });
      const question = el("div", { class: "question" });
      const padHost = el("div", {});
      const choicesBox = el("div", { class: "choices", role: "group", "aria-label": "묵자 보기" });
      const statusMsg = el("p", { class: "soft small", "aria-live": "polite" });
      const prevBtn = button("이전", () => go(at - 1));
      const nextBtn = button("다음", () => go(at + 1));
      const submitBtn = button("답안 제출 및 채점", trySubmit, "main push");
      let activePad = null, choiceBtns = [];

      const isAnswered = (i) => (items[i].kind === "write" ? answers[i].cells.length > 0 : answers[i].picked !== null);

      function drawNav() {
        navBox.replaceChildren(...items.map((_, i) =>
          button(String(i + 1), () => go(i), (i === at ? "cur" : isAnswered(i) ? "answered" : ""))));
      }

      function saveCurrentPad() {
        if (activePad && items[at].kind === "write") answers[at].cells = activePad.getCells();
      }

      function pickChoice(idx) {
        if (items[at].kind !== "read") return;
        answers[at].picked = idx;
        confirmPending = false;
        statusMsg.textContent = `${idx + 1}번 보기를 골랐습니다.`;
        choiceBtns.forEach((b, i) => b.classList.toggle("right", i === idx));
        drawNav();
      }

      function load() {
        const it = items[at], p = it.problem, u = it.unit, write = it.kind === "write";
        confirmPending = false;
        statusMsg.textContent = "";
        count.textContent = `${at + 1} / ${items.length}`;
        kindBadge.textContent = write ? "점자 쓰기" : "점자 읽기";
        kindBadge.className = "kind " + (write ? "write" : "read");
        meta.textContent = `${u.subject} · ${articleName(u, p.article)}`;
        prevBtn.disabled = at === 0;
        nextBtn.disabled = at === items.length - 1;
        padHost.hidden = !write;
        choicesBox.hidden = write;
        activePad = null;
        choiceBtns = [];

        if (write) {
          question.className = "question" + (/[가-힣]/.test(p.tex) && p.tex.length > 14 && !p.tex.startsWith("fig:") ? " text" : "");
          const more = [p.label, p.print2, p.writeHint].filter(Boolean).join(" · ");
          question.replaceChildren(rich(p.tex, u.subject, true), more ? el("p", { class: "label" }, more) : "");
          activePad = createPad({
            initial: answers[at].cells,
            onChange(cs) { answers[at].cells = cs; drawNav(); },
            onEnter() { if (at < items.length - 1) go(at + 1); },
          });
          padHost.replaceChildren(activePad.root, el("div", { class: "actions row" }, activePad.clearBtn, activePad.lineBtn, activePad.kpToggle));
          setKeyHandlers(activePad.handlers);
          activePad.focus();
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
          if (it.kind === "write") {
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
              el("span", { class: "kind " + r.it.kind }, r.it.kind === "write" ? "점자 쓰기" : "점자 읽기"),
              el("span", { class: "soft small" }, `${u.subject} · ${articleName(u, p.article)}`),
              el("span", { class: "pill push" + (r.ok ? " done" : "") }, r.ok ? "정답 ✓" : "오답"));
            if (r.it.kind === "write") {
              const wantOps = MB.toCells(p.braille).map((m) => ({ t: "same", want: m, got: null }));
              return el("li", { class: r.ok ? "ok" : "no" }, head,
                el("div", {}, rich(p.tex, u.subject, false)),
                r.ans.cells.length ? el("div", {}, el("span", { class: "soft small" }, "내 입력: "), reading(r.grade.ops, "got", u, p))
                  : el("p", { class: "soft small" }, "내 입력: (미입력)"),
                !r.ok ? el("div", {}, el("span", { class: "soft small" }, "정답: "), reading(wantOps, "want", u, p)) : null,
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
          el("div", { class: "row" }, button("← 모의고사 목록", lobby, "quiet"), el("h1", {}, `${trackId} 모의고사 채점 결과`)),
          el("div", { class: "score-box" + (passed ? "" : " fail") },
            el("div", {},
              el("h2", {}, `${score} / ${results.length}점 (${pct}%) · ${passed ? "합격 ✓" : "재응시 권장"}`),
              el("p", { class: "soft small" }, passed ? "합격 기준(80% 이상)을 넘었습니다." : "합격 기준은 80% 이상입니다. 틀린 문항을 확인하고 다시 도전해 보세요.")),
            el("div", { class: "row" }, toggleBtn, button("새 문제로 다시 응시", () => runExam(trackId, subjects), "main"))),
          reviewList);
        drawReview();
      }

      show(
        el("div", { class: "row" }, button("← 모의고사 목록", lobby, "quiet"), el("h1", {}, `${trackId} 모의고사`), submitBtn),
        navBox,
        el("div", { class: "bar row" }, count, kindBadge, meta),
        question, padHost, choicesBox, statusMsg,
        el("div", { class: "actions row" }, prevBtn, nextBtn, el("span", { class: "push" }), button("답안 제출 및 채점", trySubmit, "main")));
      load();
    }

    lobby();
  }

  MB.extras = { keyboardCheckView, referenceView, examView };
})(globalThis);
