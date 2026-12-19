---
name: handoff
description: Hand a reading-heavy task or a review to Gemini (Antigravity CLI) through files in ~/ai-handoff — you run `agy -p "/handoff"` yourself (headless) and read Gemini's answer; implementation batches are still run by the user. Saves Claude tokens and gives a second opinion from another model family. Use when the user says "제미나이에게 넘겨", "핸드오프", "handoff", "agy한테 시켜", "답 왔어", "제미나이 답 왔어", or when you are about to read very large material (a whole codebase, long logs, thousands of lines, many files), before merging a branch, or after drafting text users will read — then run it.
---

# Handoff to Gemini (agy)

The user pays for Google AI Pro and wants to save Claude tokens by letting Gemini do bulk reading, and to get a second
opinion from another model family. Antigravity's terms (§6, read 2026-12-19) allow using the unmodified CLI in headless
mode and calling it from another harness, so for `summarize` · `review` · `question` **you run agy yourself** with
`agy -p "/handoff"` (→ "Running agy" below). For `mode: implement` the user still runs agy and types `/handoff`.

Never: read or reuse agy's credentials (OAuth tokens, files under `~/.gemini` other than the handoff skill), modify or
bypass agy, use `--dangerously-skip-permissions`, run agy in a loop, from a scheduled job or a watcher, or use it as a
raw model proxy (a request is always a task through the handoff files).

Shared folder: `~/ai-handoff/`
- `request.md` — what you ask; `response.md` — Gemini's answer; `attachments\` — diffs/logs; `archive\` — finished pairs.
- On the agy side, the global skill `~/.gemini/config/skills/handoff` reads request.md and writes response.md.

What Gemini reads goes to Google. Ask before handing over personal/customer data or code the user marked confidential.

## When to offer it

Without asking, run it for (one line to the user, e.g. "Gemini에게 검토를 맡깁니다"):
- a review of a branch before merge (a different model family looks at the diff);
- text users will read (README, site, guides, promotion, foreign-language text) once your draft is done;
- bulk reading: summarizing a codebase or many files, long logs, long documents, a first pass over a big diff.
Don't use it for small reads, for anything that needs running code, or for writing/editing — those stay with you.

Limit: **at most 2 agy calls per task** — the request and one follow-up (`--conversation`). Re-reviewing after your
fixes, a third call, or more than 5 calls in one session: ask the user first.

Exception, `mode: implement`: offer it when an implementation batch is already **decided** (an ADR or spike doc exists,
the steps are mechanical) and writing it would cost many Claude tokens. agy then writes code in a separate git worktree.
Never hand over work that needs a judgment or design decision; decide first, then hand over.
Size: one implement request = one code batch (code + its tests) that fits in one 5-hour quota window. Don't add
cleanup of large docs (keep that for a Claude-side Sonnet session), and tell agy to keep command output to failures.
Ask the user for the remaining quota (`/usage`) before sizing it. (One 2-5 request with code + four big docs used 70%
of the 5-hour limit on Gemini 4 Carbon.)

## Choosing the model

When you run agy, you pick the model with `--model <id>` (`agy models` lists ids, e.g. `gemini-4-hydrogen-low`,
`gemini-4-neon-medium`, `gemini-4-carbon-high`) and check the quota first with `agy usage` (if the Gemini five-hour
limit is under 20%, tell the user and wait or do it Claude-side). For `mode: implement` the user picks the model in agy
with `/model` and checks `/usage`; you recommend it in the request and in your message. Claude models in agy use a separate Google quota pool from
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
5. Delete any old `response.md`.
6. `summarize` · `review` · `question`: run agy (→ "Running agy"), then go on to "Receiving the answer".
7. `implement` only: put `/handoff` on the clipboard (`Set-Clipboard '/handoff'`) and tell the user, briefly, naming
   the model:
   "agy에서 `/model` → **<model>** 선택(Gemini 쿼타가 부족하면 <alternative>) 후 `/handoff` 를 붙여넣어 실행하세요
   (클립보드에 복사해 뒀어요). 끝나면 '답 왔어'라고 알려주세요."
   Then end your turn; don't wait or poll.

## Running agy

Run it with the **PowerShell** tool (Git Bash rewrites `"/handoff"` into a Windows path; in Bash prefix
`MSYS_NO_PATHCONV=1`), from `~/ai-handoff`, giving the project folder as a workspace:

```powershell
Set-Location $HOME\ai-handoff; agy -p "/handoff" --model <id> --mode accept-edits --output-format json --print-timeout 900s --add-dir <project> > attachments\<request-id>-stdout.json
```

- `--mode accept-edits` lets agy write `response.md` without a prompt; the agy-side skill keeps the project read-only.
- A review of a small file took about 40 s (2026-12-19, Gemini 4 Neon low). For long reads use `run_in_background` and
  wait for the exit notice; don't poll.
- stdout is one JSON object: `status` (`SUCCESS` or an error), `conversation_id`, `response` (agy's chat line only —
  the answer is in `response.md`), `duration_seconds`, `usage`. If `status` isn't `SUCCESS` or `response.md` is
  missing, tell the user and stop; don't retry on your own.
- If agy asks to sign in, the user runs `agy login` themself.
- Follow-up (the second and last call): ask a short question about the answer in the same conversation; the answer
  comes in stdout `response`, not in a file:
  `agy -p "<question; answer in Korean, at most N lines>" --conversation <conversation_id> --model <id> --output-format json`

## Receiving the answer ("답 왔어")

1. After agy exits (or the user says "답 왔어" for implement), read `response.md`. If missing, or its `request-id` differs from request.md, say so and stop. If it has only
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
