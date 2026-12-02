import { createAuditor, github } from "./engine.mjs";

async function load() {
  const response = await fetch(new URL("modules.json", import.meta.url));
  if (!response.ok) throw new Error("找不到履歷驗證程式。");
  return createAuditor(await response.json());
}
const ready = load();
ready.then(() => self.postMessage({ type: "ready" }), error => self.postMessage({ type: "failed", error: error.message }));
let checking = false;
self.addEventListener("message", async ({ data }) => {
  if (checking) return;
  checking = true;
  try {
    const gate = await ready;
    const read = data.mode === "github" ? github : key => data.responses[key];
    const report = await gate.audit(data.readme, data.resume, read, checked => self.postMessage({ type: "progress", checked }));
    self.postMessage({ type: "result", report });
  } catch (error) {
    self.postMessage({ type: "error", error: error.message });
  } finally {
    checking = false;
  }
});