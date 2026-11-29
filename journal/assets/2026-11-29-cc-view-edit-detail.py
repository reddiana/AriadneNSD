"""Edit the detailed C&C view (cc-view-web.drawio): make room, add components and connectors.

Usage: python edit_detail.py <in.drawio> <out.drawio>
"""
import sys
import copy
import xml.etree.ElementTree as ET

SHIFT_FROM, SHIFT = 480, 110

src, out = sys.argv[1], sys.argv[2]
tree = ET.parse(src)
root = tree.getroot().find('.//root')
cells = {c.get('id'): c for c in root.iter('mxCell')}


def geo(cell):
    return cell.find('mxGeometry')


# 1. Shift everything at or below SHIFT_FROM down, and grow the modules that span it.
for c in root.iter('mxCell'):
    g = geo(c)
    if g is None:
        continue
    if c.get('edge'):
        for p in g.iter('mxPoint'):
            if float(p.get('y')) >= SHIFT_FROM:
                p.set('y', str(int(float(p.get('y'))) + SHIFT))
    elif g.get('y') is not None:
        if float(g.get('y')) >= SHIFT_FROM:
            g.set('y', str(int(float(g.get('y'))) + SHIFT))
for mid in ('tab', 'm-editor', 'm-core', 'm-fonts'):
    g = geo(cells[mid])
    g.set('height', str(int(float(g.get('height'))) + SHIFT))
# The core and fonts modules grow 30px more, so the export box sits clear of the save lines.
for mid in ('m-editor', 'm-core', 'm-fonts'):
    g = geo(cells[mid])
    g.set('height', str(int(float(g.get('height'))) + 30))

# Renderer and layout swap places (and the advance table follows the layout), so the save
# component's line to the renderer (C-29) does not cross the layout's line to fonts (C-08).
geo(cells['lay']).set('y', '90')
geo(cells['adv']).set('y', '90')
# The fonts module starts where core does, so the moved advance table stays inside it.
fonts = geo(cells['m-fonts'])
fonts.set('height', str(int(float(fonts.get('height'))) + int(float(fonts.get('y'))) - 60))
fonts.set('y', '60')
geo(cells['ren']).set('y', '200')

# Legend wording: pure functions now also live in editor (the container tree).
lg = cells['lg-t-pure']
lg.set('value', '순수 함수 (DOM 없음):\n같은 입력이면 같은 출력')

PURE = cells['lay'].get('style')
CALL = cells['e-C-13'].get('style')
PORT_OUT = cells['p-C-13-o'].get('style')
PORT_IN = cells['p-C-13-i'].get('style')
legend_index = list(root).index(cells['lg-box'])


def insert(el):
    global legend_index
    root.insert(legend_index, el)
    legend_index += 1


def box(cid, label, x, y, w=140, h=60, style=PURE):
    el = ET.Element('mxCell', {'id': cid, 'parent': '1', 'style': style, 'value': label, 'vertex': '1'})
    ET.SubElement(el, 'mxGeometry', {'x': str(x), 'y': str(y), 'width': str(w), 'height': str(h), 'as': 'geometry'})
    insert(el)


def port(cid, x, y, style):
    el = ET.Element('mxCell', {'id': cid, 'parent': '1', 'style': style, 'value': '', 'vertex': '1'})
    ET.SubElement(el, 'mxGeometry', {'x': str(x - 5), 'y': str(y - 5), 'width': '10', 'height': '10', 'as': 'geometry'})
    insert(el)


def edge(name, points, style=CALL, label_at=None):
    """points: [source, bends..., target]"""
    cid = f'e-{name}'
    if cid in cells:
        root.remove(cells[cid])
        for suffix in ('o', 'i'):
            root.remove(cells[f'p-{name}-{suffix}'])
    el = ET.Element('mxCell', {'id': cid, 'edge': '1', 'parent': '1', 'style': style, 'value': name})
    g = ET.SubElement(el, 'mxGeometry', {'relative': '1', 'as': 'geometry'})
    if label_at is not None:
        g.set('x', str(label_at))
    if len(points) > 2:
        arr = ET.SubElement(g, 'Array', {'as': 'points'})
        for x, y in points[1:-1]:
            ET.SubElement(arr, 'mxPoint', {'x': str(x), 'y': str(y)})
    ET.SubElement(g, 'mxPoint', {'x': str(points[0][0]), 'y': str(points[0][1]), 'as': 'sourcePoint'})
    ET.SubElement(g, 'mxPoint', {'x': str(points[-1][0]), 'y': str(points[-1][1]), 'as': 'targetPoint'})
    insert(el)
    port(f'p-{name}-o', *points[0], PORT_OUT)
    port(f'p-{name}-i', *points[-1], PORT_IN)


# 2. New components.
box('tgt', '대상 해석\n컨테이너 트리 · 명령의 표', 340, 390, w=180)
box('exp', '내보내기\n페이지 나누기 · PDF', 1000, 520)

# 3. Saving: the subset is asked for by the save component, and the drawing comes from the renderer.
edge('C-14', [(870, 450), (870, 484), (1290, 484), (1290, 450)])
edge('C-29', [(890, 450), (890, 466), (1180, 466), (1180, 230), (1140, 230)])
# Session → layout (C-07) and session → renderer (C-09) over the top: the one starting further
# left runs outside, so they do not cross. C-08 runs level to the moved advance table.
edge('C-07', [(630, 200), (630, 50), (965, 50), (965, 120), (1000, 120)])
edge('C-09', [(670, 200), (670, 64), (950, 64), (950, 230), (1000, 230)])
edge('C-08', [(1140, 120), (1220, 120)])

# 4. Shell → session (EditorHandle), registry → target resolution, shell → export.
edge('C-27', [(630, 670), (630, 260)], label_at=-0.6)
edge('C-28', [(480, 260), (480, 390)])
# C-12 leaves the shell further left so C-30 can rise without crossing it.
edge('C-12', [(710, 670), (710, 615), (830, 615), (830, 450)])
edge('C-30', [(750, 670), (750, 625), (1070, 625), (1070, 580)])
# Input → session: double-click editing and committing the inline editor skip the registry.
edge('C-31', [(250, 200), (250, 170), (590, 170), (590, 200)])
# Surrounding UI → session: the document settings dialog skips the registry. Below the target
# resolution box, so it crosses no other line.
edge('C-32', [(260, 400), (260, 480), (570, 480), (570, 260)])

ET.indent(tree, space='  ')
tree.write(out, encoding='unicode')
