"""규정 HWP 원문의 점자와 data/*.js 를 양쪽으로 대조한다.

앞 방향: 규정 기호·예문의 점자가 원문의 같은 항에 그대로 있는지 (빈칸 수까지, 원문에서 줄이 바뀐 자리와 공간 표기는 내용만).
뒤 방향: 문제·배우기·규정 내용 어디에도 없는 원문 점자를 모두 보여 준다.
  사용: python -I tools/check_source.py <규정.hwp>"""
import json, re, struct, subprocess, sys, zlib
from pathlib import Path
import olefile

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
LONG = set(range(1, 24)) - {10, 13}  # 8글자를 차지하는 제어 문자


def records(ole, name):
    d, i = zlib.decompress(ole.openstream(name).read(), -15), 0
    while i < len(d):
        h = struct.unpack_from("<I", d, i)[0]; i += 4
        size = h >> 20
        if size == 4095:
            size = struct.unpack_from("<I", d, i)[0]; i += 4
        yield h & 1023, h >> 10 & 1023, d[i:i + size]; i += size


def paragraphs(path, section):
    """문단마다 (보통 글자, [점자 조각]) — 점자는 글꼴 HSBRL01 로 가려낸다."""
    ole = olefile.OleFileIO(path)
    faces, shapes, hangul = [], [], 0
    for tag, _, b in records(ole, "DocInfo"):
        if tag == 17: hangul = struct.unpack_from("<2i", b)[1]
        elif tag == 19: faces.append(b[3:3 + 2 * struct.unpack_from("<H", b, 1)[0]].decode("utf-16le"))
        elif tag == 21: shapes.append(struct.unpack_from("<7H", b)[1])
    paras, stack = [], {}
    for tag, level, b in records(ole, section):
        if tag == 66: stack[level] = p = {"text": b"", "shape": []}; paras.append(p)
        elif tag == 67: stack[level - 1]["text"] = b
        elif tag == 68: stack[level - 1]["shape"] = list(struct.iter_unpack("<II", b))
    for p in paras:
        w = struct.unpack(f"<{len(p['text']) // 2}H", p["text"])
        i, plain, runs, was = 0, "", [], False
        while i < len(w):
            if w[i] < 32:
                was = False; i += 8 if w[i] in LONG else 1; continue
            shape = [s for a, s in p["shape"] if a <= i][-1]
            braille = "BRL" in faces[hangul + shapes[shape]].upper()
            if braille and not was: runs.append("")
            if braille: runs[-1] += chr(w[i])
            else: plain += chr(w[i])
            was = braille; i += 1
        yield plain.strip(), runs


def canon(s):
    return s.lower().translate(str.maketrans("~{}|‘’“”", "^[]\\''\"\""))


BLANK = "` \t\n\r\xa0"
chars, runs_at = {"국어": [], "수학": [], "과학": []}, []  # chars: [글자, 앞 빈칸 수(None=줄바꿈), 항]


def collect(section, start_rules, stop_fn=None):
    subject, now = None, 0
    for plain, runs in paragraphs(sys.argv[1], section):
        for prefix, name in start_rules:
            if plain.startswith(prefix): subject = name
        if stop_fn and subject and stop_fn(plain, subject): break
        if not subject: continue
        if m := re.match(r"제(\d+)항", plain): now = int(m[1])
        if plain.startswith("[부록]"): now = 0
        for r in runs:
            gap, start = None, len(chars[subject])
            for c in canon(r):
                if c in BLANK: gap = gap if gap is None else gap + 1
                else: chars[subject].append((c, gap, now)); gap = 0
            if len(chars[subject]) > start: runs_at.append((subject, start, len(chars[subject])))


collect("BodyText/Section1", [("제1항 기본 자음자", "국어"), ("제1항 숫자는", "수학"), ("제1항 원소", "과학")], lambda p, s: "한국 음악 점자" in p and s == "과학")

text = {s: "".join(c for c, _, _ in chars[s]) for s in chars}
used = {s: bytearray(len(text[s])) for s in chars}
js = "require('./js/core.js');for(const f of ['units','math1','math2','science','korean_ex','korean'])require('./data/'+f+'.js');console.log(JSON.stringify(MB.units))"
units = json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, check=True).stdout)


def parse(braille):
    out, gap = [], 0
    for c in canon(braille.strip("` ")):
        if c == "\n": gap = None
        elif c in BLANK: gap = gap if gap is None else gap + 1
        else: out.append((c, gap)); gap = 0
    return out


bad = 0
for u in units:
    s = u["subject"]
    whole = {}
    for sub, a, b in runs_at:
        if sub == s: whole.setdefault(text[s][a:b], []).append((a, b))
    for p in u["problems"]:
        if p["source"] == "AI 출제": continue
        cands = [p["braille"], *(p.get("alt") or [])]
        matched = None
        for b in cands:
            want = parse(b); key = "".join(c for c, _ in want)
            flat = "\n" in b
            spots = [m.start() for m in re.finditer("(?=" + re.escape(key) + ")", text[s])]
            here = [i for i in spots if chars[s][i][2] == p["article"]]
            def gaps_ok(i):
                return all(chars[s][i + k][1] is None or flat or chars[s][i + k][1] == g for k, (_, g) in enumerate(want) if k)
            if here and any(map(gaps_ok, here)): matched = (here, key); break
        if not matched:
            want = parse(p["braille"]); key = "".join(c for c, _ in want)
            spots = [m.start() for m in re.finditer("(?=" + re.escape(key) + ")", text[s])]
            here = [i for i in spots if chars[s][i][2] == p["article"]]
            bad += 1
            if not here: print("그 항에 없음:", p["id"], f"제{p['article']}항", p["braille"].replace("\n", " / "), "| 다른 항:", sorted({chars[s][i][2] for i in spots}))
            else: print("빈칸이 다름:", p["id"], p["braille"], "| 원문:", "".join(("/" if g is None else "`" * g) + c for c, g, _ in chars[s][here[0]:here[0] + len(key)]))
        elif p["source"] == "규정 예문":
            for i in matched[0]: used[s][i:i + len(matched[1])] = b"\1" * len(matched[1])
    short = [l["braille"] for l in u["learn"]] + [x[1] for n in u["notes"] for x in n["samples"]] + [b for _, r in u["rules"] for b in re.findall("«(.*?)»", r)]
    short += [p["braille"] for p in u["problems"] if p["source"] == "규정 기호"]
    for b in short:
        for a, e in whole.get("".join(c for c, _ in parse(b)), []): used[s][a:e] = b"\1" * (e - a)

for s in chars:
    print(f"{s}: 원문 점자 {len(text[s])}칸 가운데 {sum(used[s])}칸이 사이트에 있음")
    for sub, a, b in runs_at:
        if sub == s and not all(used[s][a:b]):
            line = "".join(("`" * (g or 0) if i else "") + c for i, (c, g, _) in enumerate(chars[s][a:b]))
            print(f"  사이트에 없음: 제{chars[s][a][2]}항", line)
sys.exit(bool(bad))
