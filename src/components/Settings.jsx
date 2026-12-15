import { useEffect, useState } from "react";
import { colorClass } from "../scoring";
import { usePlayers } from "../players";
import Avatar from "./Avatar";
import { THEMES, useTheme } from "../theme";

function ThemePicker() {
  const [theme, setTheme] = useTheme();
  return (
    <section className="card settings">
      <h2>Theme</h2>
      <div className="segmented">
        {THEMES.map(([t, label]) => (
          <button key={t} className={theme === t ? "selected" : ""} onClick={() => setTheme(t)}>
            {label}
          </button>
        ))}
      </div>
      <p className="muted small">Just for this device. Auto follows your phone or computer's light/dark setting.</p>
    </section>
  );
}

export default function Settings({ onSave }) {
  const players = usePlayers();
  const [draft, setDraft] = useState(players);
  const [status, setStatus] = useState("");

  // Pick up changes made on the other phone.
  useEffect(() => setDraft(players), [players]);

  const update = (id, field, value) => {
    setStatus("");
    setDraft((d) => ({ ...d, [id]: { ...d[id], [field]: value } }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const clean = Object.fromEntries(
      Object.values(draft).map((p) => [
        p.id,
        { name: p.name.trim() || players[p.id].name, emoji: p.emoji.trim() || players[p.id].emoji },
      ]),
    );
    setStatus("Saving…");
    try {
      await onSave(clean);
      setStatus("Saved ✓");
    } catch (err) {
      setStatus(`Couldn't save: ${err.message}`);
    }
  };

  return (
    <>
      <ThemePicker />
      <form className="card settings" onSubmit={submit}>
        <h2>Players</h2>
        <div className="profiles">
          {Object.values(draft).map((p) => (
            <div key={p.id} className={`profile ${colorClass(p.id)}`}>
              <div className="profile-pic">
                {p.avatar ? (
                  <Avatar id={p.id} size="xl" />
                ) : (
                  <input
                    className="profile-emoji"
                    aria-label="Emoji"
                    value={p.emoji}
                    maxLength={8}
                    onChange={(e) => update(p.id, "emoji", e.target.value)}
                  />
                )}
              </div>
              <input
                className="profile-name"
                aria-label="Name"
                value={p.name}
                maxLength={24}
                placeholder="Name"
                onChange={(e) => update(p.id, "name", e.target.value)}
              />
            </div>
          ))}
        </div>
        <div className="row">
          <span className="muted">{status}</span>
          <button type="submit" className="primary">
            Save
          </button>
        </div>
      </form>
    </>
  );
}
