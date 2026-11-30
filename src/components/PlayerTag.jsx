import { colorClass, player } from "../scoring";

export default function PlayerTag({ id }) {
  const p = player(id);
  return (
    <span className={colorClass(id)}>
      {p.emoji} {p.name}
    </span>
  );
}
