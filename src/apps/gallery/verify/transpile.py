"""Turns the gallery's block specs (specs.json) into real Python, block by block, with no
interpretation: every condition, bound, index expression and call comes straight from the diagram."""
import json
import re
from pathlib import Path

SPECS = Path(__file__).with_name('specs.json')


def load():
    return json.loads(SPECS.read_text(encoding='utf-8'))


def body(blocks, depth, out):
    start = len(out)
    for b in blocks:
        block(b, depth, out)
    if len(out) == start:
        out.append('    ' * depth + 'pass')


def lines(text, pad, out, before='', after=''):
    """Writes a block's text: the comment lines above the code as they are, the code after them,
    each line at the block's depth. `before` and `after` go around the last line (`if …:`)."""
    *above, last = text.split('\n')
    out.extend(pad + line for line in above)
    out.append(f'{pad}{before}{last}{after}')


def block(b, depth, out):
    pad = '    ' * depth
    if isinstance(b, str):
        if b != '':
            lines(b, pad, out)
        return
    kind = b[0]
    if kind == 'if':
        lines(b[1], pad, out, 'if ', ':')
        body(b[2], depth + 1, out)
        if any(x != '' for x in b[3]):
            out.append(f'{pad}else:')
            body(b[3], depth + 1, out)
    elif kind == 'case':
        first = True
        for label, arm in b[2]:
            if label == 'default':
                out.append(f'{pad}else:')
            else:
                out.append(f'{pad}{"if" if first else "elif"} {b[1]} == {label}:')
            first = False
            body(arm, depth + 1, out)
    elif kind in ('while', 'doWhile'):
        assert kind == 'while', 'doWhile not used in the gallery'
        if b[1].split('\n')[-1].startswith('for '):
            # A counting loop is a while block whose text starts with `for` (ADR-0057): the text
            # is already the Python header, so it is written as it is.
            lines(b[1], pad, out, '', ':')
        else:
            lines(b[1], pad, out, 'while ', ':')
        body(b[2], depth + 1, out)
    elif kind == 'call':
        name = b[1].split('(')[0]
        args = b[2] if len(b) > 2 and b[2] else ''
        result = b[3] if len(b) > 3 and b[3] else ''
        out.append(f'{pad}{result + " = " if result else ""}{name}({args})')
    elif kind == 'endless':
        out.append(f'{pad}while True:')
        body(b[1], depth + 1, out)
    elif kind == 'exit':
        lines(b[1], pad, out)
    elif kind == 'parallel':
        # Each branch runs in its own thread; the block ends when all of them have ended. The
        # branches see the enclosing names but do not assign them (the gallery's only call).
        names = []
        for branch in b[2]:
            name = f'_branch{len(out)}'
            names.append(name)
            out.append(f'{pad}def {name}():')
            body(branch, depth + 1, out)
        threads = ', '.join(f'threading.Thread(target={name})' for name in names)
        out.append(f'{pad}_threads = [{threads}]')
        out.append(f'{pad}for _t in _threads: _t.start()')
        out.append(f'{pad}for _t in _threads: _t.join()')
    elif kind == 'range':
        for x in b[2]:
            block(x, depth, out)
    else:
        raise ValueError(kind)


def transpile(diagrams):
    """Returns Python source for all diagrams of one locale."""
    out = ['import threading', '']
    for d in diagrams:
        head = d['head']['text']
        out.append(f'def {head}:')
        body(d['body'], 1, out)
        out.append('')
    return '\n'.join(out)


def strip_comments(src):
    """Drops the diagram comments (`# ...`), the part that differs between locales."""
    return '\n'.join(line for line in src.split('\n') if not re.match(r'\s*#', line))
