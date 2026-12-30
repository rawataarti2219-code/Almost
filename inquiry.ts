export type Journey = {
  goal?: string;
  step: string;
  text: string;
  barrier?: string;
};
export const choices = {
  instructions: [
    "I wasn't sure what was required",
    "Which word, field or instruction was unclear?",
    "Compare that requirement with one official example. Ask the provider if it is still ambiguous.",
  ],
  error: [
    "Something failed",
    "What exact message or unexpected result did you see?",
    "Record the message, check the stated requirements and retry once with one change.",
  ],
  waiting: [
    "I finished but heard nothing",
    "When did you finish, and did you get a confirmation?",
    "Check for a receipt and the published response time before following up.",
  ],
  access: [
    "I lacked time, access or resources",
    "Which resource was missing?",
    "Pick the smallest part you can try with the resources available now.",
  ],
  other: [
    "Something else or unsure",
    "What was the last thing that worked, and what happened immediately after?",
    "Write down the expected result and what you actually saw. Compare them before deciding what to change.",
  ],
};
export type Kind = keyof typeof choices;
export function question(r: Journey) {
  return /\b(application|form|apply)\b/i.test(r.step)
    ? "What happened when you tried to fill in or submit the form?"
    : "What happened at “" + r.step + "”?";
}
export type Finding = {
  quote: string;
  hypothesis: string;
  alternative: string;
  question: string;
  action: string;
};
export function verify(value: unknown, evidence: string): Finding | null {
  if (!value || typeof value !== "object") return null;
  const f = value as Finding;
  for (const k of [
    "quote",
    "hypothesis",
    "alternative",
    "question",
    "action",
  ] as const) {
    if (typeof f[k] !== "string" || !f[k].trim() || f[k].length > 600)
      return null;
  }
  return f.quote.trim().length >= 4 && evidence.includes(f.quote) ? f : null;
}
