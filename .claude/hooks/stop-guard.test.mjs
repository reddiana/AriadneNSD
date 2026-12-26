// Tests of the Stop hook (stop-guard.mjs). Run: `node --test .claude/hooks/stop-guard.test.mjs`.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { queueRows, stopReason } from './stop-guard.mjs';

const memory = (...rows) =>
  [
    '## 긴 작업 대기열',
    '',
    '설명',
    '',
    '| 세션 | 할 일 | 대상 커밋 | 상태 | 순서 · 조건 |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map((state) => `| 예제 | E2E | abc1234 | ${state} | |`),
    '',
    '## 이번과 다음 세션에 할 것',
    '',
    '| 다른 | 표 | 의 | 기다림 | 줄 |',
  ].join('\n');

const request = (asked) => ({
  type: 'user',
  promptId: 'p2',
  message: {
    content: `Another Claude session sent a message:\n<cross-session-message from="local_1" from-name="예제">\n상태: 끝\n상황실에 청하는 것: ${asked}\n</cross-session-message>`,
  },
});
const answer = (to) => ({
  type: 'assistant',
  message: { content: [{ type: 'tool_use', name: 'SendMessage', input: { to } }] },
});

const reason = ({ rows = [], entries = [], main = true, ...input } = {}) =>
  stopReason({
    input: { prompt_id: 'p2', background_tasks: [], session_crons: [], ...input },
    entries,
    memory: memory(...rows),
    isMainCheckout: main,
  });

describe('the queue', () => {
  it('reads only its own table', () => {
    assert.deepEqual(queueRows(memory('도는 중')), [
      { session: '예제', work: 'E2E', state: '도는 중' },
    ]);
  });
  it('lets the turn end when it is empty or done', () => {
    assert.equal(reason(), null);
    assert.equal(reason({ rows: ['끝'] }), null);
  });
  it('wants something that wakes the hub for running work', () => {
    assert.match(reason({ rows: ['도는 중'] }), /백그라운드/);
    assert.equal(reason({ rows: ['도는 중'], background_tasks: [{ id: 'b1' }] }), null);
    assert.equal(reason({ rows: ['도는 중'], background_tasks: undefined }), null);
  });
  it('wants waiting work started unless other work is ahead of it', () => {
    assert.match(reason({ rows: ['기다림'] }), /지금 시작/);
    assert.equal(reason({ rows: ['허락', '기다림'] }), null);
  });
  it('wants the maintainer asked when the answer is theirs', () => {
    const rows = ['답 기다림'];
    assert.match(reason({ rows, last_assistant_message: '(대기)' }), /PushNotification/);
    assert.equal(reason({ rows, last_assistant_message: 'push할까요?' }), null);
  });
  it('wants a known state', () => {
    assert.match(reason({ rows: ['글쎄'] }), /글쎄/);
  });
});

describe('a request of another session', () => {
  it('wants an answer in the same turn', () => {
    assert.match(reason({ entries: [request('merge 하세요')] }), /local_1/);
    assert.match(reason({ entries: [request('merge 하세요'), answer('local_2')] }), /local_1/);
    assert.equal(reason({ entries: [request('merge 하세요'), answer('local_1')] }), null);
  });
  it('counts also without the usual line', () => {
    const short = request('없음');
    short.message.content = short.message.content.replace(/상태[\s\S]*없음/, '상태: 끝. merge 하세요');
    assert.match(reason({ entries: [short] }), /local_1/);
  });
  it('is nothing when the report asks for nothing, or in an earlier turn', () => {
    assert.equal(reason({ entries: [request('없음(merge하면 회신)')] }), null);
    const earlier = { ...request('merge 하세요'), promptId: 'p1' };
    assert.equal(reason({ entries: [earlier, { type: 'user', promptId: 'p2' }] }), null);
  });
  it('is not read from a tool result', () => {
    const quoted = request('merge 하세요');
    quoted.message.content = [{ type: 'tool_result', content: quoted.message.content }];
    assert.equal(reason({ entries: [quoted] }), null);
  });
});

describe('who is stopped', () => {
  it('never twice in a row, and no subagent', () => {
    assert.equal(reason({ rows: ['기다림'], stop_hook_active: true }), null);
    assert.equal(reason({ rows: ['기다림'], agent_id: 'a1' }), null);
  });
  it('the hub also in a worktree, a topic session there not', () => {
    const titled = (customTitle) => [{ type: 'custom-title', customTitle }];
    assert.equal(reason({ rows: ['기다림'], main: false, entries: titled('예제') }), null);
    assert.notEqual(reason({ rows: ['기다림'], main: false, entries: titled('상황실') }), null);
  });
  it('nobody when the hook itself fails', () => {
    const hook = fileURLToPath(new URL('./stop-guard.mjs', import.meta.url));
    const run = spawnSync(process.execPath, [hook], { input: 'not json', encoding: 'utf8' });
    assert.equal(run.status, 0);
    assert.equal(run.stdout, '');
  });
});
