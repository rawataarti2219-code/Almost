import { ArrowRight } from "lucide-react";
import { barriers } from "./data";
export default function Capture({
  capture,
  error,
}: {
  capture: React.FormEventHandler<HTMLFormElement>;
  error: string;
}) {
  return (
    <form className="panel narrow stack" onSubmit={capture}>
      <h3>What did you almost accomplish?</h3>
      <p>
        Saved in this browser only. Leave out names, passwords and sensitive
        details.
      </p>
      <label>
        My goal
        <textarea
          name="goal"
          rows={1}
          required
          maxLength={120}
          placeholder="Publish my first website"
        />
      </label>
      <label>
        Area (optional)
        <textarea
          name="area"
          rows={1}
          maxLength={50}
          placeholder="Technology, travel, art or any other field"
        />
      </label>
      <label>
        Last step I reached
        <textarea
          name="step"
          rows={1}
          required
          maxLength={120}
          placeholder="Connected my domain"
        />
      </label>
      <label>
        What got in the way?
        <select name="barrier" defaultValue="" required>
          <option disabled value="">
            Choose a barrier
          </option>
          {barriers.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </label>
      <label>
        What happened?
        <textarea
          rows={5}
          name="report"
          maxLength={1200}
          required
          placeholder="I uploaded my PDF and saw ‘Invalid file’."
        />
      </label>
      <label>
        What will you try next? (optional)
        <textarea
          name="next"
          rows={2}
          maxLength={300}
          placeholder="Check the domain settings"
        />
      </label>
      <button disabled={!!error} className="btn">
        Save journey <ArrowRight size={18} />
      </button>
    </form>
  );
}
