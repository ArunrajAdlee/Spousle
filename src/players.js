import { createContext, useContext } from "react";
import { PLAYERS } from "./config";

// Names/emoji come from config.js as defaults, overridden by whatever has
// been saved from the Settings tab. Ids ("p1", "p2") never change.
export const DEFAULT_PLAYERS = Object.fromEntries(PLAYERS.map((p) => [p.id, { name: p.name, emoji: p.emoji }]));

export function mergePlayers(saved = {}) {
  return Object.fromEntries(
    PLAYERS.map((p) => [p.id, { ...DEFAULT_PLAYERS[p.id], ...saved[p.id], id: p.id }])
  );
}

export const PlayersContext = createContext(mergePlayers());

export const usePlayers = () => useContext(PlayersContext);
export const usePlayer = (id) => useContext(PlayersContext)[id];
