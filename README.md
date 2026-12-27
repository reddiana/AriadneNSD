English | [한국어](README.ko.md)

<p align="center">
  <img src="diary/assets/2026-10-10-logo-aegean-lady-rounded.svg" width="160" alt="AriadneNSD logo: a lady from a Knossos fresco">
</p>

<h1 align="center">
  <img src="diary/assets/2026-10-11-wordmark-n1-warm-grey.svg" width="340" alt="AriadneNSD">
</h1>

An editor for NS diagrams ([Nassi-Shneiderman diagrams](https://en.wikipedia.org/wiki/Nassi%E2%80%93Shneiderman_diagram)). You draw a diagram by **structural editing**: you select blocks and wrap them, and the layout adjusts itself. The saved file (`.ns.svg`) is a plain SVG, so it shows as a picture when you put it in a README or a blog post, and the editor can open the same file again to edit it. There is no separate picture and source file to keep in sync.

<p align="center" style="display:flex;justify-content:center;align-items:flex-start;gap:16px;flex-wrap:wrap">
  <img src="diary/assets/2026-11-22-readme-dijkstra.en.ns.svg" width="300" hspace="4" alt="Example NS diagram: Dijkstra's shortest path">
  <img src="diary/assets/2026-11-22-readme-merge-sort.en.ns.svg" width="286" hspace="4" alt="Example NS diagram: merge sort">
</p>
<p align="center"><sub>NS diagrams drawn with AriadneNSD: Dijkstra's shortest path (left) and merge sort (right)</sub></p>

> [!TIP]
> **You can try the web beta right in your browser:**<br>
> <a href="https://ariadnensd.com/" target="_blank" rel="noopener"><img src="diary/assets/2026-11-21-readme-beta-button.svg" height="32" alt="AriadneNSD Beta" align="absmiddle"></a><br>
> This is the web beta. It opens without installing anything and saves to files on your own computer, with no server involved (Chrome and Edge; Firefox and Safari download the file instead). The site counts visits without cookies. The manual is at [ariadnensd.com/manual/](https://ariadnensd.com/manual/), and the keys are listed under Help › Keyboard Shortcuts (`?`).<br>
> It also opens Structorizer files (`.nsd`) and exports to them.<br>
> The [algorithm gallery](https://ariadnensd.com/gallery/) collects well-known algorithms drawn as NS diagrams.<br>
> If you use Claude, install the [AriadneNSD skill](https://ariadnensd.com/manual/#claude-skill) to make diagrams, draw code, and edit diagrams you receive, all within a conversation.

## Claude skill

Ask Claude to "draw this function as an NS diagram" and it makes a `.ns.svg` file and a share link. It can also turn code into a diagram, and read and edit a diagram you give it. Once installed, Claude uses it on its own when it fits; you don't need to call it.

**Claude Code:** Run these two commands in a terminal, in order (add the marketplace, then install). You can also type `/plugin marketplace add …` in the chat. In the desktop app, `/plugin` opens the plugin window, where you add `reddiana/AriadneNSD`.

```sh
claude plugin marketplace add reddiana/AriadneNSD
claude plugin install ariadne-nsd@ariadne-nsd
```

**claude.ai:** Open Plugins, choose Add › Add marketplace › Add from repository, enter `reddiana/AriadneNSD`, then add the AriadneNSD plugin ("Code execution and file creation" must be turned on in Settings › Capabilities).

See the [AI section of the manual](https://ariadnensd.com/manual/#claude-skill) for details.

## Obsidian plugin (beta)

In [Obsidian](https://obsidian.md/), `.ns.svg` files in your vault open in an NS diagram tab with the same editor as the web, and changes are saved on their own. You can also insert a new diagram into a note, or start from one of the examples, which opens as a new file. It works in desktop Obsidian 1.8.7 or later.

The beta is in [Obsidian's community plugin list](https://community.obsidian.md/plugins/ariadne-nsd):

1. In Obsidian, open Settings › Community plugins and click Browse.
2. Search for "AriadneNSD", install it and turn it on.

> [!NOTE]
> **These are betas.** The code is being written in [`src/`](src/README.md) from the requirements, architecture and detailed design, and each web build goes up at the address above. The desktop app is still in the design stage.

## How to read this repository

<!-- site:skip -->
The documents in this repository are written in Korean, and they are made to be written and read in [Obsidian](https://obsidian.md/). They use `[[wikilinks]]`, block IDs, tags and callouts, so on GitHub the links between documents don't work and some of the markup shows as plain text. Please read them in one of these two ways.

> [!TIP]
> **1. Read on the website (no install):** **https://ariadnensd.com/about** (the documents are in Korean)
> The site publishes the design documents (`docs/`), the atelier (`atelier/`) and what was learned (`til/`, Today I Learned). Links and diagrams work as they do in Obsidian. It is republished on every push to `main`.
>
> **2. Read in Obsidian:** Get the repository (`git clone`, or Code → Download ZIP), then in Obsidian use **Open folder as vault** on the repository folder. Start from [`docs/README.md`](docs/README.md). You can also read the journey notes (most of `diary/`), which are not on the site.
<!-- /site:skip -->

| Folder                                | Contents                                                |
| ------------------------------------- | ------------------------------------------------------- |
| [`docs/`](docs/README.md)             | Application documents: requirements, architecture, UX design, detailed design, file format specification |
| [`src/`](src/README.md)               | Code: a pnpm monorepo (`core` for the model, layout and file format, `fonts` for fonts, `editor` for the editing UI, the web app, the manual and algorithm gallery pages, the Obsidian plugin, and the Claude skill). How to start developing is in [`src/README.md`](src/README.md) |
| [`atelier/`](atelier/README.md)       | The atelier: decision records (ADRs for architecture, DRs for everything else), the mockup and prototype gallery, spike write-ups, and how we work |
| [`bureau/`](bureau/README.md)         | The documents kept open on the desk: current status, to-dos, items awaiting an answer, inbox, defects, coverage |
| [`chronicles/`](chronicles/README.md) | Records of the road so far: session notes, withdrawn requirements, promotion, finished documents, the story behind the name |
| [`diary/`](diary/README.md)       | Journey notes: a timeline, and what a Claude Code beginner learned along the way |
| [`til/`](til/README.md)               | Today I Learned: notes from a backend developer learning frontend |
| [`site/`](site/)                      | Configuration and build scripts for the published site (GitHub Pages, Quartz) |

## Roadmap

The web version gets polished first, then the same editor extends to an Obsidian plugin and a desktop app. The web version goes through MVP, beta and 1.0.

| Milestone | Status | What |
| --- | --- | --- |
| Web MVP | Done | Structural editing by selecting and wrapping blocks, Event · Method headers and call blocks, examples, PNG export (0.1). 0.2 already brought in the 1.0 features below. Tried by people who know the link |
| **Web beta** | **In progress** (0.13) | Starts spreading the word. Adds a manual and a channel for reporting problems, and adds the 1.0 features below release by release |
| **Claude skill beta** | **In progress** (0.11) | Out alongside the web beta. Claude draws diagrams, turns code into diagrams, and reads and edits diagrams it is given. Installed from this repository's Claude Code plugin marketplace, or as a zip from the release for claude.ai |
| **Obsidian beta** | **In progress** (0.3) | Out alongside the web beta. Installed from Obsidian's community plugin list |
| Web 1.0 | Planned | All web `P1` features, final file names and wording, a fixed key layout, and a manual covering every feature (folding, extract to Method, expanding call blocks, syntax highlighting, themes, share URLs, PDF and printing, and high-contrast display already arrived in 0.2) |
| Obsidian 1.0 | Planned | The stable release, after web 1.0. The beta is already in Obsidian's community plugin list |
| Desktop app | Planned | Opens and edits `.ns` and `.ns.svg` files on your computer directly |
| After that | Planned | Google Drive integration, a Confluence app, IDE plugins (VS Code, IntelliJ) |

The number in parentheses is the current version. The web app, the Claude skill and the Obsidian plugin each have their own version number. The web app and the Obsidian plugin are built with the same editor, even though their numbers differ. The exact numbers are in [Releases](https://github.com/reddiana/AriadneNSD/releases).

Planned milestones have no dates. How the stages were decided is in [DR-0018](atelier/02-decision-record/dr-0018-release-stages.md) (in Korean), and the priority of each feature is in the [requirements](docs/01-requirements/01-requirements.md) (in Korean).

## Pricing

Only the Confluence app is paid. Everything else is free, and it stays free after 1.0: the web app, the Obsidian plugin, the desktop app, the Claude skill, the Google Drive integration and the IDE plugins. Nothing that is free now will become paid later. Being free to use is separate from the licenses below, which say what you may do with the code and the writing.

## How it's being made

This project is also the story of a **backend developer using Claude Code for the first time** to build a frontend app together with AI. The mistakes and lessons along the way are kept as they happened. I hope anyone who follows these notes comes away thinking "I could do this too."

1. **Design:** Everything from requirements through UX, architecture and detailed design was written down first. The reasons behind decisions are kept as decision records (ADRs and DRs), and what was discussed in each session is kept in session notes.
2. **Mockups and prototypes:** Things that were hard to compare in words were drawn out first and then chosen, and the requirements were tried out on throwaway prototypes. Each page says what was compared and why one was chosen: [`atelier/03-sketchbook/README.md`](atelier/03-sketchbook/README.md) (in Korean), with a guided tour of the pages worth seeing first in [`chronicles/sketches.md`](chronicles/sketches.md) (in Korean)
3. **MVP:** The code was written fresh in [`src/`](src/README.md) following that design and released as [v0.1.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.1.0), followed by [v0.2.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.2.0) with some web 1.0 features added.
4. **Web beta:** From [v0.3.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.3.0) on, it is being shared widely and refined through use. [v0.4.0](https://github.com/reddiana/AriadneNSD/releases/tag/v0.4.0) added the Claude skill, and the Obsidian plugin beta started at [0.1.0](https://github.com/reddiana/AriadneNSD/releases/tag/0.1.0).

The whole story from the start is in [`diary/timeline.md`](diary/timeline.md), and the notes on learning to work with AI are in [`diary/learning-claude-code.md`](diary/learning-claude-code.md) (both in Korean).

## Name

`AriadneNSD` means "Ariadne's NS diagram". In Greek myth, [Ariadne](https://en.wikipedia.org/wiki/Ariadne) gave Theseus a ball of thread as he went into the labyrinth, so that he could follow it back out. That is why "Ariadne's thread" means something that keeps you from getting lost in a complicated place. The idea is that an NS diagram (NSD) is the thread through the labyrinth of code, and so the wordmark reads `Ariadne’s NSD`. In text, the name is always written `AriadneNSD`.

The longer story is in [`chronicles/name-story.md`](chronicles/name-story.md) (in Korean).

## Logo

The logo is traced from the woman in the middle of "Ladies in Blue", a fresco from the palace of Knossos. Ariadne was a princess of Knossos, and the one who handed over the thread so that no one would get lost in the labyrinth.
The base image is a photo of Emile Gilliéron's reproduction, released under CC0 by the Metropolitan Museum of Art. Details are in [`chronicles/logo-source.md`](chronicles/logo-source.md) (in Korean).

## Maintainer

AriadneNSD is made and maintained by Seil Suh, an individual developer. Contact: [report@ariadnensd.com](mailto:report@ariadnensd.com)

**Privacy:** In the web editor, your diagrams stay in your browser. The site counts visits without cookies. Privacy Policy: [English](https://ariadnensd.com/privacy/) · [Deutsch](https://ariadnensd.com/privacy/de/) · [한국어](https://ariadnensd.com/privacy/ko/)

## License

Anyone may take it, use it, change it and sell it. Please let us know if you use it.

| What                                                                              | License                                                                                      |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Code (source code, prototypes, scripts)                                           | [Apache License 2.0](LICENSE). Please include the text of the [`NOTICE`](NOTICE) file in anything you distribute that uses it |
| Writing (every document in the repository including this README, the tutorial, user guide and gallery pages, the pictures and videos in all of these, and the mockup and spike pages) | [CC BY 4.0](LICENSE-docs). Please credit the source as `AriadneNSD (https://github.com/reddiana/AriadneNSD)` |
| Font (`AriadneNSD Mono`, the subset of D2Coding in `src/packages/fonts`, in the Claude skill and embedded in `.ns.svg` files) | [SIL Open Font License 1.1](src/packages/fonts/assets/OFL.txt). Copyright (c) 2015, NAVER Corporation |
| Logo (image files of the logo and the wordmark)                                   | Not licensed. It may be used only to refer to this project                                   |
| Name (`AriadneNSD`)                                                               | Not licensed. You may not give this name to a product you build from it. You may use it to say that you used AriadneNSD |

The licenses above grant rights to use the code, the writing and the font only. They do not grant any right to use the name or the logo.

Diagrams you draw with AriadneNSD are yours. We claim no rights to them. The font inside the file puts no conditions on your diagram. If you adapt one of our examples, any part kept from the example stays under CC BY 4.0.

Some material in the repository belongs to others. Our licenses do not apply to it:

- The photo the logo is based on: Emile Gilliéron's reproduction of "Ladies in Blue", released under CC0 by the Metropolitan Museum of Art.
- The music in the YouTube Shorts video (`diary/assets/2026-12-10-youtube-darn-thing-bgm.mp4`): "Amazing Plan" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0. The closing sound "Magic Chime" is from the YouTube Audio Library.
- The ASCII flowchart "Does the Darn Thing work?" in that video and in the script that records it (`src/apps/web/promo/`): a widely shared old joke whose author is unknown. It is shown unchanged.
- The sample font pieces in some mockup and spike pages (Pretendard and the other font candidates, each under its own SIL Open Font License 1.1), noted at the bottom of each page.
