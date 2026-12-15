import { colorClass } from "../scoring";
import { usePlayers } from "../players";
import Avatar from "./Avatar";

export default function PlayerPicker({ onPick }) {
  const players = Object.values(usePlayers());
  return (
    <div className="picker">
      <h1>Spousle</h1>
      <p className="muted">Who's playing on this device?</p>
      {players.map((p) => (
        <button key={p.id} className={`big ${colorClass(p.id)}-bg`} onClick={() => onPick(p.id)}>
          <Avatar id={p.id} size="lg" /> {p.name}
        </button>
      ))}
      <p className="muted small">You can change the names in Settings after picking.</p>
    </div>
  );
}
