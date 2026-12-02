"""Edit the overview C&C view (cc-view-web-overview.drawio) to match the detailed one.

Usage: python edit_overview.py <in.drawio> <out.drawio>
"""
import sys
import xml.etree.ElementTree as ET

src, out = sys.argv[1], sys.argv[2]
tree = ET.parse(src)
root = tree.getroot().find('.//root')
cells = {c.get('id'): c for c in root.iter('mxCell')}

CALL = cells['e-C-19'].get('style')
PORT_OUT = cells['p-C-19-o'].get('style')
PORT_IN = cells['p-C-19-i'].get('style')
legend_index = list(root).index(cells['lg-box'])


def rename(old, new):
    """Relabel a connector (its id, value and ports keep the C-… name)."""
    e = cells[f'e-{old}']
    e.set('id', f'e-{new}')
    e.set('value', new)
    for suffix in ('o', 'i'):
        cells[f'p-{old}-{suffix}'].set('id', f'p-{new}-{suffix}')


def insert(el):
    global legend_index
    root.insert(legend_index, el)
    legend_index += 1


def port(cid, x, y, style):
    el = ET.Element('mxCell', {'id': cid, 'parent': '1', 'style': style, 'value': '', 'vertex': '1'})
    ET.SubElement(el, 'mxGeometry', {'x': str(x - 5), 'y': str(y - 5), 'width': '10', 'height': '10', 'as': 'geometry'})
    insert(el)


def edge(name, points, style=CALL):
    el = ET.Element('mxCell', {'id': f'e-{name}', 'edge': '1', 'parent': '1', 'style': style, 'value': name})
    g = ET.SubElement(el, 'mxGeometry', {'relative': '1', 'as': 'geometry'})
    if len(points) > 2:
        arr = ET.SubElement(g, 'Array', {'as': 'points'})
        for x, y in points[1:-1]:
            ET.SubElement(arr, 'mxPoint', {'x': str(x), 'y': str(y)})
    ET.SubElement(g, 'mxPoint', {'x': str(points[0][0]), 'y': str(points[0][1]), 'as': 'sourcePoint'})
    ET.SubElement(g, 'mxPoint', {'x': str(points[-1][0]), 'y': str(points[-1][1]), 'as': 'targetPoint'})
    insert(el)
    port(f'p-{name}-o', *points[0], PORT_OUT)
    port(f'p-{name}-i', *points[-1], PORT_IN)


rename('C-05 · 07 · 09 · 13', 'C-05 · 07 · 09 · 13 · 29')
rename('C-08 · 14', 'C-08')
rename('C-12', 'C-12 · 27')
# Saving asks fonts for the subset itself (C-14), over the top of core.
edge('C-14', [(320, 115), (320, 90), (950, 90), (950, 115)])
# The shell's export: page cutting and the PDF writer in core (C-30).
edge('C-30', [(340, 310), (610, 310), (610, 185)])

ET.indent(tree, space='  ')
tree.write(out, encoding='unicode')
