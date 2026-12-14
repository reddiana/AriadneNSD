---
name: handoff
description: Hand a reading-heavy task to Gemini (Antigravity CLI, run by the user themself) through files in ~/ai-handoff, then read Gemini's answer — to save Claude tokens. Use when the user says "제미나이에게 넘겨", "핸드오프", "handoff", "agy한테 시켜", "답 왔어", "제미나이 답 왔어", or when you are about to read very large material (a whole codebase, long logs, thousands of lines, many files) — then offer this first.
---

# Handoff to Gemini (user-operated agy)

The user pays for Google AI Pro and wants to save Claude tokens by letting Gemini do bulk reading. Google's terms do
not allow third-party tools to drive agy on consumer plans, so **never run `agy` yourself** (no Bash/PowerShell, no
terminal tab, no scheduled job, no watcher). You only write and read files; the user runs agy and types `/handoff`.

Shared folder: `~/ai-handoff/`
- `request.md` — what you ask; `response.md` — Gemini's answer; `attachments\` — diffs/logs; `archive\` — finished pairs.
- On the agy side, the global skill `~/.gemini/config/skills/handoff` reads request.md and writes response.md.

What Gemini reads goes to Google. Ask before handing over personal/customer data or code the user marked confidential.

## When to offer it

Offer (one line, e.g. "이건 Gemini에게 넘기면 토큰을 아낄 수 있어요. 넘길까요?") when the next step means reading a lot:
summarizing a codebase or many files, long logs, long documents, a first pass review of a big diff. Don't offer it for
small reads, for anything that needs running code, or for writing/editing — those stay with you.

Exception, `mode: implement`: offer it when an implementation batch is already **decided** (an ADR or spike doc exists,
the steps are mechanical) and writing it would cost many Claude tokens. agy then writes code in a separate git worktree.
Never hand over work that needs a judgment or design decision; decide first, then hand over.
Size: one implement request = one code batch (code + its tests) that fits in one 5-hour quota window. Don't add
cleanup of large docs (keep that for a Claude-side Sonnet session), and tell agy to keep command output to failures.
Ask the user for the remaining quota (`/usage`) before sizing it. (One 2-5 request with code + four big docs used 70%
of the 5-hour limit on Gemini 4 Carbon.)

## Choosing the model (the user switches it in agy with `/model`)

agy's model is a per-session setting: the agy-side skill cannot switch it, and you cannot see the quota (you never run
agy). So you recommend a model in the request and in your message; the user picks it with `/model` and checks quota
with `/usage` (it can lag; restarting agy refreshes it). Claude models in agy use a separate Google quota pool from
the Gemini models, but that pool is small and Claude tokens cost far more of it: one small request (a single test
file) on Claude Sonnet 5.5 medium used 60% of the 5-hour limit and 30% of the weekly limit, while a much bigger request
on Gemini 4 Carbon used 70% of the 5-hour limit. So **use only Gemini models in agy**; work that needs a Claude model
is cheaper as a Claude-side Sonnet session.

| Task | Recommended | If the Gemini quota is low |
|---|---|---|
| Bulk reading / summarizing (codebase, logs, many files) | Gemini 4 Hydrogen (fast, cheap on quota) | Wait, or do it Claude-side |
| Understanding code, design questions | Gemini 4 Neon or Gemini 4 Carbon | Wait, or do it Claude-side |
| Cross-review (mode: review) | Gemini 4 Neon or Gemini 4 Carbon | Wait for the Gemini quota — **no Claude models** (a Claude model reviewing Claude's work is not a second opinion) |
| Implementation (mode: implement) | Gemini 4 Carbon | A Claude-side Sonnet session instead of agy (not a Claude model in agy) |

In `## 실행할 명령`, tell agy: if vitest fails with EPERM on `node_modules/.vite-temp` in its sandbox, do not retry;
run that command once outside the sandbox. (Three sandbox retries wasted quota on 2026-11-29.)

For implement, the cross-review before merge must use a **different model family** from the implementer: if a Claude
model implemented, review with Gemini (`mode: review`, Gemini only); if Gemini implemented, review with a Sonnet
session/agent on Claude's side.

Prefer the `-low`/`-medium` effort variants for plain reading; `-high` only for hard reviews. If the user tells you a
quota level, take it into account.

## Sending a task

1. If `request.md` exists with `status: pending` and there is no matching `response.md`, tell the user a request is
   still open and ask whether to replace it.
2. request-id: current time `yyyyMMdd-HHmmss`.
3. Attachments: produce them **with shell redirection, without reading them into your context**, e.g.
   `git -C <project> diff HEAD~1 > ~/ai-handoff/attachments/<id>-diff.patch`. Pass paths, not contents.
4. Write `request.md` (UTF-8) from this template. Keep it short; do not include your own conclusions in a review.
   ```markdown
   request-id: <id>
   status: pending
   project: <absolute project path>
   mode: summarize | review | question | implement
   model: <recommended model> (Gemini 쿼타가 부족하면 <alternative> | review: Claude 모델 사용 금지)
   worktree: <absolute path>      # implement only
   branch: <branch name>          # implement only

   ## 할 일
   <the task, concrete and self-contained>

   ## 첨부
   - <absolute path, or "없음">

   ## 답 형식
   - 한국어, 최대 <N>줄 (보통 40~80줄)
   - 모든 주장에 근거 파일 경로(가능하면 file:line)
   - (review일 때) 지적마다: 심각도 / 파일:줄 / 원문 그대로 복사한 인용 / 문제와 이유
   - (implement일 때) "## 커밋", "## 검사", "## 정한 것", "## 정하지 못한 것" 순서로, 마지막에 "## 확인하지 못한 것"
   - 마지막에 "## 확인하지 못한 것" — 읽지 못했거나 추측한 내용
   ```
   For `mode: implement`, agy may run git as a different owner and hit "dubious ownership". Before the first implement
   handoff on a new worktree, give the user these to run themselves (never run them yourself, never use `*`):
   `git config --global --add safe.directory <project with forward slashes>` and the same for the worktree path.
   For `mode: implement` the request must also contain (keep it self-contained, point to docs instead of retyping them):
   - the ADR / spike doc paths that hold the decisions, and the exact steps to implement;
   - "## 꼭 지킬 것": the repo rules that matter (agy also reads the worktree's `CLAUDE.md`);
   - "## 실행할 명령": the only commands agy may run in the worktree (e.g. `pnpm install`,
     `pnpm --filter <pkg> test|typecheck|lint`). e2e, full `check`, deploy, and starting servers are forbidden unless listed;
   - the commit granularity (one commit per step, for usage-limit safety) and the maximum response length.
   Before handing over, create the worktree (reuse it if it already exists):
   `git -C <project> worktree add <project>\.claude\worktrees\agy-<short-name> -b <branch> main`.
   Path form: `<project>\.claude\worktrees\agy-<short-name>`. Check that `git -C <worktree> status` is clean.
5. Delete any old `response.md`, then put `/handoff` on the clipboard: `Set-Clipboard '/handoff'`.
6. Tell the user, briefly, naming the model:
   "agy에서 `/model` → **<model>** 선택(Gemini 쿼타가 부족하면 <alternative>) 후 `/handoff` 를 붙여넣어 실행하세요
   (클립보드에 복사해 뒀어요). 끝나면 '답 왔어'라고 알려주세요."
   For a review say "Claude 모델은 고르지 마세요" instead of offering a Claude alternative.
   Then end your turn; don't wait or poll.

## Receiving the answer ("답 왔어")

1. Read `response.md`. If missing, or its `request-id` differs from request.md, say so and stop. If it has only
   `status: in-progress`, agy is still working (or was cut off): say so and stop. (agy writes that line first and
   refuses a second `/handoff` for the same request-id, so a rerun does not redo the task.)
   Note its `model:` line (self-reported by the model, so approximate). If a review was done by a Claude model, tell
   the user it is not an independent second opinion and treat it as such.
2. Use the answer. Before acting on it, spot-check at least one claim your next step depends on (open that file:line).
   For a review, check each quote with Grep (cheap) and drop findings whose quote isn't in the file — Gemini sometimes
   invents code. Then judge the remaining findings yourself; a real quote doesn't make the issue real.
   For `mode: implement`: do **not** read the diff yourself. (a) Verify with `git -C <project> log main..<branch>` that the
   commits really exist, and that `git -C <worktree> status` is clean. (b) Hand the checking to others: a Sonnet
   session/agent (diff review, full `check`, e2e) and a `mode: review` handoff to a different model family from the
   implementer (Gemini if Claude implemented). (c) Read the "## 정하지 못한 것" list yourself and decide those items.
   (d) Merge only after (b). After the merge, remove the worktree: `git -C <project> worktree remove <worktree>`.
3. Archive: set `status: done` in request.md, then move both files to `archive\<id>-request.md` / `archive\<id>-response.md`
   (attachments for that id can be deleted).
4. Report to the user concisely, separating what you verified from what is Gemini's unverified claim.
