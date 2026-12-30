import { useEffect, useState } from "react";
import {
  ArrowRight,
  Play,
  Pause,
  Trash2,
  Search,
  Network,
  ChevronRight,
} from "lucide-react";
import { type Report, label } from "./data";
import Investigator from "./investigator";
type Props = { rows: Report[]; open: (r: Report) => void };
const colors = [
  "#4c8dff",
  "#47dfbe",
  "#aa92ff",
  "#ffc16a",
  "#fc849a",
  "#6acbff",
];
function clusters(rows: Report[]) {
  const map = new Map<string, Report[]>();
  for (const r of rows) {
    if (!map.has(label(r))) map.set(label(r), []);
    map.get(label(r))!.push(r);
  }
  return [...map].sort((a, b) => b[1].length - a[1].length);
}
function Row({ r, open }: { r: Report; open: Props["open"] }) {
  return (
    <button className="listrow" onClick={() => open(r)}>
      <span className="badge">{r.goal?.[0] || "J"}</span>
      <div>
        <b>{r.goal || r.step}</b>
        <p>
          {r.mode ? r.mode + " " + r.variant : r.area || "General"} · {r.step}
        </p>
      </div>
      <span className="chip">{r.outcome || "Still stuck"}</span>
      <ChevronRight />
    </button>
  );
}
export function Overview({ rows, open }: Props) {
  const [query, search] = useState(""),
    [filter, set] = useState("");
  const groups = clusters(rows),
    done = rows.filter((r) => r.outcome === "Completed").length;
  const data = rows.filter(
    (r) =>
      (!filter || filter === label(r)) &&
      [r.goal, r.step, r.area, r.text, r.id, label(r), r.outcome]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <div className="stack">
      {rows.length === 1 && !rows[0].events && (
        <div className="panel line">
          <div>
            <small>YOUR SAVED JOURNEY</small>
            <h3>{rows[0].goal || rows[0].step}</h3>
            <p>
              Manual reports have no recorded steps. Try the simulator to create
              a replay.
            </p>
          </div>
          <div className="buttons">
            <button className="btn" onClick={() => open(rows[0])}>
              Investigate <ArrowRight />
            </button>
            <a className="btn ghost" href="#try">
              <Play /> Simulator
            </a>
          </div>
        </div>
      )}
      <div className="metrics">
        {[
          ["Journeys", rows.length],
          ["With replay", rows.filter((r) => r.events).length],
          ["Completed", done],
        ].map(([title, n]) => (
          <div className="panel" key={title}>
            <p>{title}</p>
            <h2>{n}</h2>
          </div>
        ))}
      </div>
      {!!rows.length && (
        <div className="analytics">
          <section className="panel">
            <div className="line">
              <h3>Reported barriers</h3>
              <a href="#evidence">
                <Network />
              </a>
            </div>
            <p>Select a bar to filter journeys.</p>
            {groups.map(([name, items], i) => (
              <button
                className="bar"
                key={name}
                aria-pressed={filter === name}
                onClick={() => set(filter === name ? "" : name)}
              >
                <div className="line">
                  {name}
                  <b>{items.length}</b>
                </div>
                <div className="track">
                  <div
                    style={{
                      background: colors[i % 6],
                      width: (100 * items.length) / rows.length + "%",
                    }}
                  />
                </div>
              </button>
            ))}
          </section>
          <section className="panel stack">
            <h3>Completion</h3>
            <div
              className="ring"
              style={{
                background:
                  "conic-gradient(var(--mint) " +
                  (100 * done) / rows.length +
                  "%, #233149 0)",
              }}
            >
              <div>
                <h2>{Math.round((100 * done) / rows.length)}%</h2>
                <p>
                  {done} of {rows.length}
                </p>
              </div>
            </div>
            <p>
              Includes self-reported outcomes and simulations in this view. For
              controlled comparisons, see the{" "}
              <a href="#impact">impact report</a>.
            </p>
          </section>
        </div>
      )}
      <section className="panel stack">
        <div className="line">
          <h3>Journey log · {data.length}</h3>
          <label className="search">
            <Search />
            <input
              aria-label="Search journeys"
              placeholder="Search journeys"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </div>
        {filter && (
          <button className="link" onClick={() => set("")}>
            {filter} ×
          </button>
        )}
        {!data.length && (
          <p>
            {rows.length
              ? "No matching journeys."
              : "No journeys yet. Capture a goal or try the simulator."}
          </p>
        )}
        <div>
          {data.map((r) => (
            <Row key={r.id} r={r} open={open} />
          ))}
        </div>
      </section>
    </div>
  );
}
export function Graph({ rows, open }: Props) {
  const groups = clusters(rows);
  const [selected, pick] = useState("");
  const [name, items] = groups.find((g) => g[0] === selected) ||
    groups[0] || ["", [] as Report[]];
  if (!rows.length) return <a href="#capture">Capture your first journey →</a>;
  const nodes = items.slice(0, 8),
    height = Math.max(300, nodes.length * 65 + 64);
  return (
    <div className="stack">
      <section className="panel stack">
        <h3>Explore connections</h3>
        <p>
          Pick a barrier, then open a linked source. Connections reflect
          selected categories or simulator events. They do not prove a shared
          cause.
        </p>
        <div className="buttons">
          {groups.map(([n, rs]) => (
            <button
              className={"chip " + (n === name ? "active" : "")}
              key={n}
              onClick={() => pick(n)}
            >
              {n} · {rs.length}
            </button>
          ))}
        </div>
        <div className="network" style={{ height }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {nodes.map((r, i) => (
              <path
                key={r.id}
                d={
                  "M 26 50 C 52 50 49 " +
                  ((i + 0.5) * 100) / nodes.length +
                  " 77 " +
                  ((i + 0.5) * 100) / nodes.length
                }
                fill="none"
                vectorEffect="non-scaling-stroke"
                stroke="#4398fa"
                strokeWidth="2"
                strokeDasharray="5 4"
                className="flowline"
              />
            ))}
          </svg>
          <div className="hub">{name}</div>
          {nodes.map((r, i) => (
            <button
              key={r.id}
              style={{ top: (100 * (i + 0.5)) / nodes.length + "%" }}
              className="leaf"
              onClick={() => open(r)}
            >
              #{r.id} <ArrowRight />
            </button>
          ))}
        </div>
        <p>
          {nodes.length} of {items.length} sources shown on graph · all linked
          records below
        </p>
        <div>
          {items.map((r) => (
            <Row key={r.id} r={r} open={open} />
          ))}
        </div>
      </section>
    </div>
  );
}
function Replay({ events }: { events: NonNullable<Report["events"]> }) {
  const [index, seek] = useState(0),
    [play, run] = useState(false);
  useEffect(() => {
    if (!play) return;
    if (index === events.length - 1) {
      run(false);
      return;
    }
    const t = setTimeout(() => seek(index + 1), 1100);
    return () => clearTimeout(t);
  }, [play, index, events]);
  return (
    <section className="panel stack">
      <div className="line">
        <h3>Journey replay</h3>
        <small>
          EVENT {index + 1} / {events.length}
        </small>
      </div>
      <div className="screen">
        <small>+{events[index].seconds}s</small>
        <h3>{events[index].message}</h3>
      </div>
      <div className="line">
        <button
          className="btn"
          onClick={() => {
            if (index === events.length - 1) seek(0);
            run(!play);
          }}
        >
          {play ? <Pause /> : <Play />}
          {play ? "Pause" : "Play"}
        </button>
        <input
          aria-label="Replay position"
          type="range"
          min="0"
          max={events.length - 1}
          value={index}
          onChange={(e) => {
            run(false);
            seek(Number(e.target.value));
          }}
        />
      </div>
      <p>
        Condensed playback · timestamps show actual elapsed seconds for local
        runs.
      </p>
    </section>
  );
}
export function Detail({
  r,
  sample,
  put,
  remove,
}: {
  r: Report;
  sample: boolean;
  put: (r: Report) => boolean;
  remove: () => void;
}) {
  const [hash, show] = useState("");
  useEffect(() => {
    crypto.subtle
      .digest("SHA-256", new TextEncoder().encode(r.text))
      .then((buf) =>
        show(
          Array.from(new Uint8Array(buf), (n) =>
            n.toString(16).padStart(2, "0"),
          ).join(""),
        ),
      );
  }, [r.text]);
  const issue = r.events?.find((e) => e.message.startsWith("Rejected"));
  return (
    <div className="stack">
      <div className="line">
        <a href="#overview">← All journeys</a>
        {!sample && (
          <button className="link" onClick={remove}>
            <Trash2 /> Delete journey
          </button>
        )}
      </div>
      <div className="panel stack">
        <small>
          #{r.id} · {r.mode ? r.mode + " " + r.variant : r.area || "General"}
        </small>
        <h2>{r.goal || r.step}</h2>
        <p>
          {r.step} / {label(r)} / {r.outcome || "Still stuck"}
        </p>
        {r.date && <p>{new Date(r.date).toLocaleString()}</p>}
      </div>
      {r.events?.length ? <Replay events={r.events} /> : null}
      <section className="panel stack">
        <small>
          OBSERVED EVIDENCE · {r.events ? "EVENT LOG" : "SELF-REPORT"}
        </small>
        <div className="source">
          {r.text.split("\n").map((line, i) => (
            <div key={i}>
              <small>{String(i + 1).padStart(2, "0")}</small>{" "}
              <span>{line}</span>
            </div>
          ))}
        </div>
        <details>
          <summary>Source fingerprint · SHA-256</summary>
          <code>{hash}</code>
          <p>
            Computed from the full text above, without line numbers. This
            identifies the text, not its authenticity.
          </p>
        </details>
        {issue && (
          <div className="box stack">
            <small>RULE-BASED HYPOTHESIS · UNTESTED</small>
            <b>
              “{issue.message}” · +{issue.seconds}s
            </b>
            <p>
              {r.variant === "A"
                ? "The generic error may make it hard to choose a valid transcript. Try showing the size and file type before selection."
                : "The requirements were visible, but the wrong file was still chosen. Check whether the file labels were clear."}
            </p>
            <a href="#lab">Compare versions →</a>
          </div>
        )}
        {!sample && (
          <>
            <Investigator
              report={r}
              onPlan={(next) =>
                (!r.next || confirm("Replace the current next step?")) &&
                put({ ...r, next })
              }
            />
            {r.next && (
              <div className="box">
                Next step<p>{r.next}</p>
              </div>
            )}
            {!r.mode && (
              <label>
                Self-reported progress
                <select
                  value={r.outcome || "Still stuck"}
                  onChange={(e) => put({ ...r, outcome: e.target.value })}
                >
                  {["Still stuck", "Made progress", "Completed", "Paused"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </label>
            )}
          </>
        )}
      </section>
    </div>
  );
}
