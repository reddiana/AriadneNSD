# AriadneNSD Lite skill for Claude

Draw, read, explain and edit Nassi–Shneiderman diagrams (NS diagrams, structograms) with [AriadneNSD](https://ariadnensd.com/), a free NS diagram editor that runs in the browser.

Ask Claude to "explain quicksort as an NS diagram" or "draw this function as an NS diagram", and it gives you a **share link** (`https://ariadnensd.com/#ns1.u.…`) that opens the diagram in the browser. There you can edit it, save it as a `.ns.svg` file (an SVG picture that shows anywhere, with the diagram inside) or copy a shorter link.

You can also give Claude a share link, a `.ns.svg` file or the diagram's JSON and ask it to explain, review or change the diagram. Once installed, Claude uses the skill on its own when it fits.

## Lite and full

This is the lite AriadneNSD skill: instructions only, with no scripts. Claude writes the diagram as JSON and puts it in the link itself.

The full AriadneNSD skill adds a script that checks every diagram with the editor's own parser, saves `.ns.svg` files and makes the editor's short compressed links. It needs code execution. Install it from the AriadneNSD marketplace:

- **Claude Code:** `/plugin marketplace add reddiana/AriadneNSD`, then `/plugin install ariadne-nsd@ariadne-nsd`.
- **claude.ai:** in Plugins, choose Add › Add marketplace › Add from repository, enter `reddiana/AriadneNSD`, then add the AriadneNSD plugin.

## What it contains and what it runs

The plugin holds one skill, `ariadne-nsd-lite`. There are no scripts, hooks, agents, MCP servers or commands.

| File | What it is |
| --- | --- |
| `skills/ariadne-nsd-lite/SKILL.md` | Instructions for Claude |
| `skills/ariadne-nsd-lite/references/*.md` | The model JSON format, how code maps to blocks, editing recipes |
| `skills/ariadne-nsd-lite/LICENSE`, `NOTICE` | License (Apache-2.0) |

- **Code.** Where code execution is on, the instructions let Claude percent-encode the link with one line of standard Python or JavaScript, and decode a compressed link the user gives it with Python's `zlib`. Nothing else runs.
- **No network, no data collection.** The skill sends nothing anywhere. A share link keeps the whole diagram in the part after `#`, which browsers do not send to the server, so opening the link does not upload the diagram. The ariadnensd.com site counts visits with Cloudflare Web Analytics (no cookies, and it does not receive the part after `#`).

## Status

AriadneNSD is in beta (0.x). A link made now opens in later versions: when the file format changes, a converter turns an older diagram into the current format as it is opened. See the [roadmap](https://github.com/reddiana/AriadneNSD#roadmap).

## Support

Report problems and ask questions in [GitHub Issues](https://github.com/reddiana/AriadneNSD/issues). The editor's user manual is at <https://ariadnensd.com/manual/>.

## License

Apache-2.0.
