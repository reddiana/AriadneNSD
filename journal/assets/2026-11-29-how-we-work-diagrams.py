"""atelier/how-we-work.md의 그림 셋(관계 · 매듭 · 마무리)을 SVG로 만든다.

    python journal/assets/2026-11-29-how-we-work-diagrams.py

결과: atelier/06-chronicles/99-assets/how-we-work-roles.svg · how-we-work-knot.svg · how-we-work-wrap-up.svg
글자가 상자를 넘치는지는 2026-11-29-how-we-work-diagrams-check.mjs가 브라우저에서 잰다.
규칙이 바뀌면 이 스크립트를 고쳐 다시 돌린다(그림을 손으로 고치지 않음).
"""

from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "atelier" / "06-chronicles" / "99-assets"

FONT = '"IBM Plex Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif'

# 종류마다 채움 · 테두리 · 제목 글자색
KIND = {
    "person": ("#fdf0e3", "#c8813a", "#6b3d0f"),
    "hub": ("#e6eefa", "#4a6fb0", "#1d3566"),
    "clone": ("#f1ebf9", "#8164b0", "#3b2566"),
    "agent": ("#e7f4eb", "#4f9467", "#1d4d2c"),
    "ext": ("#f1f1f1", "#8a8a8a", "#333333"),
    "only": ("#fff6d4", "#c39a12", "#5c4500"),  # 마무리에만 있는 것
    "skip": ("#ffffff", "#b5b5b5", "#8a8a8a"),  # 하지 않는 것
    "cond": ("#ffffff", "#6f7785", "#2a303a"),  # 조건 · 물음
}
LANE = {
    "clone": ("#faf7fd", "#8164b0"),
    "person": ("#fefaf5", "#c8813a"),
    "hub": ("#f6f9fe", "#4a6fb0"),
}
INK = "#2a303a"
MUTED = "#5a6372"
LINE = "#5d6675"

PAD_Y = 11
TITLE_H = 20
SUB_H = 17
BADGE_R = 15


def text_width(s, size):
    """글자 폭 어림(맑은 고딕 기준). 넘침은 검사 스크립트가 실제로 잰다."""
    w = 0.0
    for ch in s:
        o = ord(ch)
        if 0xAC00 <= o <= 0xD7A3 or 0x4E00 <= o <= 0x9FFF:
            w += 0.92
        elif ch in " ":
            w += 0.28
        elif ch in "·.,:;()/'\"“”|":
            w += 0.34
        elif ch in "→←↑↓…–—":
            w += 0.9
        elif ch.isupper():
            w += 0.64
        elif ch.isdigit():
            w += 0.56
        else:
            w += 0.53
    return w * size


class Svg:
    def __init__(self, w, h, title, subtitle):
        self.w, self.h = w, h
        self.back = []  # 레인 · 무리
        self.lines = []  # 화살표
        self.nodes = []  # 상자
        self.front = []  # 딱지 · 레이블
        self.front.append(
            f'<text x="28" y="42" class="h1">{escape(title)}</text>'
            f'<text x="28" y="66" class="h2">{escape(subtitle)}</text>'
        )

    # ---- 상자 ----
    def node(self, x, y, w, title, subs=(), kind="hub", badge=None, shape="rect", dashed=False):
        fill, stroke, ink = KIND[kind]
        h = PAD_Y * 2 + TITLE_H + SUB_H * len(subs)
        tx = x + 14
        if badge is not None:
            tx = x + 14 + self._badge_w(badge) + 10
        attrs = f'fill="{fill}" stroke="{stroke}" stroke-width="1.5"'
        if dashed or kind == "skip":
            attrs += ' stroke-dasharray="6 4"'
        g = [f'<g class="box" data-name="{escape(title)}">']
        if shape == "hex":
            k = 12
            pts = f"{x+k},{y} {x+w-k},{y} {x+w},{y+h/2} {x+w-k},{y+h} {x+k},{y+h} {x},{y+h/2}"
            g.append(f'<polygon class="frame" points="{pts}" {attrs}/>')
            tx += 4
        else:
            g.append(f'<rect class="frame" x="{x}" y="{y}" width="{w}" height="{h}" rx="7" {attrs}/>')
        cy = y + PAD_Y + 15
        g.append(f'<text x="{tx}" y="{cy}" class="nt" fill="{ink}">{escape(title)}</text>')
        for i, s in enumerate(subs):
            g.append(
                f'<text x="{tx}" y="{y + PAD_Y + TITLE_H + SUB_H * i + 13}" class="ns"'
                f'{" fill=\"#8a8a8a\"" if kind == "skip" else ""}>{escape(s)}</text>'
            )
        if badge is not None:
            self._badge(g, x + 14, y + h / 2, badge, dim=(kind == "skip"))
        g.append("</g>")
        self.nodes.append("".join(g))
        return Box(x, y, w, h)

    def _badge_w(self, label):
        label = str(label)
        if len(label) <= 2:
            return BADGE_R * 2
        return max(BADGE_R * 2, text_width(label, 14) + 16)

    def _badge(self, out, left, cy, label, dim=False):
        label = str(label)
        bw = self._badge_w(label)
        color = "#9aa0aa" if dim else "#1f2a44"
        if bw == BADGE_R * 2:
            out.append(f'<circle cx="{left + BADGE_R}" cy="{cy}" r="{BADGE_R}" fill="{color}"/>')
        else:
            out.append(
                f'<rect x="{left}" y="{cy - BADGE_R}" width="{bw}" height="{BADGE_R * 2}" rx="{BADGE_R}" fill="{color}"/>'
            )
        out.append(f'<text x="{left + bw / 2}" y="{cy + 5}" class="bd">{escape(label)}</text>')

    def badge_at(self, cx, cy, label):
        g = []
        bw = self._badge_w(label)
        self._badge(g, cx - bw / 2, cy, label)
        self.front.append("".join(g))

    # ---- 선 ----
    def arrow(self, pts, both=False, dashed=False, color=LINE, width=1.6, head=True):
        d = "M" + " L".join(f"{x},{y}" for x, y in pts)
        a = f'fill="none" stroke="{color}" stroke-width="{width}"'
        if dashed:
            a += ' stroke-dasharray="5 4"'
        if head:
            a += ' marker-end="url(#ah)"'
        if both:
            a += ' marker-start="url(#ahs)"'
        self.lines.append(f'<path d="{d}" {a}/>')

    def dlabel(self, x, y, direction, s):
        """↑ · ↓ 글리프는 글꼴에 따라 색 이모지로 나와, 작은 화살표를 선으로 그린다."""
        top, bot = (y - 11, y + 1) if direction == "down" else (y + 1, y - 11)
        head = -4 if direction == "down" else 4
        self.front.append(
            f'<path d="M{x + 4},{top} L{x + 4},{bot} M{x},{bot + head} L{x + 4},{bot} L{x + 8},{bot + head}"'
            f' fill="none" stroke="{INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
        )
        self.label(x + 14, y, s)

    def label(self, x, y, s, anchor="start", cls="lb"):
        self.front.append(
            f'<text x="{x}" y="{y}" class="{cls} halo" text-anchor="{anchor}">{escape(s)}</text>'
        )

    # ---- 레인 · 무리 ----
    def lane(self, x, y, w, h, name, kind):
        fill, stroke = LANE[kind]
        self.back.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{fill}" stroke="{stroke}" stroke-opacity=".45"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="36" rx="10" fill="{stroke}"/>'
            f'<rect x="{x}" y="{y + 26}" width="{w}" height="10" fill="{stroke}"/>'
            f'<text x="{x + w / 2}" y="{y + 24}" class="lane">{escape(name)}</text>'
        )

    def group(self, x, y, w, h, name, kind):
        fill, stroke = LANE[kind]
        self.back.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill}" stroke="{stroke}" stroke-dasharray="7 5" stroke-width="1.4"/>'
            f'<text x="{x + 16}" y="{y + 26}" class="gt" fill="{stroke}">{escape(name)}</text>'
        )

    def band(self, x, y, w, h, name):
        self.back.append(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#f7f7f8" stroke="#9aa0aa" stroke-opacity=".6"/>'
        )
        g = []
        self._badge(g, x + 16, y + 26, "10")
        g.append(f'<text x="{x + 16 + BADGE_R * 2 + 10}" y="{y + 31}" class="gt" fill="{INK}">{escape(name)}</text>')
        self.front.append("".join(g))

    def write(self, path):
        css = f"""
  text {{ font-family: {FONT}; }}
  .h1 {{ font-size: 22px; font-weight: 700; fill: {INK}; }}
  .h2 {{ font-size: 13.5px; fill: {MUTED}; }}
  .nt {{ font-size: 14.5px; font-weight: 700; }}
  .ns {{ font-size: 12.5px; fill: #3a4250; }}
  .bd {{ font-size: 14px; font-weight: 700; fill: #ffffff; text-anchor: middle; }}
  .lb {{ font-size: 12.5px; fill: {INK}; }}
  .yn {{ font-size: 12.5px; font-weight: 700; fill: {INK}; }}
  .lane {{ font-size: 15px; font-weight: 700; fill: #ffffff; text-anchor: middle; }}
  .gt {{ font-size: 14px; font-weight: 700; }}
  .halo {{ paint-order: stroke; stroke: #ffffff; stroke-width: 4px; stroke-linejoin: round; }}
"""
        defs = (
            '<defs>'
            f'<marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="{LINE}"/></marker>'
            f'<marker id="ahs" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="{LINE}"/></marker>'
            '</defs>'
        )
        body = "\n".join(
            [f'<rect width="{self.w}" height="{self.h}" fill="#ffffff"/>']
            + self.back
            + self.lines
            + self.nodes
            + self.front
        )
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}">\n'
            f"<style>{css}</style>\n{defs}\n{body}\n</svg>\n"
        )
        path.write_text(svg, encoding="utf-8", newline="\n")


class Box:
    def __init__(self, x, y, w, h):
        self.x, self.y, self.w, self.h = x, y, w, h

    @property
    def cx(self):
        return self.x + self.w / 2

    @property
    def cy(self):
        return self.y + self.h / 2

    @property
    def r(self):
        return self.x + self.w

    @property
    def b(self):
        return self.y + self.h


GAP = 24


def stack(svg, x, y, w, items):
    """한 레인의 상자를 위에서 아래로 쌓고, 이웃한 상자를 화살표로 잇는다."""
    boxes = []
    for it in items:
        it = dict(it)
        y = max(y, it.pop("min_y", 0))
        gap = it.pop("gap", GAP)
        link = it.pop("link", True)
        b = svg.node(x, y, w, **it)
        if boxes and link:
            svg.arrow([(boxes[-1].cx, boxes[-1].b), (b.cx, b.y)])
        boxes.append(b)
        y = b.b + gap
    return boxes


# ---------------------------------------------------------------- 그림 1: 관계
def roles():
    s = Svg(
        1120,
        720,
        "상황실 · 회의실 · 에이전트의 관계",
        "세션은 상황실 하나가 열고, 보고는 상황실로 모이며, 주제의 결정은 회의실이 메인테이너께 직접 묻는다",
    )
    m = s.node(430, 92, 240, "메인테이너", ["결정 · 확인 · 작별 인사"], kind="person")
    agy = s.node(850, 92, 220, "agy (Gemini)", ["메인테이너가 띄움"], kind="ext")
    h = s.node(400, 250, 300, "상황실 (Sonnet)", ["회의실 관리 · 보고 받기 · merge · push", "project-memory · outbox · 세션 목록"], kind="hub")
    ha = s.node(90, 260, 210, "에이전트 (Sonnet)", ["상황실의 작은 일"], kind="agent")
    s.group(170, 414, 755, 284, "회의실 — 주제마다 하나, 코드를 쓰면 worktree, 모델은 일의 깊이로", "clone")
    sa = s.node(210, 456, 300, "회의실 · 주제 A", ["시안 · 구현 · 그 주제의 문서", "커밋은 자기 브랜치에만"], kind="clone")
    sb = s.node(600, 456, 300, "회의실 · 주제 B", ["시안 · 구현 · 그 주제의 문서", "커밋은 자기 브랜치에만"], kind="clone")
    ga = s.node(240, 610, 240, "에이전트 (Sonnet)", ["구현 · 검사 · 실패 분석 · 커밋"], kind="agent")
    gb = s.node(630, 610, 240, "에이전트 (Sonnet)", ["구현 · 검사 · 실패 분석 · 커밋"], kind="agent")
    main = s.node(950, 456, 150, "main", ["상황실이 merge"], kind="ext")
    gh = s.node(950, 610, 150, "GitHub", ["회의실이 모두 끝난 뒤"], kind="ext")

    # ① 메인테이너 ↔ 상황실
    s.arrow([(550, m.b), (550, h.y)], both=True)
    s.badge_at(550, (m.b + h.y) / 2, "1")
    s.dlabel(574, (m.b + h.y) / 2 - 4, "down", "요청 · 새 주제")
    s.dlabel(574, (m.b + h.y) / 2 + 14, "up", "회의실 링크 · 진행 상황")
    # ⑦ 메인테이너 → agy
    s.arrow([(m.r, m.cy), (agy.x, agy.cy)])
    s.badge_at((m.r + agy.x) / 2, m.cy, "7")
    s.label((m.r + agy.x) / 2, m.cy - 22, "띄워서 /handoff", anchor="middle")
    # ⑥ 상황실 ↔ agy (요청 · 답 파일)
    s.arrow([(h.r, h.cy - 10), (agy.cx, h.cy - 10), (agy.cx, agy.b)], both=True)
    by = (agy.b + h.cy - 10) / 2
    s.badge_at(agy.cx, by, "6")
    s.dlabel(agy.cx + 24, by - 4, "up", "handoff 요청 파일")
    s.dlabel(agy.cx + 24, by + 14, "down", "답 파일")
    # ⑤ 상황실 ↔ 상황실의 에이전트
    s.arrow([(h.x, ha.cy), (ha.r, ha.cy)], both=True)
    s.badge_at((h.x + ha.r) / 2, ha.cy, "5")
    s.label((h.x + ha.r) / 2, ha.cy - 22, "작은 일 · 보고", anchor="middle")
    # ② 상황실 ↔ 회의실
    s.arrow([(550, h.b), (550, 414)], both=True)
    s.badge_at(550, (h.b + 414) / 2, "2")
    s.dlabel(574, (h.b + 414) / 2 - 4, "down", "세션을 엶 · 허락")
    s.dlabel(574, (h.b + 414) / 2 + 14, "up", "보고 · 긴 작업 요청")
    # ③ 메인테이너 ↔ 회의실 (직접)
    s.arrow([(m.x, m.cy), (60, m.cy), (60, 560), (170, 560)], both=True)
    s.badge_at(60, 210, "3")
    s.dlabel(84, 206, "down", "답 · 작별 인사")
    s.dlabel(84, 224, "up", "결정 요청 · 시안")
    # ④ 회의실 ↔ 에이전트
    for c, g, first in ((sa, ga, True), (sb, gb, False)):
        s.arrow([(c.cx, c.b), (c.cx, g.y)], both=True)
        if first:
            s.badge_at(c.cx, (c.b + g.y) / 2, "4")
            s.dlabel(c.cx + 24, (c.b + g.y) / 2 - 4, "down", "맡김")
            s.dlabel(c.cx + 24, (c.b + g.y) / 2 + 14, "up", "요약 보고")
    # ⑧ merge, ⑨ push
    s.arrow([(925, main.cy), (main.x, main.cy)], color="#9aa0aa")
    s.arrow([(h.r, h.cy + 18), (main.cx, h.cy + 18), (main.cx, main.y)])
    my = (h.cy + 18 + main.y) / 2
    s.badge_at(main.cx, my, "8")
    s.label(main.cx - 24, my - 4, "merge", anchor="end")
    s.label(main.cx - 24, my + 14, "충돌 없을 때만", anchor="end")
    s.arrow([(main.cx, main.b), (main.cx, gh.y)])
    s.badge_at(main.cx, (main.b + gh.y) / 2, "9")
    s.label(main.cx - 24, (main.b + gh.y) / 2 + 5, "push", anchor="end")
    s.write(OUT / "how-we-work-roles.svg")


# ---------------------------------------------------------------- 그림 2 · 3 공통
W = 1140
SX, SW = 50, 360  # 회의실 레인의 상자
MX, MW = 475, 190  # 메인테이너 레인의 상자
HX, HW = 730, 360  # 상황실 레인의 상자
LANE_TOP = 92


def lanes(s, bottom):
    h = bottom + 28 - LANE_TOP
    keep = s.back
    s.back = []
    s.lane(20, LANE_TOP, 420, h, "회의실", "clone")
    s.lane(460, LANE_TOP, 220, h, "메인테이너", "person")
    s.lane(700, LANE_TOP, 420, h, "상황실", "hub")
    s.back += keep
    return LANE_TOP + h


def yn(s, x, y, t, anchor="start"):
    s.front.append(f'<text x="{x}" y="{y}" class="yn halo" text-anchor="{anchor}">{escape(t)}</text>')


def after_band(s, y, clone_box, with_alive_question):
    """10. 정리를 마친 뒤: 회의실과 상황실이 어떻게 되는지."""
    s.band(20, y, 1100, 200, "정리를 마친 뒤")
    top = y + 56
    c = s.node(SX, top, SW, *clone_box, kind="clone")
    x = 480
    if with_alive_question:
        q1 = s.node(x, top, 190, "회의실이 살아 있나?", kind="cond", shape="hex")
        keep = s.node(x, top + 84, 190, "이어 감", ["길면 /compact 추천"], kind="hub")
        s.arrow([(q1.cx, q1.b), (q1.cx, keep.y)])
        yn(s, q1.cx + 8, q1.b + 18, "예")
        x2 = 720
        q2 = s.node(x2, top, 190, "다음 할 일이 분명한가?", kind="cond", shape="hex")
        s.arrow([(q1.r, q1.cy), (q2.x, q2.cy)])
        yn(s, (q1.r + q2.x) / 2, q1.cy - 8, "아니요", anchor="middle")
    else:
        x2 = 480
        q2 = s.node(x2, top, 250, "다음 할 일이 분명한가?", kind="cond", shape="hex")
        note = "회의실이 모두 끝나 보관된 뒤"
        s.label(q2.x, q2.y - 10, note, cls="lb")
    new = s.node(q2.x, top + 84, q2.w if not with_alive_question else 190, "새 세션을 새 상황실로", ["떼어 내고 지금 상황실은 보관"] if not with_alive_question else ["지금 상황실은 보관"], kind="hub")
    s.arrow([(q2.cx, q2.b), (q2.cx, new.y)])
    yn(s, q2.cx + 8, q2.b + 18, "예")
    cx = 960 if with_alive_question else 800
    clr = s.node(cx, top, 140 if with_alive_question else 290, "/clear", ["첫 메시지를 기다림"], kind="hub")
    s.arrow([(q2.r, q2.cy), (clr.x, q2.cy)])
    yn(s, (q2.r + clr.x) / 2, q2.cy - 8, "아니요", anchor="middle")
    return c


# ---------------------------------------------------------------- 그림 2: 매듭
def knot():
    s = Svg(W, 1110, "매듭: 세션을 이어 가며 하는 정리", "번호는 CLAUDE.md \"세션 끝날 때 할 일\"의 단계. 커밋까지만 하고 push는 하지 않는다")
    t = LANE_TOP + 56
    mm = s.node(MX, t, MW, "“매듭”", ["회의실이나 상황실에게"], kind="person")
    sb = stack(s, SX, t, SW, [
        dict(title="도는 에이전트가 모두 끝나면", subs=["그 커밋이 정리에 들어가야 하므로"], kind="cond", shape="hex"),
        dict(title="자기 주제의 세션 기록", subs=["atelier/06-chronicles/01-sessions/…md"], kind="clone", badge="1"),
        dict(title="backlog · prototype 갱신", subs=["끝난 항목은 기록에 옮기고 지움"], kind="clone", badge="2"),
        dict(title="배운 것", subs=["learning-claude-code · til/"], kind="clone", badge="5·6"),
        dict(title="정리", subs=["docs/ · ADR · DR · UX 결정에 반영"], kind="clone", badge="7"),
        dict(title="전체 검사 · push", subs=["매듭에서는 하지 않음"], kind="skip", badge="8"),
        dict(title="커밋 (자기 브랜치)", subs=["push하지 않음"], kind="clone", badge="9"),
        dict(title="상황실에 보고 (SendMessage)", subs=["기록 파일 · project-memory에 반영할 것"], kind="clone"),
    ])
    hb = stack(s, HX, t, HW, [
        dict(title="도는 에이전트가 모두 끝나면", subs=["회의실과 같은 조건"], kind="cond", shape="hex"),
        dict(title="inbox 확인", subs=["처리를 마친 항목은 원문을 옮기고 지움"], kind="hub", badge="0"),
        dict(title="상황실의 세션 기록 · 목록", subs=["sessions/README · usage 집계"], kind="hub", badge="1"),
        dict(title="project-memory · backlog 갱신", subs=["회의실이 보낸 것도 반영"], kind="hub", badge="2"),
        dict(title="outbox 갱신", subs=["답을 기다리는 것만"], kind="hub", badge="3"),
        dict(title="timeline에 전환점", subs=["journal/timeline.md"], kind="hub", badge="4"),
        dict(title="전체 검사 · push", subs=["매듭에서는 하지 않음"], kind="skip", badge="8"),
        dict(title="커밋", subs=["push하지 않음"], kind="hub", badge="9"),
    ])
    s.arrow([(mm.x, mm.cy), (sb[0].r, mm.cy)])
    s.arrow([(mm.r, mm.cy), (hb[0].x, mm.cy)])
    # 회의실의 보고 → 상황실의 project-memory
    rep, st = sb[-1], hb[3]
    s.arrow([(rep.r, rep.cy), (715, rep.cy), (715, st.cy), (st.x, st.cy)], dashed=True)
    s.label(570, rep.cy - 8, "기록 파일 · 반영할 것", anchor="middle")
    end = lanes(s, max(sb[-1].b, hb[-1].b))
    s.h = end + 26 + 200 + 24
    after_band(s, end + 26, ("같은 세션에서 이어 감", ["회의실은 10번을 하지 않음"]), True)
    s.write(OUT / "how-we-work-knot.svg")


# ---------------------------------------------------------------- 그림 3: 마무리
def wrap_up():
    s = Svg(W, 1250, "마무리: 세션을 닫는 정리", "매듭에 전체 검사 · merge · push가 더해진다. 노란 상자가 마무리에만 있는 일")
    t = LANE_TOP + 56
    bye = s.node(MX, t, MW, "작별 인사", ["= 그 브랜치의 merge 승인"], kind="person")
    sb = stack(s, SX, t, SW, [
        dict(title="작별 인사 또는 소임을 다 함", subs=["도는 에이전트가 모두 끝난 뒤"], kind="cond", shape="hex"),
        dict(title="매듭과 같음", subs=["세션 기록 · backlog · 배운 것 · 정리"], kind="clone", badge="1–7"),
        dict(title="main을 자기 브랜치에 받음", subs=["충돌을 풀고 테스트 목록 다시 생성"], kind="only"),
        dict(title="긴 작업 요청", subs=["커밋 · 돌릴 것을 상황실에"], kind="only"),
        dict(title="전체 검사 (자기 worktree)", subs=["test-list:strict · pnpm check · e2e", "실행과 실패 분석은 Sonnet 에이전트"], kind="only", badge="8"),
        dict(title="커밋 (자기 브랜치)", subs=["push는 상황실이"], kind="clone", badge="9"),
        dict(title="상황실에 보고", subs=["기록 파일 · project-memory · “merge 하세요”"], kind="only"),
    ])
    req, chk, rep = sb[3], sb[4], sb[6]
    q = s.node(HX, req.y, HW, "긴 작업 대기열", ["겹치지 않게 순서를 정해 허락"], kind="only")
    s.arrow([(req.r, req.cy - 8), (q.x, req.cy - 8)])
    s.label(570, req.cy - 16, "요청", anchor="middle")
    s.arrow([(q.x, q.b - 10), (690, q.b - 10), (690, chk.y + 16), (chk.r, chk.y + 16)], dashed=True)
    s.label(570, chk.y + 8, "“지금 하세요”", anchor="middle")
    # E2E 전 PC 측정 → 불충분하면 워커 수
    wk = s.node(MX, chk.y + 46, MW, "워커 수 고르기", ["PC가 불충분할 때만"], kind="person")
    s.arrow([(chk.r, wk.cy), (wk.x, wk.cy)], both=True)
    hb = stack(s, HX, rep.y, HW, [
        dict(title="main에 merge", subs=["충돌이 나면 abort, 회의실에 돌려보냄", "보관함(vault) 등록 빼기"], kind="only"),
        dict(title="매듭과 같음", subs=["inbox · 기록 · project-memory · outbox · timeline"], kind="hub", badge="0–4"),
        dict(title="회의실이 모두 끝나 merge됐나?", subs=["아니요면 남은 회의실을 기다림"], kind="cond", shape="hex"),
        dict(title="커밋 · push", subs=["배포되는 코드가 바뀌면 판의 z를 올림"], kind="only", badge="9"),
        dict(title="push 뒤", subs=["Actions 페이지를 Chrome으로 엶", "project-memory “사이트에 있음” · 로컬 서버 끄기"], kind="only"),
    ])
    s.arrow([(rep.r, rep.cy), (hb[0].x, rep.cy)], dashed=True)
    s.label(570, rep.cy - 8, "merge 하세요", anchor="middle")
    yn(s, hb[2].cx + 8, hb[2].b + 18, "예")
    s.arrow([(bye.x, bye.cy), (sb[0].r, bye.cy)])
    mt = s.node(MX, hb[1].y, MW, "“마무리”", ["상황실에게"], kind="person")
    s.arrow([(mt.r, mt.cy), (hb[1].x, mt.cy)])
    end = lanes(s, max(sb[-1].b, hb[-1].b, mt.b))
    s.h = end + 26 + 200 + 24
    after_band(s, end + 26, ("스스로 보관", ["archive_session(\"self\")"]), False)
    s.write(OUT / "how-we-work-wrap-up.svg")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    roles()
    knot()
    wrap_up()
    print("ok:", ", ".join(p.name for p in sorted(OUT.glob("how-we-work-*.svg"))))
