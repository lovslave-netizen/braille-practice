// 진행 상황 저장 + 구글 시트(Apps Script 웹앱) 동기화 + 4자리 PIN 보호.
// 모든 기록은 먼저 이 브라우저(localStorage)에 안전하게 저장하고, 동기화 주소가 있으면 구글 시트로 모아 보낸다.
(function (root) {
  const MB = (root.MB = root.MB || {});
  const PREFIX = "mathbraille:v1:";
  const URL_KEY = "mathbraille:syncUrl";

  const makeKey = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);

  // file:// 와 https://, Node 모두에서 똑같이 동작하는 순수 JS 해시 (ID + PIN → 32자리 16진수)
  MB.hashPin = (id, pin) => {
    const src = `braille-v1:${String(id).trim()}:${String(pin).trim()}`;
    let h1 = 0xdeadbeef ^ src.length, h2 = 0x41c6ce57 ^ src.length, h3 = 0x9e3779b9, h4 = 0x85ebca6b;
    for (let i = 0; i < src.length; i++) {
      const ch = src.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
      h3 = Math.imul(h3 ^ (ch + i), 2246822519);
      h4 = Math.imul(h4 ^ (ch * 31), 3266489917);
    }
    const mix = (a, b) => (Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)) >>> 0;
    return [mix(h1, h2), mix(h2, h3), mix(h3, h4), mix(h4, h1)].map((n) => n.toString(16).padStart(8, "0")).join("");
  };

  /** 로컬 기록과 원격(구글 시트) 기록을 key 기준으로 유실 없이 합친다. */
  MB.mergeData = (local, remote) => {
    const seenA = new Set(), attempts = [];
    for (const a of [...(remote.attempts || []), ...(local.attempts || [])]) {
      if (!a || !a.key || seenA.has(a.key)) continue;
      seenA.add(a.key);
      attempts.push(a);
    }
    attempts.sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));

    const last = { ...(remote.last || {}) };
    for (const [g, loc] of Object.entries(local.last || {})) {
      const rem = last[g];
      if (!rem || String(loc.at || "") >= String(rem.at || "")) last[g] = loc;
    }

    const seenE = new Set(), exams = [];
    for (const ex of [...(remote.exams || []), ...(local.exams || [])]) {
      if (!ex || !ex.track) continue;
      const ek = ex.key || `${ex.at}|${ex.track}|${ex.score}`;
      if (seenE.has(ek)) continue;
      seenE.add(ek);
      exams.push(ex);
    }
    exams.sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));

    return {
      attempts,
      last,
      exams,
      pinHash: local.pinHash || remote.pinHash || "",
      pending: Array.isArray(local.pending) ? local.pending : [],
      dirty: Boolean(local.dirty),
    };
  };

  MB.Store = class {
    constructor(storage, { syncUrl = null, fetchImpl = null, onStatus = null } = {}) {
      this.storage = storage;
      this._explicitUrl = syncUrl;
      this._fetch = fetchImpl;
      this._onStatus = onStatus;
      this._timers = new Map();
    }

    getSyncUrl() {
      if (this._explicitUrl !== null) return this._explicitUrl;
      const saved = this.storage.getItem(URL_KEY);
      if (saved && saved.startsWith("https://")) return saved;
      return typeof MB.SYNC_URL === "string" && MB.SYNC_URL.startsWith("https://") ? MB.SYNC_URL : "";
    }

    setSyncUrl(url) {
      const clean = String(url || "").trim();
      if (clean && !clean.startsWith("https://")) return false;
      this.storage.setItem(URL_KEY, clean);
      return true;
    }

    _say(state, text) { if (this._onStatus) this._onStatus(state, text); }
    _doFetch(url, opt) {
      const fn = this._fetch || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
      if (!fn) return Promise.reject(new Error("fetch unavailable"));
      return fn(url, opt);
    }

    validId(id) { return /^[가-힣A-Za-z0-9_-]{1,20}$/.test(id); }
    validPin(pin) { return /^\d{4}$/.test(String(pin || "").trim()); }
    exists(id) { return this.storage.getItem(PREFIX + id) !== null; }

    /** 로컬에 저장된 PIN 해시와 맞는지 검사한다. PIN이 없던 옛 기록은 새 PIN을 등록해 호환한다. */
    checkLocalPin(id, pin) {
      if (!this.exists(id)) return true;
      const d = this.load(id);
      const h = MB.hashPin(id, pin);
      if (!d.pinHash) { d.pinHash = h; d.dirty = true; this.save(id, d); return true; }
      return d.pinHash === h;
    }

    create(id, pin = "0000") {
      const pinHash = this.validPin(pin) ? MB.hashPin(id, pin) : "";
      this.save(id, { attempts: [], last: {}, exams: [], pinHash, pending: [], dirty: true });
      this._schedule(id);
    }
    save(id, data) { this.storage.setItem(PREFIX + id, JSON.stringify(data)); }

    load(id) {
      const raw = this.storage.getItem(PREFIX + id);
      if (raw === null) return { attempts: [], last: {}, exams: [], pinHash: "", pending: [], dirty: false };
      try {
        const d = JSON.parse(raw);
        if (Array.isArray(d.attempts)) {
          return {
            attempts: d.attempts,
            last: d.last && !d.last.unit ? d.last : {},
            exams: Array.isArray(d.exams) ? d.exams : [],
            pinHash: typeof d.pinHash === "string" ? d.pinHash : "",
            pending: Array.isArray(d.pending) ? d.pending : [],
            dirty: Boolean(d.dirty),
          };
        }
      } catch { /* 아래에서 원본을 남긴다 */ }
      this.storage.setItem(PREFIX + id + ":망가진원본:" + Date.now(), raw);
      const empty = { attempts: [], last: {}, exams: [], pinHash: "", pending: [], dirty: false };
      this.save(id, empty);
      return empty;
    }

    record(id, { problem, result }) {
      const d = this.load(id);
      const item = { key: makeKey(), problem, result, at: new Date().toISOString() };
      d.attempts.push(item);
      d.pending.push(item);
      this.save(id, d);
      this._schedule(id);
    }

    /** 과목(group)마다 마지막으로 풀던 곳 */
    setLast(id, group, last) {
      const d = this.load(id);
      d.last[group] = { ...last, at: new Date().toISOString() };
      d.dirty = true;
      this.save(id, d);
      this._schedule(id);
    }

    saveExam(id, entry) {
      const d = this.load(id);
      d.exams.push({ key: makeKey(), ...entry, at: new Date().toISOString() });
      d.dirty = true;
      this.save(id, d);
      this._schedule(id);
    }

    _schedule(id) {
      if (!this.getSyncUrl()) { this._say("local", "이 PC에만 저장"); return; }
      this._say("pending", "저장 대기…");
      if (this._timers.has(id)) clearTimeout(this._timers.get(id));
      const t = setTimeout(() => { this._timers.delete(id); this.push(id); }, 1500);
      if (t && typeof t.unref === "function") t.unref();
      this._timers.set(id, t);
    }

    /** 아직 보내지 않은 기록을 구글 시트로 보낸다. 전송 성공 확인 후에만 대기열에서 지운다. */
    async push(id, { keepalive = false } = {}) {
      const url = this.getSyncUrl();
      if (!url) { this._say("local", "이 PC에만 저장"); return { ok: false, localOnly: true }; }
      const d = this.load(id);
      if (!d.pinHash) { this._say("offline", "PIN 필요"); return { ok: false, error: "bad pin" }; }
      if (!d.pending.length && !d.dirty) { this._say("synced", "구글 시트 저장됨"); return { ok: true }; }
      const batch = d.pending.slice();
      const sentKeys = new Set(batch.map((x) => x.key));
      this._say("syncing", "구글 시트 저장 중…");
      try {
        const res = await this._doFetch(url, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ id, pin: d.pinHash, attempts: batch, last: d.last, exams: d.exams }),
          keepalive,
        });
        const body = await res.json();
        if (!body || !body.ok) {
          if (body && body.error === "bad pin") { this._say("offline", "PIN 불일치"); return { ok: false, error: "bad pin" }; }
          throw new Error("sync failed");
        }
        const cur = this.load(id);
        cur.pending = cur.pending.filter((x) => !sentKeys.has(x.key));
        if (!cur.pending.length) cur.dirty = false;
        this.save(id, cur);
        this._say("synced", "구글 시트 저장됨");
        return { ok: true };
      } catch {
        this._say("offline", "오프라인 (연결되면 자동 저장)");
        return { ok: false };
      }
    }

    /** 구글 시트에서 ID+PIN으로 기록을 받아 로컬과 합친다. PIN이 틀리면 badPin: true 반환. */
    async pull(id, pin) {
      const url = this.getSyncUrl();
      if (!url) {
        if (this.exists(id) && !this.checkLocalPin(id, pin)) return { ok: false, badPin: true, exists: true };
        this._say("local", "이 PC에만 저장");
        return { ok: false, localOnly: true, exists: this.exists(id) };
      }
      const pinHash = MB.hashPin(id, pin);
      this._say("syncing", "기록 확인 중…");
      try {
        const res = await this._doFetch(`${url}?id=${encodeURIComponent(id)}&pin=${encodeURIComponent(pinHash)}`);
        const body = await res.json();
        if (!body || !body.ok) {
          if (body && body.error === "bad pin") {
            this._say("offline", "비밀번호(PIN) 불일치");
            return { ok: false, badPin: true, exists: true };
          }
          throw new Error("pull failed");
        }
        if (body.exists || this.exists(id)) {
          const local = this.load(id);
          local.pinHash = pinHash;
          const merged = MB.mergeData(local, body);
          this.save(id, merged);
        }
        this._say("synced", "구글 시트 연결됨");
        return { ok: true, exists: Boolean(body.exists || this.exists(id)) };
      } catch {
        if (this.exists(id) && !this.checkLocalPin(id, pin)) return { ok: false, badPin: true, exists: true };
        this._say("offline", "오프라인 (이 PC 기록 사용)");
        return { ok: false, exists: this.exists(id) };
      }
    }
  };

  /** 문제마다 마지막 결과로 센다. 정답을 본 것(shown)은 맞힌 것이 아니다. */
  MB.summary = (attempts, problems) => {
    const last = new Map(attempts.map((a) => [a.problem, a.result]));
    const ids = problems.map((p) => p.id).filter((id) => last.has(id));
    return {
      solved: ids.filter((id) => last.get(id) === "correct"),
      wrong: ids.filter((id) => last.get(id) !== "correct"),
      total: problems.length,
    };
  };

  if (typeof module !== "undefined") module.exports = MB;
})(globalThis);
