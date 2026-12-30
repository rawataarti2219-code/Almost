export type EventEntry = { seconds: number; message: string };
export type Report = {
  id: string;
  step: string;
  text: string;
  goal?: string;
  area?: string;
  barrier?: string;
  next?: string;
  outcome?: string;
  events?: EventEntry[];
  variant?: "A" | "B";
  mode?: "Practice" | "Trial";
  date?: string;
};
export const barriers = [
  "Unclear instructions",
  "Technical error",
  "Missing resources",
  "Time or cost",
  "Access or eligibility",
  "Unsure",
  "Other",
];
export const key = "almost.reports.v1";
export const label = (r: Report) => r.barrier || "Unclassified";
export const demo: Report[] = [
  [
    "Apply for a scholarship",
    "Education",
    "Upload transcript",
    0,
    "My PDF was rejected. I could not find the size limit.",
  ],
  [
    "Submit my portfolio",
    "Jobs",
    "Choose samples",
    0,
    "The employer asked for recent work without specifying a date range.",
  ],
  [
    "Learn Python",
    "Technology",
    "Install packages",
    1,
    "The terminal could not find pip.",
  ],
  [
    "Run my first 5K",
    "Fitness",
    "Schedule practice",
    3,
    "My work shifts overlap with the running club.",
  ],
  [
    "Submit grant application",
    "Education",
    "Upload proof",
    0,
    "The form said invalid file and gave no size limit.",
  ],
  [
    "Enroll in a course",
    "Education",
    "Verify email",
    1,
    "The verification link kept expiring.",
  ],
  [
    "Build a portfolio",
    "Jobs",
    "Host a site",
    2,
    "I had no space left on the free plan.",
  ],
  [
    "Apply for a scholarship",
    "Education",
    "Choose transcript",
    0,
    "The page never mentioned a maximum file size.",
  ],
].map(([goal, area, step, index, text], i) => ({
  id: "D0" + (i + 1),
  goal: String(goal),
  area: String(area),
  step: String(step),
  text: String(text),
  barrier: barriers[Number(index)],
  outcome: [
    "Still stuck",
    "Made progress",
    "Completed",
    "Paused",
    "Still stuck",
    "Completed",
    "Still stuck",
    "Made progress",
  ][i],
  events: i
    ? undefined
    : [
        "Opened application",
        "Confirmed profile",
        "Selected transcript.pdf · 4 MB",
        "Invalid file",
        "Left upload step",
      ].map((message, j) => ({ message, seconds: [0, 6, 13, 14, 28][j] })),
}));
export function stats(rows: Report[]) {
  const arms = (["A", "B"] as const).map((variant) => {
    const runs = rows.filter(
      (r) => r.mode === "Trial" && r.variant === variant,
    );
    const completed = runs.filter((r) => r.outcome === "Completed").length;
    return {
      variant,
      total: runs.length,
      completed,
      rate: runs.length ? (100 * completed) / runs.length : null,
      errors: runs.filter((r) =>
        r.events?.some((e) => e.message.startsWith("Rejected")),
      ).length,
    };
  });
  const [a, b] = arms;
  return {
    arms,
    delta:
      a.rate === null || b.rate === null ? null : +(b.rate - a.rate).toFixed(1),
  };
}
export function download(data: unknown, name: string) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
