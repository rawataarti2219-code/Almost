import { useState } from "react";
import {
  ArrowRight,
  FileText,
  Download,
  Shuffle,
  CheckCircle2,
} from "lucide-react";
import { stats, download, type Report } from "./data";
type Arm = "A" | "B";
const copy = { A: "Upload document", B: "Upload a PDF under 2 MB" };
export function Impact({
  rows,
  open,
}: {
  rows: Report[];
  open: (r: Report) => void;
}) {
  const { arms, delta } = stats(rows);
  const trials = rows.filter((r) => r.mode === "Trial");
  return (
    <section className="stack">
      <div className="panel stack">
        <div className="line">
          <h3>Randomized trials</h3>
          <button
            className="btn ghost"
            disabled={!trials.length}
            onClick={() =>
              download(
                {
                  generated: new Date().toISOString(),
                  metric:
                    "Submitted / started, by randomly assigned version. Practice excluded.",
                  arms,
                  deltaPercentagePoints: delta,
                  runs: trials.map(
                    ({ id, date, variant, outcome, events }) => ({
                      id,
                      date,
                      variant,
                      outcome,
                      events,
                    }),
                  ),
                },
                "almost-impact",
              )
            }
          >
            <Download /> Export JSON
          </button>
        </div>
        <p>Submission rate by version · this browser only</p>
        {arms.map((a) => (
          <div key={a.variant}>
            <div className="line">
              <b>
                {a.variant} · {a.completed} of {a.total} submitted
              </b>
              <strong>{a.rate === null ? "—" : a.rate.toFixed(1) + "%"}</strong>
            </div>
            <div className="track">
              <div
                style={{
                  width: (a.rate || 0) + "%",
                  background: a.variant === "A" ? "var(--blue)" : "var(--mint)",
                }}
              />
            </div>
            <p>{a.errors} runs with an upload rejection</p>
          </div>
        ))}
        <h3>
          {delta === null
            ? "Waiting for starts in both groups"
            : (delta > 0 ? "+" : "") + delta + " percentage points · B − A"}
        </h3>
        <p>
          Every assigned start counts, including open and stopped runs. Practice
          is excluded. Repeated testers and small samples can distort the
          difference. These counts alone cannot establish causation.
        </p>
      </div>
      {trials.map((r) => (
        <button key={r.id} className="line listrow" onClick={() => open(r)}>
          <b>
            {r.variant} · #{r.id}
          </b>
          {r.outcome}
          <ArrowRight />
        </button>
      ))}
    </section>
  );
}
export function Lab({
  rows,
  open,
  put,
  initial,
  volunteer,
}: {
  rows: Report[];
  open: (r: Report) => void;
  put: (r: Report) => boolean;
  initial: boolean;
  volunteer?: boolean;
}) {
  const [id, setId] = useState("");
  const live = rows.find((r) => r.id === id);
  const [file, choose] = useState(-1);
  const files = [
    "Transcript.pdf · 4 MB",
    "Transcript.pdf · 1 MB",
    "Transcript.jpg · 1 MB",
  ];
  function begin(arm?: Arm) {
    const variant =
      arm || (crypto.getRandomValues(new Uint8Array(1))[0] < 128 ? "A" : "B");
    const row: Report = {
      id: crypto.randomUUID().slice(0, 8),
      date: new Date().toISOString(),
      goal: "Scholarship application",
      area: "Education",
      step: "Profile",
      variant,
      mode: arm ? "Practice" : "Trial",
      events: [{ seconds: 0, message: "Opened application" }],
      text: "Opened application",
      barrier: "No rejection",
      outcome: "In progress",
    };
    if (put(row)) {
      setId(row.id);
      choose(-1);
    }
  }
  function record(messages: string[], changes: Partial<Report> = {}) {
    if (!live) return;
    const seconds = Math.max(
      0,
      Math.floor((Date.now() - Date.parse(live.date!)) / 1000),
    );
    const events = [
      ...live.events!,
      ...messages.map((message) => ({ seconds, message })),
    ];
    put({
      ...live,
      ...changes,
      events,
      text: events.map((e) => e.message).join("\n"),
    });
  }
  if (!live && volunteer) return <Volunteer start={() => begin()} />;
  if (!live)
    return (
      <div className="stack">
        <section className="panel stack">
          <small>EXPERIMENT 01 &nbsp; / &nbsp; SCHOLARSHIP APPLICATION</small>
          {initial && (
            <p className="box">
              For a quick replay, start Practice A, confirm the profile, then
              upload the 4 MB PDF. Retry with the smaller PDF and submit.
            </p>
          )}
          <h2>Can clearer instructions prevent upload errors?</h2>
          <p>
            Try a fictional application. Choose a transcript, review your
            details and submit. Only events, elapsed time and outcomes are
            recorded locally. No real files or identities are needed.
          </p>
          <div className="two">
            {(["A", "B"] as const).map((v) => (
              <div className="box stack" key={v}>
                <small>
                  {v} · {v === "A" ? "ORIGINAL" : "REVISED"}
                </small>
                <b>{copy[v]}</b>
                <button
                  className={"btn " + (v === "A" && !initial ? "ghost" : "")}
                  onClick={() => begin(v)}
                >
                  Practice {v}
                  <ArrowRight />
                </button>
              </div>
            ))}
          </div>
          <p>
            For a measured trial, invite a new volunteer who hasn’t seen either
            version. Explain the recording and get consent before starting. One
            random version per start. Use this same browser for each tester.
          </p>
          <a className="btn ghost" href="#volunteer">
            <Shuffle /> Open volunteer screen
          </a>
        </section>
        {!initial && <Impact rows={rows} open={open} />}
      </div>
    );
  const finished = live.outcome !== "In progress",
    v = live.variant!,
    isB = v === "B",
    last = live.events!.at(-1)!;
  return (
    <section className="panel stack narrow">
      <div className="line">
        <small>
          {live.mode} · {live.mode === "Practice" ? v : "Scholarship study"}
        </small>
        <span className="chip">#{live.id}</span>
      </div>
      {finished ? (
        <>
          <h2>
            {live.outcome === "Completed"
              ? "Application submitted"
              : "Application stopped"}
          </h2>
          <p>
            {last.seconds}s elapsed · {live.events!.length} events saved ·{" "}
            {live.mode === "Practice"
              ? "Practice excluded from trial totals"
              : "Trial included in impact report"}
          </p>
          <button className="btn" onClick={() => open(live)}>
            Replay this journey <ArrowRight />
          </button>
          <button className="btn ghost" onClick={() => begin(isB ? "A" : "B")}>
            Practice the other version
          </button>
          <a href="#impact">View impact report →</a>
        </>
      ) : (
        <>
          <h2>Future Scholars Grant</h2>
          <div className="segments">
            {["Profile", "Upload", "Review"].map((s, i) => (
              <div key={s} className={live.step === s ? "on" : ""}>
                {i + 1}. {s}
              </div>
            ))}
          </div>
          {live.step === "Profile" ? (
            <>
              <div className="box">
                <b>Alex Reed · Sample applicant</b>
                <p>Undergraduate · First year · Computer science</p>
              </div>
              <button
                className="btn"
                onClick={() =>
                  record(["Confirmed sample profile", copy[v]], {
                    step: "Upload",
                  })
                }
              >
                Confirm profile <ArrowRight />
              </button>
            </>
          ) : live.step === "Upload" ? (
            <>
              <h3>{copy[v]}</h3>
              <p>Choose one sample transcript.</p>
              {files.map((f, i) => (
                <button
                  className={"file " + (file === i ? "active" : "")}
                  aria-pressed={file === i}
                  key={f}
                  onClick={() => {
                    choose(i);
                    record(["Selected " + f]);
                  }}
                >
                  <FileText />
                  {f}
                  {i === file && <CheckCircle2 />}
                </button>
              ))}
              {last.message.startsWith("Rejected") && (
                <p className="warn" role="alert">
                  {last.message}
                </p>
              )}
              <button
                className="btn"
                disabled={file < 0}
                onClick={() =>
                  file === 1
                    ? record(["Upload accepted"], { step: "Review" })
                    : record(
                        [
                          "Rejected · " +
                            (isB ? "Choose a PDF under 2 MB." : "Invalid file"),
                        ],
                        {
                          barrier:
                            file === 0
                              ? "File too large"
                              : "Unsupported format",
                        },
                      )
                }
              >
                Upload file
              </button>
            </>
          ) : (
            <>
              <div className="box">
                Alex Reed · Future Scholars Grant<p>{files[1]} · Accepted</p>
              </div>
              <button
                className="btn"
                onClick={() =>
                  record(["Application submitted"], {
                    outcome: "Completed",
                    step: "Submitted",
                  })
                }
              >
                Submit application
              </button>
            </>
          )}
          <button
            className="link"
            onClick={() =>
              record(["Stopped at " + live.step], { outcome: "Stopped" })
            }
          >
            Stop here and save
          </button>
        </>
      )}
    </section>
  );
}
export function Volunteer({ start }: { start: () => void }) {
  return (
    <section className="panel narrow stack">
      <small>VOLUNTARY USABILITY STUDY</small>
      <h2>Apply for a fictional scholarship</h2>
      <p>
        Complete the sample form on your own. We’ll randomly assign a version
        and save your choices, timing, errors and submission status in this
        browser. No personal information or real files are needed. You can stop
        at any time. Ask the organizer to remove your run using its ID.
      </p>
      <button className="btn" onClick={start}>
        I agree · Start trial <ArrowRight />
      </button>
      <a href="#lab">Decline and return</a>
    </section>
  );
}
