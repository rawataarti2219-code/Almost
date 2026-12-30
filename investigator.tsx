"use client";
import { useState } from "react";
import {
  choices,
  question,
  verify,
  type Journey,
  type Kind,
  type Finding,
} from "./inquiry";

export default function Investigator({
  report,
  onPlan,
}: {
  report: Journey;
  onPlan: (s: string) => boolean;
}) {
  const [kind, choose] = useState<Kind | "">("");
  const [detail, type] = useState("");
  const [result, show] = useState<Finding | null>(null);
  const [access, setAccess] = useState("");
  const [busy, wait] = useState(false);
  const [note, say] = useState("");
  const source = report.text + "\n" + detail.trim();
  const payload = {
    goal: report.goal || "",
    step: report.step,
    report: report.text,
    choice: kind ? choices[kind][0] : "",
    detail: detail.trim(),
  };
  function reset() {
    show(null);
    say("");
  }
  async function analyze() {
    reset();
    wait(true);
    try {
      const response = await fetch("/api/investigate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-almost-access": access.trim() },
        body: JSON.stringify(payload),
      });
      if (response.status === 403) return say("Check your private demo code or use the local suggestion above.");
      if (response.status === 503)
        return say("Gemini is disabled in this workspace. Local suggestions are available.");
      if (response.status === 401)
        return say(
          "Check your Gemini key and project permissions in Google AI Studio.",
        );
      if (response.status === 429)
        return say(
          "Request limit reached. Wait before retrying or check your Gemini quota.",
        );
      if (response.status === 404)
        return say(
          "No compatible model found. Set GEMINI_MODEL in .env.local to an available Gemini text model.",
        );
      if (response.status === 422)
        return say(
          "The evidence quote did not match your words. No conclusion displayed.",
        );
      if (!response.ok)
        return say(
          "No verified AI response. Check your connection or configuration and try later.",
        );
      const f = verify(await response.json(), source);
      if (f) show(f);
      else say("The quote could not be matched. No conclusion displayed.");
    } catch {
      say(
        "Could not reach the investigator. Local guidance is still available.",
      );
    } finally {
      wait(false);
    }
  }
  const index = result ? source.indexOf(result.quote) : -1;
  return (
    <details
      open
      className="my-4 rounded-xl border border-teal-200 bg-teal-50/50 p-4"
    >
      <summary className="cursor-pointer font-semibold">
        Investigate this journey · Local or Gemini
      </summary>
      <div className="mt-4 space-y-3">
        <small>Observed evidence · Your report</small>
        <p>“{report.text}”</p>
        <p>
          The cause is still open. A selected barrier alone cannot establish it.
        </p>
        <label>
          {question(report)}
          <select
            value={kind}
            disabled={busy}
            onChange={(e) => {
              choose(e.target.value as Kind | "");
              type("");
              reset();
            }}
          >
            <option value="">Choose what fits best</option>
            {(Object.keys(choices) as Kind[]).map((k) => (
              <option key={k} value={k}>
                {choices[k][0]}
              </option>
            ))}
          </select>
        </label>
        {kind && (
          <>
            <label>
              {choices[kind][1]}
              <textarea
                rows={3}
                maxLength={800}
                disabled={busy}
                value={detail}
                onChange={(e) => {
                  type(e.target.value);
                  reset();
                }}
                placeholder="Leave out names, contact details and sensitive information."
              />
            </label>
            <small>Local suggestion · Based on your choice</small>
            <p>{choices[kind][2]}</p>
            <details>
              <summary className="cursor-pointer font-semibold">
                Optional AI review · Gemini
              </summary>
              <p>
                Only the text below will be sent via this app to Google Gemini
                if you click Send. Use fictional details only. Free-tier content
                may be used to improve Google products. Paid usage can incur
                charges. Answers are temporary unless you save a next step.
              </p>
              {process.env.NODE_ENV === "production" && (
                <label>Private demo code
                  <input type="password" autoComplete="off" maxLength={128}
                    className="block w-full p-3 my-2 rounded-lg bg-slate-950 text-white border border-slate-600"
                    value={access} placeholder="Owner access only · never enter an API key"
                    onChange={e => setAccess(e.target.value)} />
                  <small>No code? Use the local suggestion above. The code stays between your browser and this server.</small>
                </label>
              )}
              <pre className="whitespace-pre-wrap break-words text-sm my-3">
                {Object.values(payload).join("\n")}
              </pre>
              <button
                type="button"
                className="btn"
                disabled={busy || detail.trim().length < 12 || (process.env.NODE_ENV === "production" && !access.trim())}
                onClick={analyze}
              >
                {busy ? "Checking evidence…" : "Send to Google Gemini"}
              </button>
              {detail.trim().length < 12 && (
                <p>Add at least 12 characters of detail first.</p>
              )}
            </details>
            {result && (
              <div className="rounded-lg bg-white p-4 space-y-2">
                <small>Exact quote · Report and follow-up</small>
                <p className="whitespace-pre-wrap">
                  {source.slice(0, index)}
                  <mark>{result.quote}</mark>
                  {source.slice(index + result.quote.length)}
                </p>
                <p>
                  <b>AI hypothesis · Untested</b> {result.hypothesis}
                </p>
                <p>
                  <b>Another possibility</b> {result.alternative}
                </p>
                <p>
                  <b>Check next</b> {result.question}
                </p>
                <p>
                  <b>Suggested action</b> {result.action}
                </p>
              </div>
            )}
            <button
              className="btn dark"
              type="button"
              disabled={busy}
              onClick={() => {
                if (onPlan(result?.action || choices[kind][2]))
                  say("Next step saved in this browser.");
              }}
            >
              Save {result ? "AI" : "local"} suggestion as next step
            </button>
          </>
        )}
        <p role="status">{note}</p>
      </div>
    </details>
  );
}
