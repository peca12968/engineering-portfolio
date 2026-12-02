import { createGate } from "./engine.mjs";

async function load() {
  const response = await fetch(new URL("./modules.json", import.meta.url));
  if (!response.ok) throw new Error("無法載入評測程式（HTTP " + response.status + "）。");
  return createGate(await response.json());
}
const gate = load();
gate.then(() => self.postMessage({ type: "ready" }), error => self.postMessage({ type: "failed", error: error.message }));
self.addEventListener("message", async ({ data }) => {
  try {
    self.postMessage({ id: data.id, report: (await gate).compare(data.files) });
  } catch (error) {
    self.postMessage({ id: data.id, error: error.message });
  }
});