"""Turns the classroom examples (school-specs.json) into Python by a small fixed grammar.

The classroom shelf is written as school text, not code, so it cannot be run as it is. This reads
the English text with a fixed set of rules and nothing else; a block that fits no rule is an error,
so a diagram cannot pass by being skipped.

Blocks:
  ''                         nothing
  Input: ...                 the harness supplies the values: [a, n] = _input_('a', 'n'), the
                             names per example given by the harness (INPUTS in verify_school.py)
  Output: x, "text", ...     _output_(x, "text", ...); a trailing note in words, "a (sorted
                             ascending)", is not part of the value
  Return: x                  return x
  v ← x                      v = x
  While "for i from A to B"  for i in range(A, (B) + 1)   (bounds are read once, as in school)
  While "while C"            while C
  Do-While "while C"         the body, then repeat while C
  If C                       if C / else
  Case X, arms "10, 9", "8"  X once, then if X in (10, 9) / elif X in (8,) / else
  Exit "leave the loop"      break
  Call                       result = name(args)
Expressions: ≠ ≤ ≥ and a lone = become != <= >= ==, mod %, div //, · *, true/false True/False,
"random number from A to B" _random_(A, B). Text in double quotes is kept as it is.
A Method header "name(params)" becomes def name(params); a header without parameters, def main().
"""
import json
import re
from pathlib import Path

SPECS = Path(__file__).with_name('school-specs.json')


class Untranslatable(ValueError):
    pass


def load():
    return json.loads(SPECS.read_text(encoding='utf-8'))


def split_quoted(text):
    """Splits into (is_quoted, part) pieces on double quotes."""
    parts = text.split('"')
    if len(parts) % 2 == 0:
        raise Untranslatable(f'unbalanced quotes: {text}')
    return [(i % 2 == 1, part) for i, part in enumerate(parts)]


def expr(text):
    out = []
    for quoted, part in split_quoted(text):
        if quoted:
            out.append(repr(part))
            continue
        part = re.sub(r'random number from (.+?) to (.+)$', r'_random_(\1, \2)', part)
        part = part.replace('≠', '!=').replace('≤', '<=').replace('≥', '>=')
        part = re.sub(r'(?<![<>!=])=(?!=)', '==', part)
        part = re.sub(r'\bmod\b', '%', part)
        part = re.sub(r'\bdiv\b', '//', part)
        part = part.replace('·', '*')
        part = re.sub(r'\btrue\b', 'True', part)
        part = re.sub(r'\bfalse\b', 'False', part)
        out.append(part)
    result = ''.join(out)
    try:
        compile(result, '<expr>', 'eval')
    except SyntaxError as error:
        raise Untranslatable(f'not an expression: {text!r} -> {result!r}') from error
    return result


def items(text):
    """Splits an Output list on commas outside quotes and drops a trailing note in words."""
    pieces, current, quoted = [], '', False
    for ch in text:
        if ch == '"':
            quoted = not quoted
        if ch == ',' and not quoted:
            pieces.append(current)
            current = ''
        else:
            current += ch
    pieces.append(current)
    return [re.sub(r'\s*\([A-Za-z ]+\)$', '', p.strip()) for p in pieces]


def process(text, inputs, pad, out):
    if text == '':
        return
    if text.startswith('Input: '):
        names = ', '.join(inputs)
        quoted = ', '.join(repr(n) for n in inputs)
        out.append(f'{pad}[{names}] = _input_({quoted})')
    elif text.startswith('Output: '):
        out.append(f'{pad}_output_({", ".join(expr(i) for i in items(text[len("Output: "):]))})')
    elif text.startswith('Return: '):
        out.append(f'{pad}return {expr(text[len("Return: "):])}')
    elif '←' in text:
        target, value = (s.strip() for s in text.split('←', 1))
        out.append(f'{pad}{expr(target)} = {expr(value)}')
    else:
        raise Untranslatable(f'process block: {text!r}')


def body(blocks, inputs, depth, out):
    start = len(out)
    for b in blocks:
        block(b, inputs, depth, out)
    if len(out) == start:
        out.append('    ' * depth + 'pass')


def block(b, inputs, depth, out):
    pad = '    ' * depth
    if isinstance(b, str):
        process(b, inputs, pad, out)
        return
    kind = b[0]
    if kind == 'if':
        out.append(f'{pad}if {expr(b[1])}:')
        body(b[2], inputs, depth + 1, out)
        out.append(f'{pad}else:')
        body(b[3], inputs, depth + 1, out)
    elif kind == 'case':
        out.append(f'{pad}_case_ = {expr(b[1])}')
        for i, (label, arm) in enumerate(b[2]):
            if label == 'default':
                out.append(f'{pad}else:')
            else:
                values = ', '.join(expr(v.strip()) for v in label.split(','))
                out.append(f'{pad}{"if" if i == 0 else "elif"} _case_ in ({values},):')
            body(arm, inputs, depth + 1, out)
    elif kind == 'while':
        counting = re.fullmatch(r'for (\w+) from (.+) to (.+)', b[1])
        test_first = re.fullmatch(r'while (.+)', b[1])
        if counting:
            var, low, high = counting.groups()
            out.append(f'{pad}for {var} in range({expr(low)}, ({expr(high)}) + 1):')
        elif test_first:
            out.append(f'{pad}while {expr(test_first.group(1))}:')
        else:
            raise Untranslatable(f'loop: {b[1]!r}')
        body(b[2], inputs, depth + 1, out)
    elif kind == 'doWhile':
        condition = re.fullmatch(r'while (.+)', b[1])
        if not condition:
            raise Untranslatable(f'do-while: {b[1]!r}')
        out.append(f'{pad}while True:')
        body(b[2], inputs, depth + 1, out)
        out.append(f'{pad}    if not ({expr(condition.group(1))}):')
        out.append(f'{pad}        break')
    elif kind == 'exit':
        if b[1] != 'leave the loop':
            raise Untranslatable(f'exit: {b[1]!r}')
        out.append(f'{pad}break')
    elif kind == 'call':
        name = b[1].split('(')[0]
        args = expr(b[2]) if len(b) > 2 and b[2] else ''
        result = b[3] if len(b) > 3 and b[3] else ''
        out.append(f'{pad}{expr(result) + " = " if result else ""}{name}({args})')
    else:
        raise Untranslatable(f'block kind {kind!r} is not in the school grammar')


def transpile(diagrams, inputs=()):
    out = []
    for d in diagrams:
        head = d['head']['text']
        call = re.fullmatch(r'(\w+)\((.*)\)', head)
        out.append(f'def {call.group(1)}({call.group(2)}):' if call else 'def main():')
        body(d['body'], list(inputs), 1, out)
        out.append('')
    return '\n'.join(out)


# Characters that carry the algorithm (operators, brackets, digits, quotes): the same in every
# language once the words are translated.
STRUCTURAL = set('←≠≤≥<>=+-·/*[](),:"!0123456789')


def skeleton(b):
    """A block without its words: the kind, the structural characters of its text, its children."""
    if isinstance(b, str):
        return ('process', ''.join(c for c in b if c in STRUCTURAL))
    kind = b[0]
    if kind == 'if':
        return (kind, skeleton(b[1]), [skeleton(x) for x in b[2]], [skeleton(x) for x in b[3]])
    if kind == 'case':
        arms = [(label if label in ('default',) or label[0].isdigit() else '?',
                 [skeleton(x) for x in arm]) for label, arm in b[2]]
        return (kind, skeleton(b[1]), arms)
    if kind in ('while', 'doWhile'):
        return (kind, skeleton(b[1]), [skeleton(x) for x in b[2]])
    if kind == 'exit':
        return (kind,)
    if kind == 'call':
        return (kind, *(skeleton(x) for x in b[1:]))
    raise Untranslatable(kind)


def diagram_skeleton(diagrams):
    """The skeletons of the diagrams. A header counts only when it is called, name(params): the
    algorithm's name itself may have a hyphen in one language and not in another."""
    def head(text):
        return skeleton(text) if '(' in text else ''
    return [(d['head']['kind'], head(d['head']['text']), [skeleton(b) for b in d['body']])
            for d in diagrams]
