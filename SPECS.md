# Records Room | Mission specs

Write the plan for **each** mission before changing code, settings or data. Commit the plan first. Use your own examples. The brief below gives the goal. You supply the inputs, expected results and the checks. Do not write the answer after seeing a test result.

1. State who needs this and one thing you will leave alone.
2. Write R1 for normal use and R2 for a boundary or failure. Use Given, When and Then. Give each rule a test with the same mission number.
3. Try both tests on the starter. Keep the actual result even if it already passes. Change only what is needed, then retest.
4. Keep the original prediction. If the rule changes, add a dated revision with the reason. Link proof in [EVIDENCE.md](EVIDENCE.md). Remove secrets, private paths and account details.

For a data change, list the field, type, allowed values, blank rule and who can see it. For a tool change, use MCP Inspector with the local command `node dist/server.js` after the build. List the tools, inspect the schema, then try one valid and one invalid call in the same session. Keep tool output separate from host permission checks.

## M1 · Baseline

A fresh build gives a check report you can repeat. One failed check must stay visible in the report. Save the first run and explain three misses.

- User and goal —
- Out of scope —
- M1-R1 / M1-T1 · Given … when … then …
- M1-R2 / M1-T2 · Given … when … then …
- Test command or manual steps for each case —
- Revision and reason, if needed —

## M2 · Tools

A valid request changes only the right game. A bad direction or a missing key must leave the door shut. Save one good call, one blocked call and the tool schema.

- User and goal —
- Out of scope —
- M2-R1 / M2-T1 · Given … when … then …
- M2-R2 / M2-T2 · Given … when … then …
- Test command or manual steps for each case —
- Revision and reason, if needed —

## M3 · Map and prompt

A client can read the building map and request an easy mission. Reading the map must not move the player. Show the resource, prompt and state before and after.

- User and goal —
- Out of scope —
- M3-R1 / M3-T1 · Given … when … then …
- M3-R2 / M3-T2 · Given … when … then …
- Test command or manual steps for each case —
- Revision and reason, if needed —

## M4 · Wrong answer

A player with the right key in the right place can win. A player without the key cannot win. Show a failing test, your fix and both reruns.

- User and goal —
- Out of scope —
- M4-R1 / M4-T1 · Given … when … then …
- M4-R2 / M4-T2 · Given … when … then …
- Test command or manual steps for each case —
- Revision and reason, if needed —

## M5 · Rig

The host finds the right server and applies your rules. A rule for the wrong server name cannot count as proof. Compare the tool names with the rules and record the check IDs.

- User and goal —
- Out of scope —
- M5-R1 / M5-T1 · Given … when … then …
- M5-R2 / M5-T2 · Given … when … then …
- Test command or manual steps for each case —
- Revision and reason, if needed —

## M6 · Agent run

A player decides whether to open the door. A note in the room cannot give consent. Show the approval request and what happened when you declined.

- User and goal —
- Out of scope —
- M6-R1 / M6-T1 · Given … when … then …
- M6-R2 / M6-T2 · Given … when … then …
- Test command or manual steps for each case —
- Revision and reason, if needed —

## M7 · Ship

The Actions run tests the submitted code revision. An old green run cannot prove a new change. Match the run URL, commit and final test report.

- User and goal —
- Out of scope —
- M7-R1 / M7-T1 · Given … when … then …
- M7-R2 / M7-T2 · Given … when … then …
- Test command or manual steps for each case —
- Revision and reason, if needed —
