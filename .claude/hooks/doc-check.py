"""문서 검사 훅 (Claude Code의 PostToolUse).

Claude가 파일을 고칠 때마다 돌아, 바뀐 마크다운 문서에서 세 가지를 찾는다.
1. 표의 칸 수가 머리줄과 다른 줄 (표 안 위키링크의 | 를 \\| 로 쓰지 않으면 칸이 늘어난다)
2. [[문서#제목]] 링크의 제목이 그 문서에 없는 것
3. 머리말(frontmatter)의 YAML 함정: 따옴표 없는 값 속의 ': ' · ' #', '@' · '`' · '%'로 시작하는 값,
   탭 들여쓰기. Obsidian은 받아들이지만 사이트 빌드(Quartz)의 YAML 읽기가 실패하거나 값이 잘린다.
   이것만은 사이트에 올라가는 md 전체가 대상(chronicles/ 세션 기록, 맨 위 README · CONTRIBUTING 포함)

찾으면 stderr에 적고 2로 끝난다. Claude Code는 그 글을 Claude에게 보여 주어 바로 고치게 한다.
손으로도 돌릴 수 있다:
  python .claude/hooks/doc-check.py --all          전체
  python .claude/hooks/doc-check.py <파일>...       그 파일만 (표준 입력을 읽지 않음)
인자 없이 부르면 훅 입력(stdin의 JSON)을 읽는다. 터미널이거나 입력이 오지 않으면 기다리지 않고
git이 보기에 바뀐 문서만 검사한다.
"""
import json, os, pathlib, re, subprocess, sys, threading

STDIN_TIMEOUT = 5  # 초. 훅은 JSON을 바로 보내고 닫는다

ROOT = pathlib.Path(__file__).resolve().parents[2]
DIRS = ['docs', 'atelier', 'bureau', 'diary', 'til']


def md_files():
    out = []
    for d in DIRS:
        out += (ROOT / d).rglob('*.md')
    return out


def checked(p):
    """검사할 문서인가. 지난 기록(세션 기록)은 그때의 모습이라 고치지 않는다."""
    r = p.relative_to(ROOT).as_posix()
    return p.suffix == '.md' and r.split('/')[0] in DIRS and not r.startswith('chronicles/sessions/')


# 머리말 검사는 사이트에 올라가는 md 전체가 대상이다(사이트 빌드가 머리말을 YAML로 읽으므로).
# site/prepare-content.mjs가 펴내는 폴더(PUBLISHED)와 소개 페이지의 README, 펴내는 문서가 링크해
# 함께 실리는 diary/의 문서, 그리고 CONTRIBUTING.md
FM_DIRS = ['docs', 'atelier', 'bureau', 'chronicles', 'diary', 'til']
FM_FILES = ['README.md', 'README.ko.md', 'CONTRIBUTING.md']


def fm_md_files():
    out = [ROOT / f for f in FM_FILES if (ROOT / f).exists()]
    for d in FM_DIRS:
        out += (ROOT / d).rglob('*.md')
    return out


def fm_checked(p):
    """머리말을 검사할 문서인가."""
    r = p.relative_to(ROOT).as_posix()
    return p.suffix == '.md' and (r in FM_FILES or r.split('/')[0] in FM_DIRS)


def changed_files():
    """git이 보기에 바뀌었거나 새로 생긴 문서."""
    try:
        res = subprocess.run(['git', '-C', str(ROOT), 'status', '--porcelain', '-uall', '-z'],
                             stdin=subprocess.DEVNULL, capture_output=True, check=True)
    except Exception:
        return []
    out = []
    for item in res.stdout.decode('utf-8', 'replace').split('\0'):
        if len(item) > 3:
            p = ROOT / item[3:]
            if p.exists():
                out.append(p)
    return out


def cells(line):
    t = re.sub(r'`[^`]*`', '', line).replace('\\|', '')
    return t.count('|')


def table_problems(p, lines):
    head = None
    for i, l in enumerate(lines, 1):
        s = l.lstrip('> ').rstrip()
        if s.startswith('|'):
            n = cells(s)
            if head is None:
                head = n
            elif n != head:
                yield f'{p}:{i}: 표의 칸 수가 머리줄과 다름 ({n - 1}칸, 머리줄 {head - 1}칸): {s[:80]}'
        else:
            head = None


def frontmatter_problems(p, lines):
    """머리말의 한 줄 값에서 흔한 YAML 함정을 찾는다 (PyYAML 없이 줄 단위로)."""
    if not lines or lines[0].rstrip('\r') != '---':
        return
    for i, raw in enumerate(lines[1:], 2):
        l = raw.rstrip('\r')
        if l.rstrip() in ('---', '...'):
            return
        if re.match(r'^ *\t', l):
            yield f'{p}:{i}: 머리말에 탭 들여쓰기 (YAML은 탭을 받지 않음): 탭을 빈칸으로 바꾸세요'
            continue
        m = re.match(r'''^\s*(?:- )?([^\s#'"\[{][^:]*?):[ \t]+(\S.*)$''', l)
        if not m:
            continue
        key, v = m.group(1), m.group(2).rstrip()
        if v[0] in '\'"[{|>':
            continue
        hint = f'값을 큰따옴표로 감싸세요: {key}: {v[:60]}'
        if v[0] in '@`%':
            yield f"{p}:{i}: 머리말 값이 '{v[0]}'로 시작함 (YAML 예약 문자): {hint}"
        elif ': ' in v or v.endswith(':'):
            yield f"{p}:{i}: 머리말 값에 따옴표 없는 ': '가 있음 (사이트 빌드의 YAML 오류): {hint}"
        elif re.search(r'\s#', v):
            yield f"{p}:{i}: 머리말 값에 따옴표 없는 ' #'가 있음 (뒤가 주석으로 잘림): {hint}"


def hook_input():
    """훅이 stdin으로 보낸 JSON. 터미널이거나, 비었거나, 닫히지 않는 입력이면 {}."""
    if sys.stdin is None or sys.stdin.isatty():
        return {}
    chunks = []

    def read():
        # sys.stdin이 아니라 os.read: 읽다 남은 스레드가 끝날 때 stdin의 lock을 붙들지 않게
        try:
            while chunk := os.read(0, 65536):
                chunks.append(chunk)
        except OSError:
            pass

    t = threading.Thread(target=read, daemon=True)
    t.start()
    t.join(STDIN_TIMEOUT)
    if t.is_alive():
        return {}
    try:
        data = json.loads(b''.join(chunks).decode('utf-8'))
    except Exception:
        return {}
    return data if isinstance(data, dict) else {}


def main():
    sys.stderr.reconfigure(encoding='utf-8')
    paths = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--all' in sys.argv:
        targets = md_files() + fm_md_files()
    elif paths:
        targets = [pathlib.Path(a).resolve() for a in paths]
        missing = [a for a, p in zip(paths, targets) if not p.is_file()]
        if missing:
            print('파일이 없음: ' + ', '.join(missing), file=sys.stderr)
            return 1
        for a, p in zip(paths, targets):
            if not (p.is_relative_to(ROOT) and (checked(p) or fm_checked(p))):
                print(f'검사 대상이 아니라 건너뜀: {a}', file=sys.stderr)
    else:
        data = hook_input()
        targets = changed_files()
        f = (data.get('tool_input') or {}).get('file_path')
        if f:
            targets.append(pathlib.Path(f).resolve())
    targets = sorted({p for p in targets if p.is_relative_to(ROOT) and (checked(p) or fm_checked(p))})
    if not targets:
        return 0

    heads = {}
    # 제목 색인에는 chronicles/의 문서(sessions · fossils 밖, promotion/ 등)도 넣는다. site/ 의 빌드 사본은 넣지 않는다
    for p in md_files() + [q for q in (ROOT / 'chronicles').rglob('*.md') if not {'sessions', 'fossils', 'assets'} & set(q.relative_to(ROOT / 'chronicles').parts[:-1])]:
        t = p.read_text(encoding='utf-8')
        heads[p.stem] = {m.group(1).strip() for m in re.finditer(r'^#{1,6} (.+)$', t, re.M)}

    problems = []
    for p in targets:
        rel = p.relative_to(ROOT).as_posix()
        t = p.read_text(encoding='utf-8')
        if fm_checked(p):
            problems += frontmatter_problems(rel, t.split('\n'))
        if not checked(p):
            continue
        problems += table_problems(rel, t.split('\n'))
        # 코드 표기로 감싼 링크는 형식을 보이는 예시라 검사하지 않는다
        code = [(c.start(), c.end()) for c in re.finditer(r'```.*?```|`\[\[[^`\n]*`', t, flags=re.S)]
        for m in re.finditer(r'\[\[([^\]|#\\]+)#([^\]|\\^]+)', t):
            if any(a <= m.start() < b for a, b in code):
                continue
            f, h = m.group(1).split('/')[-1], m.group(2).strip()
            # README는 여럿이라 이름만으로 어느 것인지 모른다
            if f != 'README' and f in heads and h not in heads[f]:
                line = t.count('\n', 0, m.start()) + 1
                problems.append(f'{rel}:{line}: 링크한 제목이 없음: [[{f}#{h}]]')

    if problems:
        print('문서 검사(.claude/hooks/doc-check.py)에서 고칠 곳:', file=sys.stderr)
        for x in problems:
            print('  ' + x, file=sys.stderr)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
