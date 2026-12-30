"use client";
import { useState, useEffect, FormEvent } from "react";
import {
  LayoutDashboard,
  Network,
  FlaskConical,
  ChartNoAxesCombined,
  Plus,
  Play,
  HardDrive,
  ScanLine,
} from "lucide-react";
import Brand from "../brand";
import { demo, key, type Report } from "./data";
import { Detail, Overview, Graph } from "./insights";
import { Lab, Impact } from "./lab";
import Capture from "./capture";
const tabs = [
  ["overview", "Overview", LayoutDashboard],
  ["capture", "Capture", ScanLine],
  ["evidence", "Evidence graph", Network],
  ["try", "Simulator", Play],
  ["lab", "Intervention lab", FlaskConical],
  ["impact", "Impact report", ChartNoAxesCombined],
] as const;
export default function Dashboard() {
  const [page, go] = useState("overview"),
    [rows, update] = useState<Report[]>([]),
    [sample, demoMode] = useState(true),
    [error, warn] = useState(""),
    [ready, init] = useState(false);
  useEffect(() => {
    function sync() {
      const p = location.hash.slice(1) || "overview";
      go(p);
      if (p.startsWith("demo/")) demoMode(true);
      if (p.startsWith("report/")) demoMode(false);
      window.scrollTo(0, 0);
    }
    function load() {
      try {
        const items = JSON.parse(localStorage.getItem(key) || "[]");
        if (
          !Array.isArray(items) ||
          !items.every(
            (r) =>
              r &&
              ["id", "text", "step"].every((k) => typeof r[k] === "string") &&
              ["area", "goal", "barrier", "next", "outcome"].every(
                (k) => r[k] === undefined || typeof r[k] === "string",
              ),
          )
        )
          throw Error();
        update(items);
        demoMode(!items.length);
        warn("");
      } catch {
        warn(
          "Local reports could not be read. Saving is disabled to protect existing data.",
        );
      }
      init(true);
    }
    load();
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("storage", load);
    };
  }, []);
  function save(items: Report[]) {
    if (error || !ready) return false;
    try {
      localStorage.setItem(key, JSON.stringify(items));
      update(items);
      demoMode(false);
      return true;
    } catch {
      warn("Storage unavailable. Reload before trying again.");
      return false;
    }
  }
  function put(r: Report) {
    return save(
      rows.some((x) => x.id === r.id)
        ? rows.map((x) => (x.id === r.id ? r : x))
        : [r, ...rows],
    );
  }
  function open(r: Report) {
    location.hash = (demo.includes(r) ? "demo/" : "report/") + r.id;
  }
  function capture(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const read = (k: string) => String(f.get(k) || "").trim();
    const row = {
      id: crypto.randomUUID().slice(0, 8),
      date: new Date().toISOString(),
      goal: read("goal"),
      step: read("step"),
      area: read("area") || "General",
      barrier: read("barrier"),
      text: read("report"),
      next: read("next"),
    };
    if (!row.goal || !row.text || !row.step)
      return alert("Fill in your goal, last step and report.");
    if (put(row)) open(row);
  }
  const detail = page.includes("/"),
    vol = page === "volunteer",
    view = sample ? demo : rows;
  const item = view.find((r) => r.id === page.split("/")[1]);
  const toggle = page === "overview" || page === "evidence";
  return (
    <div className={"shell " + (vol ? "study" : "")}>
      {!vol && (
        <aside>
          <Brand />
          <nav>
            {tabs.map(([id, title, Icon]) => (
              <a
                key={id}
                href={"#" + id}
                aria-current={page === id ? "page" : undefined}
              >
                <Icon />
                {title}
              </a>
            ))}
          </nav>
          <p>
            <HardDrive /> Local workspace
          </p>
        </aside>
      )}
      <main className="workspace">
        {!vol && (
          <>
            <div className="line top">
              <div>
                <small>ALMOST &nbsp; / &nbsp; WORKSPACE</small>
                <h2>
                  {detail
                    ? "Journey details"
                    : tabs.find((t) => t[0] === page)?.[1] || "Overview"}
                </h2>
              </div>
              {page !== "capture" && (
                <a className="btn" href="#capture">
                  <Plus /> Capture
                </a>
              )}
            </div>
            {toggle && (
              <div className="line switchrow">
                <div className="switch">
                  {["Demo data", "My journeys"].map((s, i) => (
                    <button
                      key={s}
                      aria-pressed={sample === !i}
                      onClick={() => demoMode(!i)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p>{sample ? "Fictional examples" : "Saved on this browser"}</p>
              </div>
            )}
          </>
        )}
        {error && (
          <p className="warn" role="alert">
            {error}
          </p>
        )}
        {ready &&
          (detail ? (
            item ? (
              <Detail
                r={item}
                key={item.id}
                sample={sample}
                put={put}
                remove={() => {
                  if (
                    confirm(
                      "Delete this local journey and exclude it from all totals?",
                    ) &&
                    save(rows.filter((x) => x.id !== item.id))
                  )
                    location.hash = "overview";
                }}
              />
            ) : (
              <a href="#overview">Journey unavailable · Back to overview</a>
            )
          ) : page === "capture" ? (
            <Capture capture={capture} error={error} />
          ) : page === "evidence" ? (
            <Graph rows={view} open={open} />
          ) : page === "impact" ? (
            <Impact rows={rows} open={open} />
          ) : ["try", "lab", "volunteer"].includes(page) ? (
            <Lab
              key={page}
              rows={rows}
              open={open}
              put={put}
              initial={page === "try"}
              volunteer={vol}
            />
          ) : (
            <Overview key={String(sample)} rows={view} open={open} />
          ))}
      </main>
    </div>
  );
}
