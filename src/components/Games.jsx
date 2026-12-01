import { GAMES } from "../config";

export default function Games() {
  return (
    <div className="library">
      {GAMES.map((g) => (
        <a key={g.id} className="game-link" href={g.url} target="_blank" rel="noopener noreferrer">
          <span className="game-name">{g.name}</span>
          <span className="game-arrow">↗</span>
        </a>
      ))}
    </div>
  );
}
