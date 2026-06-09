import { useState, type FormEvent } from "react";
import type { BowType } from "../domain/types";

export interface SessionFormValues {
  distanceMeters: number;
  bowType: BowType;
  arrowsPerEnd: number;
  notes: string;
}

interface SessionFormProps {
  onCreate: (values: SessionFormValues) => void;
}

const bowTypeOptions: Array<{ value: BowType; label: string }> = [
  { value: "recurve", label: "Recurve" },
  { value: "compound", label: "Compound" },
  { value: "traditional", label: "Traditional" }
];

function clampArrowsPerEnd(value: number): number {
  if (!Number.isFinite(value)) {
    return 1;
  }

  return Math.min(6, Math.max(1, Math.trunc(value)));
}

export function SessionForm({ onCreate }: SessionFormProps) {
  const [distanceMeters, setDistanceMeters] = useState(18);
  const [bowType, setBowType] = useState<BowType>("recurve");
  const [arrowsPerEnd, setArrowsPerEnd] = useState(6);
  const [notes, setNotes] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextArrowsPerEnd = clampArrowsPerEnd(arrowsPerEnd);

    if (nextArrowsPerEnd !== arrowsPerEnd) {
      setArrowsPerEnd(nextArrowsPerEnd);
    }

    onCreate({
      distanceMeters,
      bowType,
      arrowsPerEnd: nextArrowsPerEnd,
      notes
    });
  }

  return (
    <form className="panel formGrid" onSubmit={handleSubmit}>
      <h2>New session</h2>

      <label className="field">
        Distance
        <input
          type="number"
          min="1"
          max="100"
          inputMode="numeric"
          value={distanceMeters}
          onChange={(event) => {
            const nextValue = Number(event.target.value);
            setDistanceMeters(Number.isFinite(nextValue) ? nextValue : 1);
          }}
        />
      </label>

      <label className="field">
        Bow type
        <select value={bowType} onChange={(event) => setBowType(event.target.value as BowType)}>
          {bowTypeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Arrows per end
        <input
          type="number"
          min="1"
          max="6"
          inputMode="numeric"
          value={arrowsPerEnd}
          onChange={(event) => {
            setArrowsPerEnd(clampArrowsPerEnd(Number(event.target.value)));
          }}
        />
      </label>

      <label className="field field--full">
        Notes
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Optional training notes"
        />
      </label>

      <button type="submit" className="primaryButton">
        Start training
      </button>
    </form>
  );
}
