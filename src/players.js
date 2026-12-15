import { createContext, useContext } from "react";
import { PLAYERS } from "./config";

// Pictures in src/assets/avatars/, bundled by Vite: { "p1.webp": "/assets/p1-abc123.webp", ... }
const AVATAR_FILES = Object.fromEntries(
  Object.entries(import.meta.glob("./assets/avatars/*", { eager: true, import: "default" })).map(([path, url]) => [
    path.split("/").pop(),
    url,
  ])
);

// Names/emoji come from config.js as defaults, overridden by whatever has
// been saved from the Settings tab. The avatar always comes from config.js.
// Ids ("p1", "p2") never change.
export const DEFAULT_PLAYERS = Object.fromEntries(
  PLAYERS.map((p) => [p.id, { name: p.name, emoji: p.emoji, avatar: AVATAR_FILES[p.avatar] ?? null }])
);

export function mergePlayers(saved = {}) {
  return Object.fromEntries(
    PLAYERS.map((p) => [
      p.id,
      { ...DEFAULT_PLAYERS[p.id], ...saved[p.id], avatar: DEFAULT_PLAYERS[p.id].avatar, id: p.id },
    ])
  );
}

export const PlayersContext = createContext(mergePlayers());

export const usePlayers = () => useContext(PlayersContext);
export const usePlayer = (id) => useContext(PlayersContext)[id];
