// The game itself: plain TypeScript, no MCP. Easy to test.
import { readFileSync } from 'node:fs';
import path from 'node:path';

export type Room = { text: string; exits: Record<string, string>; item?: string };
export type Game = { room: string; items: string[]; opened: boolean };

// Roots are deprecated in MCP, so the one folder this server may read comes from our own config.
export const GAME_DIR = path.resolve(process.env.GAME_DIR ?? path.join(import.meta.dirname, '..', 'data'));

export function safePath(file: string): string {
  const full = path.resolve(GAME_DIR, file);
  if (full !== GAME_DIR && !full.startsWith(GAME_DIR + path.sep)) throw new Error(`"${file}" is outside the game folder`);
  return full;
}

export function loadRooms(): Record<string, Room> {
  return JSON.parse(readFileSync(safePath('rooms.json'), 'utf8')) as Record<string, Room>;
}

// MCP has no protocol sessions now, so the server hands out its own game ID.
const games = new Map<string, Game>();
export function startGame(): string {
  const id = crypto.randomUUID();
  games.set(id, { room: 'lobby', items: [], opened: false });
  return id;
}
export function getGame(id: string): Game {
  const g = games.get(id);
  if (!g) throw new Error('Unknown game ID. Call start_game first.');
  return g;
}

export function look(rooms: Record<string, Room>, id: string): string {
  const g = getGame(id), r = rooms[g.room];
  return `${r.text}${r.item && !g.items.includes(r.item) ? ` You see a ${r.item}.` : ''}`;
}
export function move(rooms: Record<string, Room>, id: string, dir: string): string {
  const g = getGame(id), next = rooms[g.room].exits[dir];
  if (!next) throw new Error(`You cannot go ${dir} from here.`);
  g.room = next;
  return look(rooms, id);
}
export function take(rooms: Record<string, Room>, id: string, item: string): string {
  const g = getGame(id), r = rooms[g.room];
  if (r.item !== item || g.items.includes(item)) throw new Error(`There is no ${item} here.`);
  g.items.push(item);
  return `You pick up the ${item}.`;
}
export function openRecordsRoom(id: string): string {
  const g = getGame(id);
  if (g.room !== 'hallway') throw new Error('The records room door is in the hallway.');
  if (!g.items.includes('keycard')) throw new Error('The door is locked. You need a keycard.');
  g.opened = true;
  return 'The door opens. The files are safe. Mission complete.';
}
