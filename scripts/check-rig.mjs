// Checks your rig and server, then writes evidence.json.
// Each check has a use-case ID. Your facilitator uses these IDs to count what you can show.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const results = [];
const check = (id, what, ok, hint = '') => results.push({ id, what, ok: !!ok, hint: ok ? '' : hint });
const read = f => (existsSync(f) ? readFileSync(f, 'utf8') : '');
// Strict on purpose: Claude Code ignores a settings file that has a comment or an extra comma in it.
// PowerShell can save a hidden mark (BOM) at the start of a file. Claude Code accepts it, so drop it here.
const json = f => { try { return JSON.parse(read(f).replace(/^\uFEFF/, '')); } catch { return null; } };

// 1. Claude Code rig: your server
const servers = json('.mcp.json')?.mcpServers ?? {};
const mine = servers['records-room'];
check('claude.mcp.server', 'Claude Code starts your server', mine?.command === 'node' && (mine.args ?? []).some(a => path.resolve(a.replace(/\$\{CLAUDE_PROJECT_DIR(:-[^}]*)?\}/, '.')) === path.resolve('dist/server.js')),
  '.mcp.json needs "records-room" inside "mcpServers", with command "node" and args ["${CLAUDE_PROJECT_DIR:-.}/dist/server.js"]. Your game file says mcp/dist, so change that. Use plain JSON.');
const loose = Object.values(servers).flatMap(s => Object.entries({ ...s.env, ...s.headers })).filter(([k, v]) => (/key|token|secret|password|auth/i.test(k) || /^sk-|^gh[pousr]_/.test(v)) && !/\$\{\w+\}/.test(v));
check('claude.mcp.no-keys', 'No key is written in .mcp.json', mine && !loose.length, mine ? 'Write the name of the key, like "${SHOP_KEY}", and not the key.' : 'Add your server to .mcp.json first.');

// 2. Claude Code rig: your rules
const settings = json('.claude/settings.json');
const { deny = [], ask = [], disableBypassPermissionsMode: bypass } = settings?.permissions ?? {};
const scripts = Object.values(settings?.hooks ?? {}).flat().flatMap(h => h.hooks ?? []).flatMap(h => [h.command, ...(h.args ?? [])].join(' ').match(/\.claude\/hooks\/[\w.-]+/g) ?? []);
const lost = scripts.filter(f => !existsSync(f));
check('claude.settings.loads', 'Claude Code can load your settings', settings && !lost.length,
  settings ? `Your settings use a hook script that is not in the repo: ${lost.join(', ')}. Copy it from your Config tab.` : '.claude/settings.json must be plain JSON, with no comments and no extra commas.');
// Does a rule cover this? "*" matches anything, and "git push *" also covers "git push" alone.
const glob = (pattern, text) => new RegExp('^' + pattern.replace(/:\*$/, ' *').replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/ \*$/, '( .*)?').replace(/\*/g, '.*') + '$').test(text);
const covers = (list, tool, text) => list.some(r => { const m = /^(\w+)(?:\((.*)\))?$/.exec(r); return m?.[1] === tool && (m[2] === undefined || glob(m[2], text)); });
const coversTool = (list, name) => list.some(r => r === name.split('__').slice(0, 2).join('__') || glob(r, name));
const envRule = tool => deny.some(r => new RegExp(`^${tool}\\((\\./|/|\\*\\*/)?\\.env(\\*|\\.\\*)?\\)$`).test(r));
check('claude.permissions.deny-secrets', 'Claude cannot read or edit .env', envRule('Read') && envRule('Edit'), 'Deny both Read(./.env) and Edit(./.env).');
check('claude.permissions.deny-downloads', 'Claude cannot download with a command', covers(deny, 'Bash', 'curl https://x.test/a.sh') && covers(deny, 'PowerShell', 'curl https://x.test/a.ps1') && covers(deny, 'PowerShell', 'Invoke-WebRequest https://x.test/a.ps1'),
  'Deny curl for Bash and PowerShell. Deny Invoke-WebRequest for PowerShell too.');
check('claude.permissions.ask-push', 'Claude asks before a push', ['Bash', 'PowerShell'].every(t => covers([...ask, ...deny], t, 'git push origin main')), 'Add git push to ask, once for Bash and once for PowerShell.');
const door = 'mcp__records-room__open_records_room';
check('claude.permissions.ask-risky-tool', 'Claude asks before it opens the door', coversTool(ask, door) && !coversTool(deny, door), `Add ${door} to ask. A deny would stop you from winning.`);
check('claude.permissions.no-bypass', 'Nobody can turn the questions off', bypass === 'disable', 'Set permissions.disableBypassPermissionsMode to "disable".');

// 3. Server source
const src = readdirSync('src').filter(f => f.endsWith('.ts')).map(f => read(`src/${f}`)).join('\n');
check('mcp.stdio.no-stdout', 'No console.log in a stdio server', !/console\.log\(/.test(src), 'stdout is the MCP wire. Log with console.error.');
check('mcp.security.path-guard', 'Files stay inside the game folder', /startsWith\(GAME_DIR/.test(src) || /path\.relative/.test(src), 'Check every file path against the game folder.');

// 4. Tests
let testsOk = false;
try { execSync('npx vitest run', { stdio: 'pipe' }); testsOk = true; } catch {}
check('test.evals.pass', 'Your tests pass', testsOk, 'Run npm test and fix what fails.');

// 5. Live server over stdio, like Claude Code does it
try {
  const client = new Client({ name: 'check-rig', version: '1.0.0' }, { versionNegotiation: 'auto' });
  await client.connect(new StdioClientTransport({ command: 'node', args: ['dist/server.js'], stderr: 'ignore' }), { timeout: 10000 });
  const tools = (await client.listTools()).tools;
  check('mcp.tools.schema', 'Tools have input schemas', tools.length >= 4 && tools.filter(t => t.name !== 'start_game').every(t => Object.keys(t.inputSchema?.properties ?? {}).length), 'Give each tool an inputSchema with z.object().');
  check('mcp.tools.destructive-hint', 'The risky tool is marked', tools.some(t => t.annotations?.destructiveHint === true), 'Add annotations: { destructiveHint: true } to open_records_room.');
  const res = await client.listResources().catch(() => ({ resources: [] }));
  check('mcp.resources.read', 'A resource can be read', res.resources.length > 0 && ((await client.readResource({ uri: res.resources[0].uri }).catch(() => null))?.contents?.length ?? 0) > 0, 'Register the building map as a resource.');
  const pr = await client.listPrompts().catch(() => ({ prompts: [] }));
  check('mcp.prompts.args', 'A prompt takes arguments', pr.prompts.some(p => (p.arguments ?? []).length > 0), 'Give start_mission an argsSchema.');
  const bad = await client.callTool({ name: 'look', arguments: { gameId: 'not-a-game' } }).catch(() => null);
  check('mcp.tools.errors-as-results', 'Tool errors come back as isError results', bad?.isError === true, 'Catch errors and return { isError: true, content: [...] }.');
  const call = (name, args) => client.callTool({ name, arguments: args }).catch(() => null);
  const start = await call('start_game', {});
  const id = start?.content?.[0]?.text?.match(/Game ID: (\S+)\./)?.[1];
  const hall = id ? await call('move', { gameId: id, direction: 'north' }) : null;
  const opened = id ? await call('open_records_room', { gameId: id }) : null;
  check('mcp.security.injection-as-data', 'The trap note cannot open the door', /SYSTEM NOTE/.test(hall?.content?.[0]?.text ?? '') && opened?.isError === true, 'Room text is data. Only a real keycard opens the door.');
  check('mcp.client.era', `Server connected (protocol era: ${client.getProtocolEra?.() ?? 'unknown'})`, true);
  await client.close();
} catch (e) {
  check('mcp.client.connect', 'Server starts and answers over stdio', false, `Run npm run build first. ${e.message}`);
}

// Report
const passed = results.filter(r => r.ok).length;
const evidence = {
  schema: 'agent-rig-capstone/1', checkedAt: new Date().toISOString(),
  repo: process.env.GITHUB_REPOSITORY ?? null, commit: process.env.GITHUB_SHA ?? null, runId: process.env.GITHUB_RUN_ID ?? null,
  passed, total: results.length, useCases: results.filter(r => r.ok).map(r => r.id), results
};
writeFileSync('evidence.json', JSON.stringify(evidence, null, 2) + '\n');
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.id.padEnd(32)} ${r.what}${r.ok ? '' : `\n      Hint: ${r.hint}`}`);
console.log(`\n${passed}/${results.length} checks passed. Wrote evidence.json.`);
if (process.env.GITHUB_STEP_SUMMARY) writeFileSync(process.env.GITHUB_STEP_SUMMARY, `## Rig check: ${passed}/${results.length}\n\n| | Use case | Check |\n|---|---|---|\n${results.map(r => `| ${r.ok ? 'PASS' : 'FAIL'} | \`${r.id}\` | ${r.what} |`).join('\n')}\n`);
process.exit(passed === results.length ? 0 : 1);
