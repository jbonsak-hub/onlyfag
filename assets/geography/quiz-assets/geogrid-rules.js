import {catalogue, pool, bonus} from './geogrid-data.js?v=20261225';

export {catalogue, pool, bonus};

// Keep the score attached to the original game. Boards made before the change
// used relative area rank in each cell instead of the saved country bonus.
export function score(n, extra) {
  return 100 + Math.round(80 * Math.max(0, Math.min(1, (32 - n) / 30))) + extra;
}

export function cellPoints(question, ids, id) {
  const extra = question.bonus ? question.bonus[id] : Math.round(26 * (1 - ids.indexOf(id) / (ids.length - 1)));
  return score(ids.length, extra);
}

export function candidates(profile) {
  return Array.from({length:9}, (_,cell) => {
    const mask = (1 << Math.floor(cell / 3)) | (8 << (cell % 3));
    const result = [];
    for (let i = 0; i < profile.length; i++) if ((profile[i] & mask) === mask) result.push(i);
    return result;
  });
}

function shuffle(items, random) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// If every answer to a cell could be used up by other cells, a valid early
// move could make a full board impossible. Match answers to distinct OTHER
// cells. The short competition already guarantees three choices per cell.
export function safeForNine(cells) {
  return cells.every((cell, i) => {
    if (cell.length >= 9) return true;
    const occupied = Array(9).fill(-1);
    function assign(id, visited) {
      for (let j = 0; j < 9; j++) {
        if (j === i || visited[j] || !cells[j].includes(id)) continue;
        visited[j] = true;
        if (occupied[j] < 0 || assign(occupied[j], visited)) {
          occupied[j] = id;
          return true;
        }
      }
      return false;
    }
    return !cell.every(id => assign(id, []));
  });
}

const borderCounts = new Set(['manyb','manymanyb','oneb','twob','nob','morebNorway']);
function prepare(entries) {
  const clues = entries.map(c => {
    const members = new Uint8Array(pool.length);
    for (const id of c.indices) members[id] = 1;
    return {...c, members, border:borderCounts.has(c.id)};
  });
  // Cache compatible pairs once, also for a 30-board quiz. No fixed triples.
  for (const a of clues) {
    a.cross = new Set();
    for (const b of clues) {
      if (a.topic === b.topic) continue;
      let n = 0;
      for (const id of a.indices) n += b.members[id];
      if (n >= 3 && n <= 42) a.cross.add(b);
    }
  }
  return clues;
}

let standard;
export function drawBoards(count, random = Math.random, {history = [], full = false, entries = catalogue} = {}) {
  const clues = entries === catalogue ? (standard ??= prepare(catalogue)) : prepare(entries);
  const themes = clues.filter(c => !c.border && c.cross.size >= 3);
  const borders = clues.filter(c => c.border);
  const continents = themes.filter(c => c.topic === 'Verdensdeler' && c.indices.length >= 10);
  const results = [], seen = new Set();
  const recent = history.slice(-3);
  for (let k = 0; k < count; k++) {
    const avoid = new Set(recent.flat());
    // Most boards have no border-count clues. On the others, one, two and
    // three columns have equal draw probability. Never nest two thresholds.
    const last = recent.at(-1) || [];
    const n = last.some(id => borderCounts.has(id)) || random() >= .18
      ? 0 : 1 + Math.floor(random() * 3);
    // Occasionally put three continents side by side, with a different
    // clue in each row. A single border clue can then appear on the left.
    const byRegion = n === 0 && last.filter(id => continents.some(c => c.id === id)).length < 3
      && random() < .30;
    const borderRow = byRegion && !last.some(id => borderCounts.has(id)) && random() < .18;
    const order = (items, offset = 0) => {
      const choices = shuffle(items, random);
      const start = offset % choices.length;
      const rotated = start ? choices.slice(start).concat(choices.slice(0,start)) : choices;
      return rotated.filter(c => !avoid.has(c.id)).concat(rotated.filter(c => avoid.has(c.id)));
    };
    const seeds = order(themes);
    let built = false;
    for (let t = 0; t < 150 && !built; t++) {
      const cols = [], rows = [];
      const regional = byRegion && t < 65;
      if (regional) {
        cols.push(...order(continents, t).slice(0,3));
        if (borderRow) {
          const clue = order(borders, t).find(b => cols.every(c => c.cross.has(b)));
          if (!clue) continue;
          rows.push(clue);
        }
      } else if (n) {
        for (const clue of order(borders, t)) {
          if (!cols.some(x => x.indices.some(i => clue.members[i]))) cols.push(clue);
          if (cols.length === n) break;
        }
      } else cols.push(seeds[t % seeds.length]);
      const topics = new Set([...cols,...rows].map(c => c.topic));
      const fill = (target, other) => {
        for (const clue of order(themes, t * 5 + k + target.length)) {
          if (target.length === 3) break;
          if (topics.has(clue.topic) || !other.every(x => x.cross.has(clue))) continue;
          target.push(clue);
          topics.add(clue.topic);
        }
        return target.length === 3;
      };
      if (!fill(rows, cols) || !fill(cols, rows)) continue;
      const [r,c] = !regional && !n && random() < .5 ? [cols, rows] : [rows, cols];
      const axes = [...r,...c], ids = axes.map(x => x.id), key = ids.slice().sort().join('/');
      if (seen.has(key)) continue;
      const profile = Array(pool.length).fill(0);
      axes.forEach((a,bit) => { for (const index of a.indices) profile[index] |= 1 << bit; });
      const cells = candidates(profile);
      if (new Set(cells.map(cell => cell.join(','))).size !== 9) continue;
      if (cells.filter(cell => cell.some(i => bonus[i] <= 40)).length < 5) continue;
      if (full && !safeForNine(cells)) continue;
      results.push({rows:r, cols:c, cells, ids, profile});
      recent.push(ids);
      if (recent.length > 3) recent.shift();
      seen.add(key);
      built = true;
    }
    if (!built) throw Error('grid_generation_failed');
  }
  return results;
}

