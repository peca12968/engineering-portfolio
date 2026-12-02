const el = id => document.getElementById(id);
const files = [el("readme"), el("resume")];
const results = el("projects");
const download = el("download");
const worker = new Worker(new URL("worker.mjs", import.meta.url), { type: "module" });
const date = new Intl.DateTimeFormat("zh-TW", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Taipei" });
const labels = {
  ci_not_successful: "CI 尚未成功", revision_mismatch: "提交版本不符", file_missing: "缺少檔案",
  repository_mismatch: "CI 屬於不同儲存庫", source_unavailable: "資料暫不可查證",
};
let capture;
let report;
let busy = true;
let mode;
let provenance;

function status(id, text, error = false) {
  const field = el(id);
  field.textContent = text;
  field.dataset.error = String(error);
}

function lock(value) {
  busy = value;
  el("controls").disabled = busy;
  download.disabled = busy || !report;
}

function clear() {
  report = undefined;
  results.replaceChildren();
  status("summary", "");
  download.disabled = true;
}

function block(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function link(title, href) {
  const item = block("a", title);
  item.href = href;
  item.target = "_blank";
  item.rel = "noopener noreferrer";
  return item;
}

function render(value) {
  const rows = document.createDocumentFragment();
  for (const row of value.projects) {
    const card = document.createElement("li");
    card.className = "project";
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const outcome = block("span", row.issues.length ? row.issues.map(code => labels[code] ?? code).join("、") : "通過");
    outcome.dataset.error = String(row.issues.length > 0);
    summary.append(block("span", row.repository), outcome);
    const base = "https://github.com/peca12968/" + encodeURIComponent(row.repository);
    const line = block("p", row.ci.sha ? "CI 執行提交 " + row.ci.sha + " · " : "");
    line.append(link("CI #" + row.ci.id, base + "/actions/runs/" + row.ci.id));
    const paths = document.createElement("ul");
    for (const file of row.files) {
      const state = file.exists === true ? "已找到" : file.exists === false ? "缺少" : "未查證";
      const item = block("li", state + "　");
      item.append(link(file.path, base + "/blob/" + file.sha + "/" + file.path.split("/").map(encodeURIComponent).join("/")));
      paths.append(item);
    }
    details.open = row.issues.length > 0;
    details.append(summary, line, paths);
    if (row.detail) details.append(block("p", row.detail));
    card.append(details);
    rows.append(card);
  }
  results.replaceChildren(rows);
  const passed = value.projects.filter(row => !row.issues.length).length;
  status("summary", passed + " / " + value.projects.length + " 個作品通過。", !value.ok);
}

async function chosen() {
  const selected = files.map(input => input.files[0]);
  if (!selected.some(Boolean)) return { readme: capture.readme, resume: capture.resume, revision: capture.revision };
  if (!selected.every(Boolean)) throw new Error("請同時選取作品集和履歷摘錄。");
  if (selected.some(file => !file.size || file.size > 512 * 1024)) throw new Error("兩份文件都需大於 0 且不超過 512 KiB。");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const [readme, resume] = await Promise.all(selected.map(async file => {
    try { return decoder.decode(await file.arrayBuffer()); }
    catch { throw new Error(file.name + " 無法以 UTF-8 開啟。"); }
  }));
  return { readme, resume, revision: null };
}

async function audit(source) {
  if (busy) return;
  clear();
  lock(true);
  mode = source;
  status("status", "正在核對文件與 CI…");
  try {
    const inputs = await chosen();
    provenance = { mode, portfolioCommit: inputs.revision,
      checkedAt: mode === "snapshot" ? capture.capturedAt : new Date().toISOString() };
    worker.postMessage({ ...inputs, mode, responses: mode === "snapshot" ? capture.responses : undefined });
  } catch (error) {
    status("status", error.message, true);
    lock(false);
  }
}

worker.addEventListener("message", async ({ data }) => {
  if (data.type === "ready") {
    try {
      const response = await fetch(new URL("snapshot.json", import.meta.url));
      if (!response.ok) throw new Error("找不到已擷取的 GitHub 資料。");
      capture = await response.json();
      el("source").textContent = "站內資料擷取於 " + date.format(new Date(capture.capturedAt)) +
        " · 作品集 " + capture.revision.slice(0, 7);
      lock(false);
      await audit("snapshot");
    } catch (error) {
      status("status", error.message, true);
    }
  } else if (data.type === "progress") {
    status("status", "已讀取 " + data.checked + " 筆查證資料…");
  } else if (data.type === "result") {
    report = data.report;
    render(report);
    status("status", mode === "snapshot" ? "已用擷取資料完成查證。" : "GitHub 即時查證完成。");
    lock(false);
  } else if (data.type === "error" || data.type === "failed") {
    status("status", "查證未完成。" + data.error, true);
    if (data.type === "error") lock(false);
  }
});

el("snapshot").addEventListener("click", () => audit("snapshot"));
el("github").addEventListener("click", () => audit("github"));
el("reset").addEventListener("click", () => {
  for (const input of files) input.value = "";
  audit("snapshot");
});
for (const file of files) file.addEventListener("change", () => {
  clear();
  status("status", "選好兩份文件後，請執行查證。");
});
download.addEventListener("click", () => {
  if (!report) return;
  const contents = JSON.stringify({ ...provenance, report }, null, 2) + "\n";
  const url = URL.createObjectURL(new Blob([contents], { type: "application/json;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "portfolio-evidence.json";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
});