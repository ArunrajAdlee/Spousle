import { useState } from "react";

export default function ScoreInput({ game, onSave }) {
  const s = game.scoring;
  const [value, setValue] = useState("");
  const skip = (
    <button className="ghost" onClick={() => onSave({ skip: true })}>
      Skip
    </button>
  );

  if (s.type === "choice") {
    return (
      <div className="options">
        {s.options.map((opt) => (
          <button key={opt} onClick={() => onSave({ score: opt })}>
            {opt}
          </button>
        ))}
        {skip}
      </div>
    );
  }

  return (
    <form
      className="options"
      onSubmit={(e) => {
        e.preventDefault();
        if (value !== "") onSave({ score: Number(value) });
      }}
    >
      <input
        type="number"
        inputMode="numeric"
        min={s.min}
        max={s.max}
        required
        placeholder={`${s.min ?? ""}–${s.max ?? ""}`}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit">Save</button>
      {skip}
    </form>
  );
}
