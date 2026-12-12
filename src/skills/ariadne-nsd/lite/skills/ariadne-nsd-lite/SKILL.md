---
name: ariadne-nsd-lite
description: Draw, read, explain and edit Nassi–Shneiderman diagrams (NSD, NS diagrams, structograms) with AriadneNSD. Use when the user asks to explain an algorithm as an NS diagram or structogram, to draw a diagram of a function or of code ("draw this function", "NS 차트로 그려줘"), or gives an AriadneNSD share link (ariadnensd.com/#ns1.…) or a .ns.svg file to explain, review or change. Makes share links that open the diagram in the browser, where the user can edit and save it.
---

# AriadneNSD Lite

AriadneNSD (https://ariadnensd.com/) is a free Nassi–Shneiderman diagram editor that runs in the browser. You write a diagram as **model JSON** and hand the user a **share link** `https://ariadnensd.com/#ns1.u.…`: the whole diagram is inside the link, percent-encoded. It opens in view mode, and Edit (편집하기) makes it editable. No upload, no account. In the app, File › Save keeps it as a `.ns.svg` file (an SVG picture with the diagram inside) and File › Copy Share Link makes a shorter link.

This skill is instructions only: it has no script, so nothing checks your JSON but you. Follow the rules below exactly.

The full AriadneNSD skill also saves `.ns.svg` files, checks every diagram with the app's own parser and makes the app's short compressed links. It needs code execution and is installed from the AriadneNSD marketplace: in Claude Code `/plugin marketplace add reddiana/AriadneNSD`, then `/plugin install ariadne-nsd@ariadne-nsd`; on claude.ai Plugins › Add › Add marketplace › Add from repository, `reddiana/AriadneNSD`. Tell the user about it when they want files in their repository or ask for many diagrams.

## The link

1. Write the model JSON (below), on one line, and check it against the rules.
2. Wrap it in an envelope: `{"name":"max.ns.svg","model":<model JSON>}`. Name it after the first Method (`max.ns.svg`); the name may be in the user's language (`버블정렬.ns.svg`).
3. The link is `https://ariadnensd.com/#ns1.u.` followed by the envelope, percent-encoded.

If you can run code, encode with code: code does not drop brackets, hand encoding does. Encode `(` and `)` too, so the link stays whole inside a markdown link.

<!-- doctest: skip: code, not model JSON -->
```python
import json, urllib.parse
envelope = {"name": "max.ns.svg", "model": model}
text = json.dumps(envelope, ensure_ascii=False, separators=(",", ":"))
link = "https://ariadnensd.com/#ns1.u." + urllib.parse.quote(text, safe="-_.!~*'")
```

In JavaScript: `"https://ariadnensd.com/#ns1.u." + encodeURIComponent(JSON.stringify(envelope)).replace(/[()]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())`.

If you cannot run code, encode by hand, from the exact JSON you wrote, piece by piece:

| Character | Write |
| --- | --- |
| space `"` `#` `%` | `%20` `%22` `%23` `%25` |
| `<` `>` `\` `^` `` ` `` `\|` | `%3C` `%3E` `%5C` `%5E` `%60` `%7C` |
| `{` `}` `[` `]` `(` `)` | `%7B` `%7D` `%5B` `%5D` `%28` `%29` |
| `:` `,` | `%3A` `%2C` (or as they are) |

Letters, digits and `-_.!~*'` stay as they are. Non-ASCII text (Korean, `←`) may stay as it is; browsers encode it. Then count: the link has as many `%7B` as `%7D` and as many `%5B` as `%5D`. A missing or extra bracket is the most common reason a link does not open.

## A. Explain an algorithm as a diagram

1. Write the model JSON. Text in blocks may be in the user's language or code; set `settings.locale` to `ko` when the user writes Korean, `de` when German, else `en`.
2. Check it against the rules, then make the link.
3. Give the link once, as a markdown link (`[max(a, n) in AriadneNSD](https://ariadnensd.com/#ns1.u.…)`). Do not repeat it as plain text: a long plain link gets wrapped and only part of it opens. Say in one or two sentences: the link opens in view mode and Edit makes it editable; File › Copy Share Link in the app makes a new link to keep, share or paste back to you; File › Save keeps it as a file.
4. If the link is longer than about 8,000 characters, also give the model JSON in a code block: some apps cut long links, and the user can paste the JSON into the app (File › Open from Pasted JSON…, or paste it on the page).
5. Keep your explanation of the algorithm next to it, short: the diagram is the explanation.

## B. Draw code as a diagram

When the user asks to draw a function, a file or a module:

1. Read the code. Each function you draw becomes one diagram with a `method` head: `{"kind":"method","text":"partition(a, lo, hi)"}`. Draw the function the user named; draw a function it calls too when the user asks for "the whole flow" or the callee is short and in the same file.
2. Map the statements to blocks with [references/code-to-blocks.md](references/code-to-blocks.md). Keep the code's own words in the blocks (`i < n`, not "i is less than n"), shortened where a line is long. Set `settings.textKind` to the code's language (`python`, `java` …) for syntax colors.
3. A call that is a statement of its own becomes a call block: `local` target when the callee is drawn in the same document, else `named`. Calls inside an expression stay in the process text.
4. Give the link as in A. To keep the diagram beside the code, the user opens the link and saves it from the app (File › Save, `partition.ns.svg`); Markdown `![partition](docs/partition.ns.svg)` then shows the picture on GitHub, and AriadneNSD opens the same file for editing.

## C. Read, explain, review and change a diagram

The user gives a share link (`#ns1.u.…`, `#ns1.j.…`, `#ns1.d.…`), a `.ns.svg` file, or model JSON.

1. Get the model JSON. The part of a link after `#` is `ns1.<packing>.<data>`:

   | Packing | How to read `<data>` |
   | --- | --- |
   | `u` | percent-decode it (`decodeURIComponent`, Python `urllib.parse.unquote`) to the envelope JSON |
   | `j` | base64url (no `=` padding) → UTF-8 envelope JSON |
   | `d` | base64url → deflate-raw → UTF-8 envelope JSON. Python: `zlib.decompress(base64.urlsafe_b64decode(data + "=" * (-len(data) % 4)), -15)` |

   The app's own links are `d` (compressed). Read a `d` link only with code; never guess what it holds. If you cannot run code, say so and ask the user to attach the saved file or paste the model JSON. A `.ns.svg` file is plain text: the model JSON is inside its `<metadata>`, in `<![CDATA[ … ]]>`.
2. To explain: walk the diagrams top to bottom, in the user's language. A call block with a `local` target calls the diagram with that id.
3. To review: look for loops that never change their condition, an If whose branches do the same thing, empty branches that should hold something, a Case without `otherwise` where one is needed, repeated block sequences that could be one Method, and text that does not match what it does.
4. To change: edit the model JSON. Keep every id that stays. New diagrams, blocks, branches and folds take the next free ids: for each prefix, one more than the highest number in the document (`b16` is the highest → `b17`, `b18` …). Recipes, including "extract the repeated part into a Method": [references/editing.md](references/editing.md).
5. Check it against the rules, give a new link as in A, and say what you changed.

## Model JSON

The outline of a model (full field list and more examples: [references/model.md](references/model.md)):

<!-- doctest: skip: the outline of a model, with ...blocks... in place of the blocks -->
```json
{
  "format": "ariadne-nsd",
  "version": 3,
  "settings": { "textKind": "plain", "theme": "default", "headStyle": "title", "locale": "en" },
  "diagrams": [
    { "id": "d1", "head": { "kind": "method", "text": "max(a, n)" }, "body": [ ...blocks... ] }
  ],
  "view": { "folded": [], "opened": [], "bands": true, "resultSymbol": "←" }
}
```

- `settings.textKind`: the language of the block text, for syntax colors only: `plain`, `c`, `cpp`, `java`, `javascript`, `python`, `bash`.
- `settings.theme`: `default`, `dark`, `high-contrast` or `print`. `settings.headStyle`: `title` or `shape`. `settings.locale`: `en`, `ko` or `de` (the words the editor draws, "True"/"False", "참"/"거짓" or "ja"/"nein").
- `view`: copy it as above.
- `diagrams[].head` is optional: `{"kind":"method","text":"name(params)"}` for a function, `{"kind":"event","text":"On click"}` for a handler. Leave it out for a plain diagram.

### Blocks

A body is an array of blocks, drawn top to bottom. The block kinds are `process`, `if`, `case`, `while`, `doWhile`, `endless`, `exit`, `parallel`, `try`, `call`.

| Block | JSON |
| --- | --- |
| Process (a statement) | `{"id":"b1","kind":"process","text":"x = 0"}` |
| If | `{"id":"b2","kind":"if","text":"x > 0","yes":{"id":"r1","body":[...]},"no":{"id":"r2","body":[...]}}` |
| Case (switch) | `{"id":"b3","kind":"case","text":"op","arms":[{"id":"r3","label":"'+'","body":[...]}],"otherwise":{"id":"r4","body":[...]}}` |
| While (test first) | `{"id":"b4","kind":"while","text":"i < n","body":[...]}` |
| Do-While (test last) | `{"id":"b5","kind":"doWhile","text":"while swapped","body":[...]}` |
| Endless loop (no condition) | `{"id":"b7","kind":"endless","body":[...]}` |
| Exit (break, continue, return) | `{"id":"b8","kind":"exit","text":"break"}` |
| Parallel (branches run at the same time) | `{"id":"b9","kind":"parallel","text":"","branches":[{"id":"r5","body":[...]},{"id":"r6","body":[...]}]}` |
| Try (exception handling) | `{"id":"b11","kind":"try","body":[...],"catches":[{"id":"r7","label":"IOException e","body":[...]}],"finally":{"id":"r8","body":[...]}}` |
| Call | `{"id":"b10","kind":"call","target":{"kind":"named","name":"swap"},"args":"a[i], a[j]","result":""}` |

- `text` is what is written in the block: one statement per process block. Use `\n` only to break one long statement or condition into lines.
- A loop that counts is a `while` block whose text starts with `for`, for example `{"id":"b6","kind":"while","text":"for i = 0 to n - 1","body":[...]}`. There is no `for` kind.
- If: both `yes` and `no` are required. A branch may have `"label"` to replace "True"/"False".
- Case: every arm needs `label`. `otherwise` (the default branch) is optional.
- Endless loop: a loop with **no `text`**, for `while (true)` / `for (;;)` / `loop { }`. The way out is an exit block in its body.
- Exit: leaves a loop or the function early; `text` says how (`break`, `continue`, `return x`). It holds no blocks and usually stands in a branch of an If.
- Parallel: steps that run at the same time and all end before the next block. Its branches have **no `label`**; give two or more. `text` is written in the top band (`""` for none).
- Try: exception handling. `body` runs; each catch handles an exception. `catches` needs one or more, each with a `label` (the exception variable or declaration such as `e` or `IOException e`; `""` for none). `finally` (optional, leave it out for none) always runs last. A Try has **no `text`**; the words try, catch and finally are drawn by the block.
- Call: a call block has **no `text`**. The callee goes in `target`, the arguments in `args` (a string), the variable that receives the result in `result` (`""` for none); it is drawn as `result ← name(args)`. `"target":{"kind":"local","diagram":"d2"}` calls the Method of diagram `d2` in the same document (a Method may call itself); `"target":{"kind":"named","name":"print"}` calls anything else.

### Rules (a link that breaks one does not open)

1. Ids: diagrams `d1, d2, …`, blocks `b1, b2, …`, branches and arms `r1, r2, …`, fold regions `f1, f2, …`. A prefix and a whole number from 1, no leading zeros. Every id is used once in the whole document.
2. Every `body` holds at least one block. An empty branch holds an empty process block: `{"id":"b9","kind":"process","text":""}`.
3. Only the keys shown here and in the reference. No other keys, no comments, no trailing commas.
4. Plain JSON strings: escape `"` and `\` as `\"` and `\\`.

### Example: find the largest value

```json
{"format":"ariadne-nsd","version":3,"settings":{"textKind":"plain","theme":"default","headStyle":"title","locale":"en"},"diagrams":[{"id":"d1","head":{"kind":"method","text":"max(a, n)"},"body":[{"id":"b1","kind":"process","text":"m = a[0]"},{"id":"b2","kind":"while","text":"for i = 1 to n - 1","body":[{"id":"b3","kind":"if","text":"a[i] > m","yes":{"id":"r1","body":[{"id":"b4","kind":"process","text":"m = a[i]"}]},"no":{"id":"r2","body":[{"id":"b5","kind":"process","text":""}]}}]},{"id":"b6","kind":"process","text":"return m"}]}],"view":{"folded":[],"opened":[],"bands":true,"resultSymbol":"←"}}
```

Its link (envelope `{"name":"max.ns.svg","model":…}`):

https://ariadnensd.com/#ns1.u.%7B%22name%22%3A%22max.ns.svg%22%2C%22model%22%3A%7B%22format%22%3A%22ariadne-nsd%22%2C%22version%22%3A3%2C%22settings%22%3A%7B%22textKind%22%3A%22plain%22%2C%22theme%22%3A%22default%22%2C%22headStyle%22%3A%22title%22%2C%22locale%22%3A%22en%22%7D%2C%22diagrams%22%3A%5B%7B%22id%22%3A%22d1%22%2C%22head%22%3A%7B%22kind%22%3A%22method%22%2C%22text%22%3A%22max%28a%2C%20n%29%22%7D%2C%22body%22%3A%5B%7B%22id%22%3A%22b1%22%2C%22kind%22%3A%22process%22%2C%22text%22%3A%22m%20%3D%20a%5B0%5D%22%7D%2C%7B%22id%22%3A%22b2%22%2C%22kind%22%3A%22while%22%2C%22text%22%3A%22for%20i%20%3D%201%20to%20n%20-%201%22%2C%22body%22%3A%5B%7B%22id%22%3A%22b3%22%2C%22kind%22%3A%22if%22%2C%22text%22%3A%22a%5Bi%5D%20%3E%20m%22%2C%22yes%22%3A%7B%22id%22%3A%22r1%22%2C%22body%22%3A%5B%7B%22id%22%3A%22b4%22%2C%22kind%22%3A%22process%22%2C%22text%22%3A%22m%20%3D%20a%5Bi%5D%22%7D%5D%7D%2C%22no%22%3A%7B%22id%22%3A%22r2%22%2C%22body%22%3A%5B%7B%22id%22%3A%22b5%22%2C%22kind%22%3A%22process%22%2C%22text%22%3A%22%22%7D%5D%7D%7D%5D%7D%2C%7B%22id%22%3A%22b6%22%2C%22kind%22%3A%22process%22%2C%22text%22%3A%22return%20m%22%7D%5D%7D%5D%2C%22view%22%3A%7B%22folded%22%3A%5B%5D%2C%22opened%22%3A%5B%5D%2C%22bands%22%3Atrue%2C%22resultSymbol%22%3A%22%E2%86%90%22%7D%7D%7D

### Example: a Case

```json
{"id":"b1","kind":"case","text":"light","arms":[{"id":"r1","label":"red","body":[{"id":"b2","kind":"process","text":"stop"}]},{"id":"r2","label":"green","body":[{"id":"b3","kind":"process","text":"go"}]}],"otherwise":{"id":"r3","body":[{"id":"b4","kind":"process","text":"slow down"}]}}
```

## Before you give a link

Nothing checks the diagram for you, so go through the model once more:

1. Every id is used once, and has the right prefix (`d`, `b`, `r`, `f`) and no leading zero.
2. Every `body` holds at least one block; an If has both `yes` and `no`; a Parallel has two or more branches and no labels; a Try has one or more catches.
3. Call, Endless loop and Try blocks have no `text`; every other block has `text` (`""` for an empty one).
4. A `local` call target names a diagram in the document that has a `method` head.
5. Only the keys shown here and in [references/model.md](references/model.md), and plain JSON: no comments, no trailing commas, `"` and `\` escaped inside strings.

If a link does not open, the app says why and has a Copy Reason button (오류 내용 복사). When the user pastes a text that starts with `AriadneNSD could not open the share link`, it names what was wrong (often a position in the JSON, or how many brackets are missing): fix the JSON there and give a new link.
