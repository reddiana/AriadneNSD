"""M105 시안(빈 곳에 끌어 놓아 새 Method로 빼기)을 만든다. 틀(style)은 M91 페이지에서, NS 그림 조각은
M93 빌드 스크립트(2026-11-28-u3-u6-study-build.py)에서 그대로 가져온다.

python diary/assets/2026-12-05-drag-extract-study-build.py
→ diary/assets/2026-12-05-drag-extract-study.html
"""
import pathlib
import re

HERE = pathlib.Path(__file__).parent
M91 = (HERE / "2026-11-28-interaction-abstraction-study.html").read_text(encoding="utf-8")
STYLE = re.search(r"<style>(.*?)</style>", M91, re.S).group(1)
STYLE = STYLE.replace("/* M89 · M90과 같은 틀.", "/* M91과 같은 틀(복사). M91:")
STYLE += """
.ns .chip { fill: var(--accent); stroke: none; }
.ns .chipt { fill: var(--panel); font-family: var(--mono); font-weight: 600; font-size: 11px; }
.ns .prev { stroke: var(--accent); stroke-width: 2.5; stroke-dasharray: 5 3; }
.ns .ghost { stroke: var(--accent); stroke-width: 1.6; stroke-dasharray: 5 3; fill: var(--hl); fill-opacity: .55; }
.ns .gline { stroke: var(--accent); stroke-width: 1.2; stroke-dasharray: 4 3; }
.ns .gt { fill: var(--accent); font-size: 11px; }
.ns .ptr { fill: var(--ink); stroke: var(--paper); stroke-width: 1; }
.ns .tip { fill: var(--accent); font-size: 11.5px; font-weight: 600; }
.ns .no { stroke: #c0392b; stroke-width: 2; fill: var(--paper); }
.ns .dg { fill: var(--paper); }
.ns .dim { opacity: .32; }
.ns .dsel { stroke: var(--sel); stroke-width: 2.5; }
.ns .colt { fill: var(--muted); font-size: 11.5px; font-weight: 600; }
.ns .zx { fill: var(--pick-soft); stroke: none; }
.ns .zr { fill: url(#hatch); stroke: none; }
.ns .zb { fill: var(--hl); stroke: none; }
.ns .canvas { fill: var(--box); stroke: var(--line); }
.ns .edt { fill: var(--hl); stroke: var(--accent); stroke-width: 1.6; }
.ns .lab { fill: var(--pick); font-size: 11px; font-weight: 600; }
.ns .labr { fill: var(--muted); font-size: 11px; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; color: var(--muted); font-size: 13px; }
.legend i { display: inline-block; width: 14px; height: 11px; border-radius: 2px; margin-right: 6px; vertical-align: -1px; border: 1px solid var(--line); }
.cards.wide { grid-template-columns: 1fr; }
.cards.wide .card { grid-template-columns: minmax(260px, 1fr) auto; column-gap: 20px; }
.cards.wide .card > header { grid-column: 1 / -1; }
.cards.wide .card > figure { grid-column: 2; grid-row: 2 / span 2; margin: 0; }
"""

# ---------- NS 그림 조각 (M93에서 복사) ----------

P_H = 30  # 처리 블록 높이
W_COND = 22  # 반복 블록의 조건 칸 높이
W_BAR = 14  # 반복 블록의 왼쪽 띠
HEAD = 22  # 헤더 높이


def txt(x, y, s, cls="", size=None, anchor="middle"):
    st = f' style="font-size:{size}px"' if size else ""
    c = f' class="{cls}"' if cls else ""
    return f'<text{c} x="{x}" y="{y}" text-anchor="{anchor}"{st}>{s}</text>'


def item_h(it):
    if it[0] in ("p", "c"):
        return P_H
    return W_COND + sum(item_h(i) for i in it[2])


def draw_items(items, x, y, w, h=None):
    """본문의 블록들. h가 있으면 마지막 블록이 남은 높이를 채운다.
    블록: ("p", 글) 처리 · ("c", 이름, 표시) 호출 · ("w", 조건, [안], 표시) 반복. 표시: "" · "sel" · "dim"."""
    out = []
    cy = y
    if h is None:
        h = sum(item_h(i) for i in items)
    for k, it in enumerate(items):
        ih = item_h(it) if k < len(items) - 1 else (y + h - cy)
        mark = it[-1] if it[0] in ("c", "w") and len(it) > (2 if it[0] == "c" else 3) else ""
        g = []
        if it[0] == "p":
            g.append(f'<rect class="dg" x="{x}" y="{cy}" width="{w}" height="{ih}"/>')
            g.append(txt(x + w / 2, cy + ih / 2 + 4, it[1], "mut" if it[1] == "∅" else ""))
        elif it[0] == "c":
            g.append(f'<rect class="dg" x="{x}" y="{cy}" width="{w}" height="{ih}"/>')
            g.append(f'<line x1="{x + 6}" y1="{cy}" x2="{x + 6}" y2="{cy + ih}"/>')
            g.append(f'<line x1="{x + w - 6}" y1="{cy}" x2="{x + w - 6}" y2="{cy + ih}"/>')
            g.append(txt(x + w / 2, cy + ih / 2 + 4, it[1]))
        else:  # ("w", cond, inner, mark)
            g.append(f'<rect class="dg" x="{x}" y="{cy}" width="{w}" height="{ih}"/>')
            g.append(f'<line x1="{x + W_BAR}" y1="{cy + W_COND}" x2="{x + w}" y2="{cy + W_COND}"/>')
            g.append(f'<line x1="{x + W_BAR}" y1="{cy + W_COND}" x2="{x + W_BAR}" y2="{cy + ih}"/>')
            g.append(txt(x + w / 2, cy + 15, it[1], size=11.5))
            g += draw_items(it[2], x + W_BAR, cy + W_COND, w - W_BAR, ih - W_COND)
        if mark == "dim":
            out.append('<g class="dim">' + "".join(g) + "</g>")
        else:
            out += g
        if mark == "sel":
            out.append(f'<rect class="selr" x="{x + 1.5}" y="{cy + 1.5}" width="{w - 3}" height="{ih - 3}"/>')
        cy += ih
    return out


def diagram(x, y, w, name, items, head_mark=""):
    """헤더 있는 다이어그램. head_mark: "" · "sel"(헤더 선택) · "edit"(이름 필드가 열림, 이름 전체 선택) · "new"."""
    bh = sum(item_h(i) for i in items)
    out = []
    if head_mark == "new":
        out.append(f'<rect class="newr" x="{x - 3}" y="{y - 3}" width="{w + 6}" height="{HEAD + bh + 6}"/>')
    out += [f'<rect class="dg" x="{x}" y="{y}" width="{w}" height="{HEAD + bh}"/>',
            f'<rect x="{x}" y="{y}" width="{w}" height="{HEAD + bh}"/>',
            f'<line x1="{x}" y1="{y + HEAD}" x2="{x + w}" y2="{y + HEAD}"/>']
    if head_mark == "edit":
        tw = len(name) * 7 + 8
        out.append(f'<rect class="edt" x="{x + w / 2 - tw / 2}" y="{y + 3}" width="{tw}" height="{HEAD - 6}"/>')
    out.append(txt(x + w / 2, y + 15, name, size=12))
    if head_mark == "sel":
        out.append(f'<rect class="dsel" x="{x + 1.5}" y="{y + 1.5}" width="{w - 3}" height="{HEAD - 3}"/>')
    out += draw_items(items, x, y + HEAD, w)
    return out, HEAD + bh


def chip(x, y, label):
    """끌고 있는 블록 아이콘과 포인터."""
    return [f'<rect class="chip" x="{x}" y="{y}" width="{len(label) * 7.5 + 16}" height="20" rx="4"/>',
            f'<text class="chipt" x="{x + 8}" y="{y + 14}">{label}</text>',
            f'<path class="ptr" d="M{x - 6} {y - 14} l0 15 l4 -4 l3 7 l3 -1.5 l-3 -7 l5.5 0 z"/>']


def pointer(x, y):
    return [f'<path class="ptr" d="M{x} {y} l0 15 l4 -4 l3 7 l3 -1.5 l-3 -7 l5.5 0 z"/>']


def no_cursor(x, y):
    """금지 모양 커서."""
    return [f'<circle class="no" cx="{x + 7}" cy="{y + 7}" r="7"/>',
            f'<line class="no" x1="{x + 2}" y1="{y + 12}" x2="{x + 12}" y2="{y + 2}"/>']


def svg(w, h, label, parts, defs=""):
    body = "\n".join(parts)
    return (f'<svg class="ns" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{label}">\n'
            f'<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            f'<rect width="6" height="6" style="fill:var(--box);stroke:none"/><line x1="0" y1="0" x2="0" y2="6" style="stroke:var(--line);stroke-width:3"/></pattern>{defs}</defs>\n'
            f'{body}\n</svg>')


def bar(w, y, s):
    return [f'<rect class="bar" x="10" y="{y}" width="{w - 20}" height="18"/>', f'<text class="st" x="16" y="{y + 13}">{s}</text>']


def badge(x, y, n):
    """번호 딱지: 크고 정중앙."""
    return [f'<circle class="bd" cx="{x}" cy="{y}" r="10"/>', txt(x, y + 4.5, str(n), "bt")]


# ---------- 바탕 장면: Event 하나, Method 셋 ----------
# 실제 배치 규칙대로(02-layout 1.7): 종이 여백 24, 다이어그램 사이 44, Event 무리와 Method 무리 사이 88.

PAPER, GAP, KIND = 24, 44, 88
LOOP = ("w", "i > 0", [("c", "swap(a, 0, i)"), ("p", "i = i - 1")])


def scene_boxes(loop_mark="dim"):
    """바탕 장면의 다이어그램과 그 상자들."""
    ev_x, hs_x = PAPER, PAPER + 110 + KIND
    m2_x = hs_x + 210 + GAP
    parts = []
    boxes = []  # (x, y, w, h, 본문 아래 띠의 폭)
    p, h = diagram(ev_x, PAPER, 110, "onClick", [("c", "heap_sort(a)")])
    parts += p
    boxes.append((ev_x, PAPER, 110, h))
    loop = LOOP + (loop_mark,)
    p, h = diagram(hs_x, PAPER, 210, "heap_sort(a)", [("p", "n = len(a)"), loop, ("p", "print(a)")])
    parts += p
    boxes.append((hs_x, PAPER, 210, h))
    p, h = diagram(m2_x, PAPER, 120, "swap(a, i, j)", [("p", "⋯")])
    parts += p
    boxes.append((m2_x, PAPER, 120, h))
    p, h2 = diagram(m2_x, PAPER + h + GAP, 120, "show(a)", [("p", "⋯")])
    parts += p
    boxes.append((m2_x, PAPER + h + GAP, 120, h2))
    return parts, boxes


SW, SH = 640, 300  # 캔버스 크기(종이보다 넓게: 창이 그림보다 크다)


def zones(option):
    """Q1의 구역 지도. option 1: 둘레 24px를 뺀 빈 곳, 2: 다이어그램 밖 어디든, 3: Method 쪽 빈 곳만."""
    dg, boxes = scene_boxes("")
    parts = [f'<rect class="canvas" x="0.5" y="0.5" width="{SW - 1}" height="{SH - 1}"/>']
    if option == 3:
        mid = PAPER + 110 + KIND / 2
        parts.append(f'<rect class="zr" x="1" y="1" width="{mid - 1}" height="{SH - 2}"/>')
        parts.append(f'<rect class="zx" x="{mid}" y="1" width="{SW - mid - 1}" height="{SH - 2}"/>')
    else:
        parts.append(f'<rect class="zx" x="1" y="1" width="{SW - 2}" height="{SH - 2}"/>')
    for (x, y, w, h) in boxes:
        if option in (1, 3):
            parts.append(f'<rect class="zr" x="{x - PAPER}" y="{y - PAPER}" width="{w + 2 * PAPER}" height="{h + 2 * PAPER}"/>')
    # 본문 맨 끝 띠(지금도 드롭 위치): 아래 24px, 아래에 다이어그램이 있으면 틈의 위 반.
    for i, (x, y, w, h) in enumerate(boxes):
        band = PAPER
        for (x2, y2, w2, h2) in boxes:
            if y2 > y + h and x2 < x + w and x < x2 + w2:
                band = min(band, (y2 - y - h) / 2)
        parts.append(f'<rect class="zb" x="{x}" y="{y + h}" width="{w}" height="{band}"/>')
    parts += dg
    if option == 1:
        parts.append(txt(470, 268, "빼기", "lab"))
    elif option == 2:
        parts.append(txt(470, 268, "빼기", "lab"))
        parts.append(txt(178, 178, "빼기", "lab"))
    else:
        parts.append(txt(470, 268, "빼기", "lab"))
        parts.append(txt(90, 200, "놓을 수 없음", "labr"))
    return svg(SW, SH, f"Q1 {option}번의 구역", parts)


def drag_scene(mode):
    """Q2: 무한 반복이 아닌 While(i > 0)을 끌어 빈 곳에 가져간 순간. mode: now · ghost · label · column."""
    dg, boxes = scene_boxes("dim")
    parts = [f'<rect class="canvas" x="0.5" y="0.5" width="{SW - 1}" height="{SH - 1}"/>'] + dg
    px, py = 380, 196
    if mode == "now":
        parts += no_cursor(px + 10, py + 12) + pointer(px, py)
        parts.append(txt(px + 26, py + 24, "while i &gt; 0", "tip", anchor="start"))
        return svg(SW, SH, "지금: 빈 곳은 놓을 수 없음", parts)
    if mode == "column":
        x, y, w, h = boxes[3]
        parts.append(f'<rect class="prev" x="{x - 10}" y="{PAPER - 10}" width="{w + 20}" height="{y + h - PAPER + 20}"/>')
    if mode == "ghost":
        gx, gy, gw = px + 16, py + 4, 150
        parts += [f'<rect class="ghost" x="{gx}" y="{gy}" width="{gw}" height="{HEAD + 58}"/>',
                  f'<line class="gline" x1="{gx}" y1="{gy + HEAD}" x2="{gx + gw}" y2="{gy + HEAD}"/>',
                  txt(gx + gw / 2, gy + 15, "새 Method", "gt"),
                  f'<line class="gline" x1="{gx + 10}" y1="{gy + HEAD + 18}" x2="{gx + gw}" y2="{gy + HEAD + 18}"/>',
                  f'<line class="gline" x1="{gx + 10}" y1="{gy + HEAD + 18}" x2="{gx + 10}" y2="{gy + HEAD + 58}"/>',
                  txt(gx + gw / 2, gy + HEAD + 13, "i &gt; 0", "gt")]
    parts += pointer(px, py)
    ly = py - 8 if mode == "ghost" else py + 26
    parts.append(txt(px + 18, ly, "새 Method로 빼기", "tip", anchor="start"))
    return svg(SW, SH, f"Q2 {mode}", parts)


# ---------- Q3: 새 Method의 자리 (M93 U6의 작은 그림) ----------

def dgm(x, y, name, cls=""):
    w, hh, bh = 104, 20, 26
    out = []
    if cls == "new":
        out.append(f'<rect class="newr" x="{x}" y="{y}" width="{w}" height="{hh + bh}"/>')
    out += [f'<rect class="dg" x="{x}" y="{y}" width="{w}" height="{hh + bh}"/>' if cls != "new" else "",
            f'<rect x="{x}" y="{y}" width="{w}" height="{hh + bh}"/>',
            f'<line x1="{x}" y1="{y + hh}" x2="{x + w}" y2="{y + hh}"/>',
            txt(x + w / 2, y + 14, name, size=11.5),
            txt(x + w / 2, y + hh + 17, "⋯", "mut", size=11.5)]
    return out


def place_canvas(methods, label, note, drop=None):
    """Event 하나(왼쪽), Method 두 줄(오른쪽, 한 줄에 셋). drop = 놓은 자리(x, y)."""
    parts = [txt(62, 18, "Event", "colt"), txt(250, 18, "Method", "colt")]
    parts += dgm(10, 28, "onClick")
    for i, (name, cls) in enumerate(methods):
        col, row = divmod(i, 3)
        parts += dgm(140 + col * 116, 28 + row * 56, name, cls)
    if drop is not None:
        parts += [f'<circle cx="{drop[0]}" cy="{drop[1]}" r="5" style="fill:var(--accent);stroke:none"/>',
                  txt(drop[0] + 9, drop[1] + 4, "놓은 곳", "tip", anchor="start")]
    parts += bar(380, 206, note)
    return svg(380, 230, label, parts)


AFTER_SRC = [("heap_sort", ""), ("Method 1", "new"), ("swap", ""), ("show", "")]
BY_POINTER = [("heap_sort", ""), ("swap", ""), ("show", ""), ("Method 1", "new")]
BY_POINTER_MID = [("heap_sort", ""), ("swap", ""), ("Method 1", "new"), ("show", "")]
AT_END = [("heap_sort", ""), ("swap", ""), ("show", ""), ("Method 1", "new")]


# ---------- Q4: 놓은 뒤 ----------

def after_scene(mode):
    """놓은 뒤의 heap_sort와 새 Method. mode: edit · typed · head · call."""
    call_mark = "sel" if mode in ("typed", "call") else ""
    name = "sift(a, i)" if mode == "typed" else "Method 1"
    head_mark = {"edit": "edit", "head": "sel"}.get(mode, "")
    parts, h1 = diagram(10, 10, 200, "heap_sort(a)", [("p", "n = len(a)"), ("c", name, call_mark), ("p", "print(a)")])
    p, h2 = diagram(254, 10, 150, name, [LOOP], head_mark)
    parts += p
    note = {
        "edit": "블록 1개를 새 Method로 뺐습니다. 이름을 입력하세요.",
        "typed": "블록 1개를 새 Method sift(a, i)(으)로 뺐습니다.",
        "head": "블록 1개를 새 Method로 뺐습니다.",
        "call": "블록 1개를 새 Method로 뺐습니다.",
    }[mode]
    y = 10 + max(h1, h2) + 10
    parts += bar(420, y, note)
    return svg(420, y + 22, f"놓은 뒤 {mode}", parts)


# ---------- Q5: 툴바의 블록 아이콘 ----------

def icon_scene(mode):
    dg, boxes = scene_boxes("")
    parts = [f'<rect class="canvas" x="0.5" y="0.5" width="{SW - 1}" height="{SH - 1}"/>'] + dg
    px, py = 400, 230
    if mode == "refuse":
        parts += chip(px, py, "처리") + no_cursor(px + 50, py + 24)
        return svg(SW, SH, "블록 아이콘은 빈 곳에 놓을 수 없음", parts)
    p, _ = diagram(476, 216, 120, "Method 1", [("p", "∅")], "new")
    parts += p
    parts += bar(SW, 274, "새 Method를 만들고 처리 블록을 넣었습니다")
    return svg(SW, SH, "블록 아이콘을 빈 곳에 놓으면 새 Method", parts)


# ---------- 페이지 ----------

def card(n, title, tag, body, figs):
    b = f'<span class="badge">{tag}</span>' if tag else ""
    pick = " pick" if tag == "추천" else ""
    fig_html = "".join(f'<figure><div class="scene">{s}</div><figcaption>{c}</figcaption></figure>' for s, c in figs)
    return f"""<div class="card{pick}">
  <header><span class="num">{n}</span><h3>{title}</h3>{b}</header>
  {body}
  {fig_html}
</div>"""


LEGEND = """<p class="legend"><span><i style="background:var(--pick-soft)"></i>놓으면 새 Method로 빼기</span>
<span><i style="background:var(--hl)"></i>본문의 맨 끝(지금도 드롭 위치, DE1)</span>
<span><i style="background:repeating-linear-gradient(45deg,var(--line) 0 2px,var(--box) 2px 5px)"></i>놓을 수 없음</span>
<span><i style="background:var(--paper)"></i>다이어그램(지금의 드롭 규칙 그대로)</span></p>"""

Q1 = "\n".join([
    card(1, "다이어그램 둘레 24px를 뺀 빈 곳", "추천",
         """<ul><li>다이어그램에서 24px(종이 여백 <code>space.paper</code>) 넘게 떨어진 빈 곳이면 어디든 뺀다. 창이 그림보다 넓으면 그 바깥도.</li>
<li>다이어그램 가장자리를 살짝 벗어난 곳은 지금처럼 놓을 수 없다. 블록을 옮기려다 손이 미끄러져 Method가 생기는 일이 없다(원칙 ⑤).</li>
<li>다이어그램 사이(44px)는 위 반이 본문의 맨 끝, 아래 반은 놓을 수 없음(T-2483 그대로).</li></ul>""",
         [(zones(1), "녹색 = 빼기. 빗금 = 놓을 수 없음. 파랑 = 본문의 맨 끝")]),
    card(2, "다이어그램 밖이면 어디든", "",
         """<ul><li>다이어그램 상자와 본문의 맨 끝 띠를 뺀 모든 곳. 규칙이 한 줄로 가장 짧다.</li>
<li>다이어그램 사이 틈의 아래 반, 헤더 바로 위, 다이어그램 옆 가장자리도 빼기가 된다.</li>
<li>가장자리에서 놓을 곳을 조금 지나치면 Method가 생긴다(미리보기와 실행 취소로 알아챈다).</li></ul>""",
         [(zones(2), "다이어그램 상자 밖은 모두 녹색")]),
    card(3, "Method 쪽 빈 곳만", "",
         """<ul><li>Event 무리와 Method 무리 사이의 가운데부터 오른쪽 빈 곳만. 새 Method가 생기는 쪽에 놓는다는 뜻이 그림과 맞는다.</li>
<li>Event만 있는 문서에서는 Method 쪽이 없어 그림 오른쪽 빈 곳 전체가 된다.</li>
<li>왼쪽 빈 곳에 놓으면 아무 일도 없어, 왜 안 되는지 알기 어렵다.</li></ul>""",
         [(zones(3), "왼쪽(Event 쪽) 빈 곳은 놓을 수 없음")]),
])

Q2 = "\n".join([
    card(1, "커서 곁 글 + 새 Method 모양의 점선 상자", "추천",
         """<ul><li>포인터에 붙어 다니는 점선 상자(헤더 "새 Method"와 끄는 블록의 윤곽)와 커서 곁 글 "새 Method로 빼기".</li>
<li>감싸기의 "If로 감싸기"처럼 글이 결과를 말하고(DI1 · 7.1), 상자가 "여기에 다이어그램이 하나 생긴다"를 보인다.</li>
<li>상자는 놓은 자리가 아니라 모양만 말한다. 생기는 자리는 Q3이 정한다.</li></ul>""",
         [(drag_scene("ghost"), "끄는 While(흐림)을 빈 곳에 가져간 순간")]),
    card(2, "커서 곁 글만", "",
         """<ul><li>커서 곁 글이 "새 Method로 빼기"로 바뀌기만 한다. 다른 그림은 없다.</li>
<li>overlay가 그대로라 구현이 가장 작다.</li>
<li>빈 곳은 넓어서, 글을 보지 않으면 놓을 수 있는 곳인지 알기 어렵다.</li></ul>""",
         [(drag_scene("label"), "글만 바뀜")]),
    card(3, "커서 곁 글 + Method 무리의 점선 테두리", "",
         """<ul><li>Method 무리 전체에 점선 테두리를 그려 "새 Method가 이 무리에 든다"를 보인다.</li>
<li>무리가 크면 테두리가 화면 밖까지 가 보이지 않는다.</li>
<li>Method가 아직 없는 문서에서는 그릴 테두리가 없다.</li></ul>""",
         [(drag_scene("column"), "Method 무리를 점선으로")]),
])

Q3 = "\n".join([
    card(1, "명령과 같게: 뺀 Method의 바로 뒤", "추천",
         """<ul><li>어디에 놓든 "새 Method로 빼기"(<code>m</code>)와 같은 자리: 블록이 있던 Method 바로 뒤, Event · 헤더 없는 다이어그램에서 뺐으면 Method의 맨 뒤(XM1 · NP1).</li>
<li>진입점이 달라도 결과는 같다(원칙 ③). 다이어그램은 자동 배치라 놓은 자리에 그대로 둘 수는 없다.</li>
<li>뷰포트가 새 Method로 스크롤한다(지금의 명령과 같음).</li></ul>""",
         [(place_canvas(AFTER_SRC, "heap_sort 바로 뒤", "새 Method: heap_sort 바로 뒤", (330, 160)),
           "오른쪽 아래에 놓아도 heap_sort 바로 뒤")]),
    card(2, "놓은 곳에 가까운 순서", "",
         """<ul><li>놓은 점에서 가장 가까운 Method의 앞 · 뒤에 넣는다. 미리보기 상자가 그 자리를 따라다녀야 한다.</li>
<li>자동 배치라 넣고 나면 뒤의 Method가 밀려 놓은 점과 다른 곳에 보일 수 있다.</li>
<li>Event 쪽에 놓으면 가장 가까운 Method를 정하기 어렵다.</li></ul>""",
         [(place_canvas(BY_POINTER_MID, "swap과 show 사이", "새 Method: swap 뒤(놓은 곳에 가까움)", (340, 76)),
           "swap 곁에 놓으면 swap 뒤")]),
    card(3, "Method의 맨 뒤", "",
         """<ul><li>어디에 놓든 Method 무리의 맨 뒤. 새 Method를 늘 끝에서 찾는다.</li>
<li><code>m</code>(바로 뒤)과 자리가 달라진다.</li></ul>""",
         [(place_canvas(AT_END, "맨 뒤", "새 Method: 맨 뒤", (330, 160)), "맨 뒤")]),
])

Q4 = "\n".join([
    card(1, "명령과 같게: 이름 필드를 바로 연다", "추천",
         """<ul><li>새 Method의 이름 필드가 기본 이름 <code>Method 1</code>을 모두 선택한 채 열린다. 바로 타이핑하면 이름이 된다.</li>
<li><code>Enter</code> · <code>Esc</code>로 닫으면 남은 호출 블록이 선택되고 뷰포트가 그리로 돌아간다(XM2).</li>
<li>빼기와 입력한 이름은 실행 취소 한 단계(UN3).</li></ul>""",
         [(after_scene("edit"), "놓은 직후"), (after_scene("typed"), "sift(a, i) 입력 · Enter")]),
    card(2, "새 Method의 헤더를 선택만", "",
         """<ul><li>이름 필드는 열지 않고 새 Method의 헤더가 선택된다. 이름은 <code>Enter</code>나 더블클릭으로 나중에.</li>
<li>마우스만 쓰는 흐름이 끊기지 않지만 <code>Method 1</code>이 그대로 남기 쉽다.</li></ul>""",
         [(after_scene("head"), "헤더가 선택됨")]),
    card(3, "남은 호출 블록을 선택만", "",
         """<ul><li>드롭의 공통 규칙 "놓은 것이 선택된다"를 호출 블록에 맞춘 것. 화면은 놓은 자리에 머문다.</li>
<li>이름은 나중에 고친다(Method 헤더에서).</li></ul>""",
         [(after_scene("call"), "호출 블록이 선택됨")]),
])

Q5 = "\n".join([
    card(1, "놓을 수 없음", "추천",
         """<ul><li>빈 곳은 "있는 블록을 빼는 곳"이라 툴바의 블록 아이콘은 지금처럼 놓을 수 없다(금지 커서).</li>
<li>빈 새 Method는 <code>M</code> · 다이어그램 메뉴로 만든다.</li></ul>""",
         [(icon_scene("refuse"), "처리 아이콘을 빈 곳에")]),
    card(2, "그 블록이 든 새 Method를 만든다", "",
         """<ul><li>빈 곳 = "새 Method"로 넓혀, 아이콘을 놓으면 그 블록 하나가 든 새 Method가 생긴다.</li>
<li>키 · 메뉴에 같은 명령이 없다(새 Method는 빈 블록으로 시작). 원칙 ③의 "키로 되는 것"을 넘는다.</li></ul>""",
         [(icon_scene("make"), "Method 맨 뒤에 새 Method")]),
])

CONFIRM = """<div class="tw"><table>
<tr><th>#</th><th>확인만 하실 것(Claude가 정해 둠, 다르면 말씀해 주세요)</th></tr>
<tr><td>C1</td><td>끄는 것마다 "새 Method로 빼기" 명령과 같은 결과: 선택한 여러 블록은 모두, 접기 영역(이름 띠를 끎)은 그 블록들을 빼고 영역 이름이 새 Method 이름이 됨(쓸 수 있는 이름일 때, 영역은 사라짐), 접힌 줄은 그 분기 · 본문의 블록 전체, 본문을 통째로 빼면 호출 블록 하나만 남음.</td></tr>
<tr><td>C2</td><td>Event와 헤더 없는 다이어그램에서 끌어도 뺀다. 헤더 없는 다이어그램이어도 <code>m</code>의 고르는 목록(XM3)은 띄우지 않는다(드롭은 뜻이 하나).</td></tr>
<tr><td>C3</td><td>범위에 걸친 접기 영역은 명령처럼 지우고 알린다. 실행 취소 한 번에 모두 제자리로.</td></tr>
<tr><td>C4</td><td>드래그 중 <code>Esc</code> · 캔버스 밖에서 놓기는 지금처럼 아무 일도 없음. 빈 곳에 가까운 캔버스 가장자리의 자동 스크롤도 그대로.</td></tr>
<tr><td>C5</td><td>읽기 전용 문서, 펴 보인 블록, 헤더는 지금처럼 끌 수 없다(헤더 끌기는 이번 일 밖).</td></tr>
</table></div>"""

HTML = f"""<meta charset="utf-8">
<title>M105 빈 곳에 끌어 놓아 새 Method로 빼기</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+KR:wght@400;500;600&display=swap">
<style>{STYLE}</style>

<main>
  <div>
    <h1>M105 · 빈 곳에 끌어 놓아 새 Method로 빼기</h1>
    <p class="lede">M103의 Q5에서 <b>2번</b>을 고르셨습니다(2026-12-05): 블록을 다이어그램 밖 빈 곳에 끌어 놓으면 그 블록이 새 Method가 되고, 원래 자리에는 그 Method의 호출 블록이 남습니다. 지금의 "새 Method로 빼기"(<code>m</code>, M54 · M77)를 드래그로도 하는 것입니다(M101의 기준 "키나 우클릭으로 되면 드롭으로도"). 세부 다섯 가지를 <b>하나씩</b> 여쭙습니다(Q1 → Q5). ★ 추천은 각 물음의 첫째입니다.</p>
    <p class="lede"><b>정함(메인테이너, 2026-12-05): Q1 1번 · Q2 1번 · Q3 1번 · Q4 1번 · Q5 2번</b>(추천은 1번). 블록 아이콘을 빈 곳에 놓으면 그 블록 하나가 든 새 Method가 Method의 맨 뒤에 생기고, 이름 필드가 열립니다. 확인만 C1 ~ C5는 그대로.</p>
  </div>

  <section>
    <p class="part">지금</p>
    <h2>지금은 빈 곳에 놓을 수 없습니다</h2>
    <p class="q">다이어그램은 자동 배치라(Event 무리 왼쪽, Method 무리 오른쪽, 02-layout 1.7) 자리를 손으로 정하지 않습니다. 빈 곳은 드롭 구역 표의 "다이어그램 밖 — 드롭할 수 없다"이고 커서가 금지 모양입니다. 그림의 다이어그램 크기와 간격(종이 여백 24px, 사이 44px, 무리 사이 88px)은 지금 앱의 값입니다.</p>
    <figure><div class="scene">{drag_scene("now")}</div><figcaption>heap_sort의 While(i &gt; 0)을 끌어 오른쪽 아래 빈 곳에 가져간 순간: 금지 커서.</figcaption></figure>
  </section>

  <section>
    <p class="part">Q1</p>
    <h2>"빈 곳"은 어디까지인가요?</h2>
    <p class="q">다이어그램 안과 본문의 맨 끝 띠는 지금의 드롭 규칙 그대로이고, 그 밖의 어디를 빼기로 할지입니다.</p>
    {LEGEND}
    <div class="cards wide">
{Q1}
    </div>
    <p class="q">추천은 <b>1</b>입니다. 빈 곳은 넓어 놓기 쉽고, 다이어그램 둘레 24px만 남겨 블록을 옮기려다 가장자리를 지나친 실수가 Method가 되지 않습니다. 24px는 이미 쓰는 값(종이 여백, 본문의 맨 끝 띠)이라 새 치수가 없습니다.</p>
  </section>

  <section>
    <p class="part">Q2</p>
    <h2>빈 곳에 가져갔을 때 무엇을 보일까요?</h2>
    <p class="q">지금 드롭 미리보기는 사이면 가로줄, 블록 위면 테두리 + 커서 곁 글("If로 감싸기")입니다. 끄는 블록은 제자리에서 흐려집니다.</p>
    <div class="cards wide">
{Q2}
    </div>
    <p class="q">추천은 <b>1</b>입니다. 빈 곳에는 가리킬 블록이 없어 줄 · 테두리를 그릴 데가 없으니, 생길 것(다이어그램 하나)을 포인터 곁에 그립니다. Figma · 파일 탐색기의 "끄는 것의 반투명 사본"과 같은 관례입니다.</p>
  </section>

  <section>
    <p class="part">Q3</p>
    <h2>새 Method는 문서의 어디에 들어가나요?</h2>
    <p class="q">자동 배치라 Method 무리 안의 <b>순서</b>만 정할 수 있습니다. 그림: 왼쪽 Event, 오른쪽 Method(한 줄에 셋), 녹색 = 새 Method, 파란 점 = 놓은 곳.</p>
    <div class="cards">
{Q3}
    </div>
    <p class="q">추천은 <b>1</b>입니다. <code>m</code>과 같은 자리라 규칙이 늘지 않고(XM1), 놓은 점을 순서로 바꾸는 2는 자동 배치에서 밀려 보여 기대와 어긋납니다.</p>
  </section>

  <section>
    <p class="part">Q4</p>
    <h2>놓은 뒤 이름과 선택은?</h2>
    <p class="q">지금의 <code>m</code>은 이름 필드를 바로 열고(기본 이름 전체 선택), 닫으면 남은 호출 블록을 선택합니다(XM2).</p>
    <div class="cards">
{Q4}
    </div>
    <p class="q">추천은 <b>1</b>입니다. 빼는 까닭이 대개 이름을 붙이는 것이라 바로 타이핑으로 이어지고, <code>m</code>과 같습니다. 마우스로 놓은 뒤 키보드로 이름을 치는 흐름은 블록 아이콘을 놓고 텍스트를 치는 지금의 흐름과 같습니다.</p>
  </section>

  <section>
    <p class="part">Q5</p>
    <h2>툴바의 블록 아이콘을 빈 곳에 놓으면?</h2>
    <div class="cards wide">
{Q5}
    </div>
    <p class="q">추천은 <b>1</b>입니다. 빈 곳의 뜻이 "빼기" 하나로 남고, 키 · 메뉴에 없는 결과를 드롭에만 만들지 않습니다.</p>
  </section>

  <section>
    <p class="part">확인만</p>
    <h2>나머지는 "새 Method로 빼기"와 같게 둡니다</h2>
    {CONFIRM}
  </section>
</main>
"""

(HERE / "2026-12-05-drag-extract-study.html").write_text(HTML, encoding="utf-8", newline="\n")
print("ok")
