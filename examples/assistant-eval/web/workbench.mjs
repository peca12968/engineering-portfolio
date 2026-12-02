import { maxInputBytes } from "./engine.mjs";

const el = id => document.getElementById(id);
const status = el("status");
const scenario = el("scenario");
const result = el("result");
const download = el("download");
const fileIds = ["suite", "baseline", "candidate"];
const worker = new Worker(new URL("./worker.mjs", import.meta.url), { type: "module" });
const submissions = new Map();
const labels = { pass: "通過", fail: "未通過", pending: "待評讀" };
const descriptions = {
  pending_review: "尚有題目待評讀",
  missing_source: "題目缺少來源指紋或提示詞",
  unbound_review: "評讀未綁定答案",
  reviewer_changed: "兩版評讀者不同",
  criterion_regressed: "至少一項原先通過的標準退步",
  unverified_suite_or_runner: "題庫或測試器指紋未經核對",
};
let samples;
let report;
let nextId = 0;
let fatal = false;

function message(text, error = false) {
  status.textContent = text;
  status.dataset.error = String(error);
}

function lock(pending) {
  const disabled = fatal || pending;
  el("sample-fields").disabled = disabled;
  el("file-fields").disabled = disabled;
  download.disabled = disabled || !report;
}

function call(files) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    submissions.set(id, { resolve, reject });
    worker.postMessage({ id, files }, Object.values(files).map(bytes => bytes.buffer));
  });
}

function fail(error) {
  fatal = true;
  lock(true);
  for (const { reject } of submissions.values()) reject(new Error(error));
  submissions.clear();
  message("無法啟動評測。" + error, true);
}

worker.addEventListener("error", event => fail(event.message));
worker.addEventListener("message", async ({ data }) => {
  if (data.type === "failed") return fail(data.error);
  if (data.type === "ready") {
    try {
      const response = await fetch(new URL("./samples.json", import.meta.url));
      if (!response.ok) throw new Error("範例無法載入（HTTP " + response.status + "）。");
      samples = await response.json();
      await compare(sampleAsBytes, samples.topics, "合成範例");
    } catch (error) {
      fail(error.message);
    }
    return;
  }
  const request = submissions.get(data.id);
  if (!request) return;
  submissions.delete(data.id);
  if (data.error) request.reject(new Error(data.error));
  else request.resolve(data.report);
});

function sampleAsText() {
  return {
    suite: samples.suite,
    baseline: JSON.stringify(samples.baseline, null, 2) + "\n",
    candidate: JSON.stringify(samples.variants[scenario.value], null, 2) + "\n",
  };
}

function sampleAsBytes() {
  const encoder = new TextEncoder();
  return Object.fromEntries(Object.entries(sampleAsText()).map(([key, value]) => [key, encoder.encode(value)]));
}

async function filesAsBytes() {
  const files = {};
  for (const id of fileIds) {
    const file = el(id).files[0];
    if (file.size < 1 || file.size > maxInputBytes) throw new Error(file.name + " 必須大於 0 且不超過 32 MiB。");
    files[id] = new Uint8Array(await file.arrayBuffer());
  }
  return files;
}

function render(topics) {
  const blocked = report.verdict === "blocked";
  el("verdict").textContent = blocked ? "發現阻擋發布的項目" : "通過發布檢查";
  el("verdict").dataset.blocked = String(blocked);
  el("before").textContent = report.before_pass;
  el("after").textContent = report.after_pass;
  el("paired").textContent = report.paired;
  const name = id => Object.hasOwn(topics, id) ? topics[id] + "（" + id + "）" : id;
  const reasons = el("reasons");
  reasons.replaceChildren();
  for (const reason of report.reasons) {
    const row = document.createElement("li");
    const cases = reason.ids.length ? "（" + reason.ids.map(name).join("、") + "）" : "";
    row.textContent = (descriptions[reason.code] ?? reason.code) + cases;
    reasons.append(row);
  }
  el("warnings").hidden = report.reasons.length === 0;
  const table = el("cases");
  const rows = document.createDocumentFragment();
  for (const item of report.cases) {
    const row = document.createElement("tr");
    const header = document.createElement("th");
    header.scope = "row";
    header.textContent = name(item.id);
    row.append(header);
    for (const value of [labels[item.before], labels[item.after], item.lost_criteria.map(n => "第 " + n + " 項").join("、") || "—"]) {
      row.insertCell().textContent = value;
    }
    rows.append(row);
  }
  table.replaceChildren(rows);
  result.hidden = false;
}

async function compare(loadFiles, topics, source) {
  report = undefined;
  result.hidden = true;
  lock(true);
  message("正在核對題庫與兩版評讀…");
  try {
    report = await call(await loadFiles());
    render(topics);
    message(source + "比較完成。");
  } catch (error) {
    message("比較失敗。" + error.message, true);
  } finally {
    lock(false);
  }
}

function save(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

el("sample-form").addEventListener("submit", event => {
  event.preventDefault();
  compare(sampleAsBytes, samples.topics, "合成範例");
});
el("file-form").addEventListener("submit", event => {
  event.preventDefault();
  compare(filesAsBytes, {}, "本機報告");
});
download.addEventListener("click", () => {
  if (report) save("assistant-evaluation.json", JSON.stringify(report, null, 2) + "\n");
});
for (const field of fileIds) {
  el("sample-" + field).addEventListener("click", () => {
    if (samples) save(field + ".json", sampleAsText()[field]);
  });
}
