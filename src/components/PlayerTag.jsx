import { colorClass } from "../scoring";
import { usePlayer } from "../players";
import Avatar from "./Avatar";

// Picture + name. The gap comes from CSS (not a space) so it's the same for both players.
export default function PlayerTag({ id }) {
  const p = usePlayer(id);
  return (
    <span className={`player-tag ${colorClass(id)}`}>
      <Avatar id={id} />
      <span className="player-name">{p.name}</span>
    </span>
  );
}
