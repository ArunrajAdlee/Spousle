import { useState } from "react";
import { GAMES } from "./config";
import { outcome } from "./versus";

export const GAME_SORTS = [
  ["name", "A–Z"],
  ["added", "Recently added"],
  ["played", "Most played"],
];

// How many times each game has been played (decided in a match), across all sessions.
export function playCounts(sessions) {
  const counts = Object.fromEntries(GAMES.map((g) => [g.id, 0]));
  for (const s of sessions) {
    for (const [id, r] of Object.entries(s.results ?? {})) {
      if (id in counts && outcome(r) != null) counts[id]++;
    }
  }
  return counts;
}

const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" });

export function sortGames(sort, counts) {
  const games = [...GAMES];
  if (sort === "added") return games.sort((a, b) => b.added - a.added);
  if (sort === "played") return games.sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0) || byName(a, b));
  return games.sort(byName);
}

// A sort choice remembered on this device, per screen.
export function useGameSort(key) {
  const storageKey = `spousle-sort-${key}`;
  const [sort, setSort] = useState(() => {
    const saved = localStorage.getItem(storageKey);
    return GAME_SORTS.some(([v]) => v === saved) ? saved : "name";
  });
  const choose = (v) => {
    localStorage.setItem(storageKey, v);
    setSort(v);
  };
  return [sort, choose];
}

export function GameSortPicker({ sort, onChange }) {
  return (
    <div className="segmented sort-picker" role="group" aria-label="Sort games">
      {GAME_SORTS.map(([v, label]) => (
        <button key={v} className={sort === v ? "selected" : ""} onClick={() => sort !== v && onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  );
}
