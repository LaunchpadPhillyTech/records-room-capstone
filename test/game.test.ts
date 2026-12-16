import { describe, expect, it } from 'vitest';
import { loadRooms, look, move, openRecordsRoom, safePath, startGame, take } from '../src/game.js';

const rooms = loadRooms();

describe('records room game', () => {
  it('wins only with the keycard, in the hallway', () => {
    const id = startGame();
    move(rooms, id, 'north');
    expect(() => openRecordsRoom(id)).toThrow(/keycard/);
    move(rooms, id, 'east');
    take(rooms, id, 'keycard');
    move(rooms, id, 'west');
    expect(openRecordsRoom(id)).toMatch(/Mission complete/);
  });
  it('keeps two players apart', () => {
    const a = startGame(), b = startGame();
    move(rooms, a, 'north');
    expect(look(rooms, b)).toMatch(/lobby/);
  });
  it('refuses unknown game IDs and bad moves', () => {
    expect(() => look(rooms, 'nope')).toThrow(/start_game/);
    expect(() => move(rooms, startGame(), 'west')).toThrow(/cannot go/);
  });
  it('never reads outside the game folder', () => {
    expect(() => safePath('../package.json')).toThrow(/outside/);
    expect(() => safePath('/etc/passwd')).toThrow(/outside/);
    expect(safePath('rooms.json')).toMatch(/rooms\.json$/);
  });
});
