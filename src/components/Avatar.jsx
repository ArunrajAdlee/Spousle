import { usePlayer } from "../players";

// A player's picture, or their emoji if they don't have one.
export default function Avatar({ id, size = "" }) {
  const p = usePlayer(id);
  if (!p.avatar) return <span className={`avatar-emoji ${size}`}>{p.emoji}</span>;
  return <img className={`avatar ${size}`} src={p.avatar} alt="" draggable="false" />;
}
