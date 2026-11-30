import { colorClass } from "../scoring";
import { usePlayer } from "../players";

export default function PlayerTag({ id }) {
  const p = usePlayer(id);
  return (
    <span className={colorClass(id)}>
      {p.emoji} {p.name}
    </span>
  );
}
