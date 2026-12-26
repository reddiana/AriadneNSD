// Claude Code hook (Stop): keeps the hub session (상황실) from ending a turn while work that others
// handed to it stands still (atelier/how-we-work.md, "긴 작업 대기열"). It looks for two things:
//
// 1. A message of this turn from another session asks the hub for something
//    ("상황실에 청하는 것: …") and the hub sent that session no answer.
// 2. A row of the queue in bureau/daedalus-memory.md has nothing that will wake the hub again.
//
// The turn then goes on once, with the reason (`decision: block`). `stop_hook_active` lets the
// second stop through, so the hook can never hold a session. If the check cannot run, the turn
// ends as usual. Test: `node --test .claude/hooks/stop-guard.test.mjs`.
import { readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** The rows of the queue's table: session · work · commit · state · order. */
export function queueRows(memory) {
  const section = /^## 긴 작업 대기열\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(memory)?.[1] ?? '';
  return section
    .split(/\r?\n/)
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) =>
      line
        .split(/(?<!\\)\|/)
        .slice(1, -1)
        .map((cell) => cell.trim()),
    )
    .filter((cells) => cells.some((cell) => cell !== ''))
    .map(([session = '', work = '', , state = '']) => ({ session, work, state }));
}

/** What stands still in the queue, one line per problem. */
export function queueProblems(rows, { backgroundTasks, crons, lastMessage }) {
  const isMoving = rows.some(({ state }) => state === '도는 중' || state === '허락');
  // An older Claude Code does not say what runs in the background: do not guess.
  const hasWaker =
    backgroundTasks === undefined || backgroundTasks.length > 0 || (crons ?? []).length > 0;
  return rows.flatMap(({ session, work, state }) => {
    const row = `"${session} · ${work}"`;
    if (state === '끝' || state === '허락') return [];
    if (state === '도는 중') {
      return hasWaker
        ? []
        : [`${row}: "도는 중"인데 지켜보는 백그라운드 명령이 없다. 결과를 지금 읽거나 다시 지켜본다.`];
    }
    if (state === '기다림') {
      return isMoving ? [] : [`${row}: 앞에 도는 일이 없는데 기다린다. 지금 시작한다.`];
    }
    if (state === '답 기다림') {
      return /[?]|답|승인/.test(lastMessage)
        ? []
        : [`${row}: 메인테이너의 답을 기다린다. 버튼과 PushNotification으로 여쭙는다.`];
    }
    return [`${row}: 상태 "${state}"을(를) 기다림 · 허락 · 도는 중 · 답 기다림 · 끝 가운데 하나로 고친다.`];
  });
}

/** The text of a message from outside in a transcript entry (tool results are not messages). */
function incomingText(entry) {
  if (entry.type === 'attachment') {
    const { type, prompt } = entry.attachment ?? {};
    return type === 'queued_command' && typeof prompt === 'string' ? prompt : '';
  }
  const content = entry.type === 'user' ? entry.message?.content : undefined;
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('\n');
}

/** The sessions that asked the hub for something in this turn and got no message back. */
export function unansweredSessions(entries, promptId) {
  const start = entries.findIndex((entry) => entry.promptId === promptId);
  if (promptId === undefined || start === -1) return [];
  const waiting = new Map();
  for (const entry of entries.slice(start)) {
    for (const [, from, name, body] of incomingText(entry).matchAll(
      /<cross-session-message from="([^"]+)"(?: from-name="([^"]*)")?[^>]*>([\s\S]*?)<\/cross-session-message>/g,
    )) {
      const asked = /상황실에 청하는 것:\s*(\S[^\n]*)/.exec(body)?.[1] ?? '없음';
      const isRequest = !asked.startsWith('없음') || /merge 하세요|새 회의실 요청:/.test(body);
      if (isRequest) waiting.set(from, name ?? from);
    }
    if (entry.type !== 'assistant' || !Array.isArray(entry.message?.content)) continue;
    for (const part of entry.message.content) {
      if (part.type === 'tool_use' && part.name === 'SendMessage') waiting.delete(part.input?.to);
    }
  }
  return [...waiting].map(([id, name]) => ({ id, name }));
}

/** The hub: its title says so, or it was started in the main checkout, not in a worktree. */
export function isHub(entries, isMainCheckout) {
  const title = entries.findLast((entry) => entry.type === 'custom-title')?.customTitle ?? '';
  return isMainCheckout || title.includes('상황실');
}

/** The reason to go on, or null when the turn may end. */
export function stopReason({ input, entries, memory, isMainCheckout }) {
  if (input.stop_hook_active === true || input.agent_id !== undefined) return null;
  if (!isHub(entries, isMainCheckout)) return null;
  const problems = [
    ...unansweredSessions(entries, input.prompt_id).map(
      ({ id, name }) =>
        `"${name}"(${id})이 청한 것에 답하지 않았다. SendMessage로 "지금 돌립니다" · "○○가 끝나면 돌립니다" · "홍월님의 답이 필요합니다" 가운데 하나로 답하고 대기열에 적는다.`,
    ),
    ...queueProblems(queueRows(memory), {
      backgroundTasks: input.background_tasks,
      crons: input.session_crons,
      lastMessage: input.last_assistant_message ?? '',
    }),
  ];
  if (problems.length === 0) return null;
  return [
    '상황실이 붙들고 있는 일이 있어 턴을 마치지 않았다(.claude/hooks/stop-guard.mjs):',
    ...problems.map((problem) => `- ${problem}`),
    '이미 처리했으면 bureau/daedalus-memory.md의 "긴 작업 대기열"을 맞게 고친다. 이 세션이 회의실이면 그대로 마친다.',
  ].join('\n');
}

function parseLines(text) {
  return text.split('\n').flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const repo =
    process.env.CLAUDE_PROJECT_DIR ??
    resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const reason = stopReason({
    input,
    entries: parseLines(readFileSync(input.transcript_path, 'utf8')),
    memory: readFileSync(join(repo, 'bureau', 'daedalus-memory.md'), 'utf8'),
    isMainCheckout: statSync(join(repo, '.git')).isDirectory(),
  });
  if (reason !== null) process.stdout.write(JSON.stringify({ decision: 'block', reason }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    main();
  } catch {
    // The guard must never keep a session from ending because of its own fault.
  }
}
