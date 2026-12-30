const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const ts = require("typescript");
const fs = require("node:fs");
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (m, file) =>
    m._compile(
      ts.transpileModule(fs.readFileSync(file, "utf8"), {
        fileName: file,
        compilerOptions: {
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.CommonJS,
          esModuleInterop: true,
        },
      }).outputText,
      file,
    );
const { window } = new JSDOM("<div id='root'></div>", {
  url: "http://127.0.0.1:3002/dashboard",
});
window.scrollTo = () => {};
Object.assign(global, {
  self: window,
  window,
  document: window.document,
  location: window.location,
  localStorage: window.localStorage,
  FormData: window.FormData,
  IS_REACT_ACT_ENVIRONMENT: true,
});
const { act, createElement } = require("react");
const { createRoot } = require("react-dom/client");
const Dashboard = require("./src/app/dashboard/page.tsx").default;
const { key, stats } = require("./src/app/dashboard/data.ts");
const { verify } = require("./src/app/dashboard/inquiry.ts");
const root = createRoot(document.getElementById("root"));
const entries = () => JSON.parse(localStorage.getItem(key));
const wait = () => new Promise((r) => setTimeout(r, 15));
const go = async (page) =>
  act(async () => {
    location.hash = page;
    await wait();
  });
const click = async (label) => {
  const button = [...document.querySelectorAll("button")].find(
    (el) => el.textContent.trim() === label,
  );
  assert(button && !button.disabled, "Missing control " + label);
  await act(async () => {
    button.click();
    await wait();
  });
};
const see = (text) => assert(document.body.textContent.includes(text), text);
async function run() {
  const old = {
    id: "legacy",
    step: "Upload",
    text: "I got stuck.",
    goal: "Study",
  };
  localStorage.setItem(key, JSON.stringify([old]));
  await act(async () => root.render(createElement(Dashboard)));
  await click("Investigate");
  see("Investigate this journey");
  await go("capture");
  const form = document.querySelector("form");
  for (const [k, v] of Object.entries({
    goal: "Apply",
    step: "Proof",
    report: "Rejected file",
    barrier: "Technical error",
  }))
    form.elements.namedItem(k).value = v;
  await act(async () => {
    form.requestSubmit();
    await wait();
  });
  see("Rejected file");
  for (const arm of ["A", "B"]) {
    await go("try");
    await click("Practice " + arm);
    await click("Confirm profile");
    await click("Transcript.pdf · 4 MB");
    await click("Upload file");
    see(arm === "A" ? "Invalid file" : "Choose a PDF under 2 MB.");
    await click("Transcript.pdf · 1 MB");
    await click("Upload file");
    await click("Submit application");
    await click("Replay this journey");
    see("Journey replay");
    assert.equal(entries()[0].outcome, "Completed");
    assert.equal(entries()[0].events.length, 8);
  }
  await go("evidence");
  see("File too large");
  await go("volunteer");
  await click("I agree · Start trial");
  await click("Stop here and save");
  assert.equal(
    stats(entries()).arms.reduce((n, a) => n + a.total, 0),
    1,
  );
  assert.equal(stats(entries()).delta, null);
  assert.deepEqual(entries().at(-1), old);
  const test = [
    { mode: "Trial", variant: "A", outcome: "In progress" },
    { mode: "Trial", variant: "B", outcome: "Completed" },
  ];
  assert.equal(stats(test).delta, 100);
  const finding = {
    quote: "word",
    hypothesis: "x",
    alternative: "y",
    question: "z",
    action: "a",
  };
  assert.equal(verify(finding, "abc"), null);
  assert.deepEqual(verify(finding, "a word"), finding);
  await act(async () => root.unmount());
  window.close();
  console.log(
    "PASS: existing reports, capture, A/B rejection and retry, submission, replay, graph, trial isolation, rates, quote checks",
  );
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
