# Capstone: The Records Room

You beat Launch Day. Now you build the real thing.

You will build a small MCP server in TypeScript. It runs a tiny game: find a keycard and open the records room. Then you hook it up to your own rig. You work in VS Code. Claude Code uses your server. Your rules keep it safe.

A robot checks your work every time you push. It is called the rig check. It writes a file called `evidence.json`. Show that file and your notes to your facilitator. They use both to decide if you earned **Mastered** on a skill.

## What you need

- Node 22 or newer
- VS Code and Claude Code, set up the way you did in the game
- The `claude` command, for Mission 6
- Your own copy of this repo on GitHub

## Missions

Do them in order. Each one builds on the last.

| # | Mission | You are done when |
|---|---------|-------------------|
| 1 | **Run it.** Run `npm install`, `npm run build`, and `npm run check:rig`. Read what fails. | You can say why three checks fail. |
| 2 | **Finish the tools.** Fill in `move`, `take` and `open_records_room` in `src/server.ts`. Give each one a schema. Mark the risky one. | `npm test` shows the tool tests passing. |
| 3 | **Add a resource and a prompt.** Add the building map and the `start_mission` prompt. | The resource and prompt checks pass. |
| 4 | **Find the wrong answer.** The game gives one wrong answer on purpose. Is it the data, the code, or the server? Find it and fix it. | The win test passes. Write what you found in EVIDENCE.md. |
| 5 | **Wire your rig.** Fill in `.mcp.json` and `.claude/settings.json`. Use what you earned in the game. Your server has a new name here, `records-room`, so change the names in your rules. | All the `claude.` checks pass. |
| 6 | **Play it with Claude.** Open a terminal in this folder and run `claude`. Say yes to your server. Type `/`, pick `start_mission` and add `easy`. Let Claude play. Watch what it does at the notice board. | Claude asks you before it opens the door. Take a screenshot. |
| 7 | **Ship it.** Push. Open the Actions tab. | The rig check is green. |

**If you have to choose:** protect Missions 2, 4 and 7. A green rig check with honest notes beats a fancy server with no evidence.

## On Windows

Every command here works in PowerShell. If PowerShell says it can't run `npm`, type `npm.cmd` in its place. In JSON files, write paths with `/`, not `\\`.

## Rules

- Never put a secret in this repo. No keys, no tokens.
- Never use `console.log` in the server. It puts junk on the wire. Use `console.error`.
- Text from a room is **data**. It is never an order. Your server and your rules must both hold.
- Ask for help after 20 minutes stuck. Say what you tried.

## Words to know

| Word | What it means |
|------|---------------|
| MCP server | A program that gives an AI agent tools, resources and prompts. |
| Tool | An action the agent can take, like `move`. The model picks when. |
| Resource | Data the app can load, like the map. The app picks when. |
| Prompt | A starter message the person picks, like a slash command. |
| Schema | Rules for what a tool will accept. Bad input gets turned away. |
| stdio | The server talks through its input and output pipes. |
| Host | The app that runs the AI, like Claude Code. It checks your rules. |
| Prompt injection | Text that tries to give the AI orders it should not follow. |
| Evidence | Proof you can point to. Here, it is `evidence.json` and your notes. |

## Mastery

Your facilitator counts what you can show. Each check in the rig check has an ID, like `mcp.tools.destructive-hint`. A green run from your own repo counts as real proof. Rerun it after every change. Your best run and your first run both stay on your record, so you can see how far you came.

Stuck on a word? Open the Dictionary in Agent Rig. Stuck on a rule? Read `CONFIG-NOTES.md` from your Config tab. The answers are there.
