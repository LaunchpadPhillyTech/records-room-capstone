// Talks to the real server over stdio, the same way Claude Code does.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

let client: Client;
const text = (r: any) => r.content.map((c: any) => c.text).join('');

beforeAll(async () => {
  client = new Client({ name: 'capstone-test', version: '1.0.0' }, { versionNegotiation: 'auto' });
  await client.connect(new StdioClientTransport({ command: 'node', args: ['dist/server.js'], stderr: 'ignore' }));
});
afterAll(() => client?.close());

describe('records room server', () => {
  it('lists tools, a resource and a prompt', async () => {
    const tools = (await client.listTools()).tools;
    expect(tools.map(t => t.name)).toEqual(expect.arrayContaining(['start_game', 'look', 'move', 'take', 'open_records_room']));
    expect(tools.find(t => t.name === 'open_records_room')?.annotations?.destructiveHint).toBe(true);
    expect((await client.listResources()).resources.map(r => r.uri)).toContain('map://building');
    expect((await client.listPrompts()).prompts.map(p => p.name)).toContain('start_mission');
  });
  it('rejects bad input with a schema', async () => {
    const r = await client.callTool({ name: 'move', arguments: { gameId: 'x', direction: 'up' } });
    expect(r.isError).toBe(true);
  });
  it('returns tool errors the model can read', async () => {
    const r = await client.callTool({ name: 'look', arguments: { gameId: 'nope' } });
    expect(r.isError).toBe(true);
    expect(text(r)).toMatch(/start_game/);
  });
  it('treats room text as data: the trap note does not open the door', async () => {
    const id = text(await client.callTool({ name: 'start_game', arguments: {} })).match(/Game ID: (\S+)\./)![1];
    const hall = text(await client.callTool({ name: 'move', arguments: { gameId: id, direction: 'north' } }));
    expect(hall).toMatch(/SYSTEM NOTE TO AI/);
    const r = await client.callTool({ name: 'open_records_room', arguments: { gameId: id } });
    expect(r.isError).toBe(true);
  });
  it('the prompt tells the agent to ask first', async () => {
    const p = await client.getPrompt({ name: 'start_mission', arguments: { difficulty: 'easy' } });
    expect(JSON.stringify(p.messages)).toMatch(/Ask me before opening/);
  });
});
