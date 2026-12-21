import { GameSortPicker, sortGames, useGameSort } from "../gameSort";

export default function Games({ counts }) {
  const [sort, setSort] = useGameSort("library");
  return (
    <>
      <div className="library-sort">
        <GameSortPicker sort={sort} onChange={setSort} />
      </div>
      <div className="library">
        {sortGames(sort, counts).map((g) => (
          <a key={g.id} className="game-link" href={g.url} target="_blank" rel="noopener noreferrer">
            <span className="game-name">{g.name}</span>
            {sort === "played" ? (
              <span className="game-plays muted small">
                {counts[g.id] ? `${counts[g.id]} played` : "not played"}
              </span>
            ) : (
              <span className="game-arrow">↗</span>
            )}
          </a>
        ))}
      </div>
    </>
  );
}
