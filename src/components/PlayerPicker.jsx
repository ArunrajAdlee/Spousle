import { PLAYERS } from "../config";
import { colorClass } from "../scoring";

export default function PlayerPicker({ onPick }) {
  return (
    <div className="picker">
      <h1>Spousle</h1>
      <p className="muted">Who's playing on this device?</p>
      {PLAYERS.map((p) => (
        <button key={p.id} className={`big ${colorClass(p.id)}-bg`} onClick={() => onPick(p.id)}>
          {p.emoji} {p.name}
        </button>
      ))}
    </div>
  );
}
