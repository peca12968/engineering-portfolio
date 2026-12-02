import runtimeBase from "./runtime-base.mjs";

const runtime = new URL(runtimeBase, import.meta.url);
const route = /^repos\/peca12968\/([A-Za-z0-9_.-]+)\/(actions\/runs\/[1-9][0-9]{0,19}|git\/trees\/[a-f0-9]{40}(?:\?recursive=1)?)$/u;
const packetLimit = 96;

function compact(path, value) {
  if (path.includes("/actions/runs/")) {
    const { head_sha, status, conclusion, repository, head_repository } = value;
    if (typeof head_sha !== "string" || typeof status !== "string") throw new Error("GitHub 回傳的 CI 格式不完整。");
    return { head_sha, status, conclusion,
      repository: { full_name: repository?.full_name },
      head_repository: { full_name: head_repository?.full_name } };
  }
  if (!Array.isArray(value.tree) || typeof value.truncated !== "boolean") throw new Error("GitHub 回傳的檔案樹格式不完整。");
  return { sha: value.sha, truncated: value.truncated, tree: value.tree.map(({ path, sha, type }) => ({ path, sha, type })) };
}

export async function github(path) {
  const matched = path.match(route);
  if (!matched || [".", ".."].includes(matched[1])) throw new Error("查證路徑不在 peca12968 的提交與 CI 範圍。");
  const response = await fetch("https://api.github.com/" + path, {
    credentials: "omit", redirect: "error", signal: AbortSignal.timeout(15000),
    headers: { Accept: "application/vnd.github+json" },
  });
  if (response.status === 403 || response.status === 429) throw new Error("GitHub 目前限制這個查詢，可稍後再試或使用已擷取的資料。");
  if (response.status === 404) throw new Error("GitHub 找不到這筆公開紀錄。");
  if (!response.ok) throw new Error("GitHub 暫時無法完成查詢（HTTP " + response.status + "）。");
  return compact(path, await response.json());
}

export async function createAuditor(modules, indexURL = runtime.href) {
  const { loadPyodide } = await import(new URL("pyodide.mjs", runtime));
  const py = await loadPyodide({ indexURL });
  for (const file of ["verify.py", "bridge.py"]) py.FS.writeFile(file, modules[file]);
  py.runPython("from bridge import begin, receive, step");
  const begin = py.globals.get("begin");
  const receive = py.globals.get("receive");
  const step = py.globals.get("step");
  return {
    async audit(readme, resume, read, progress = () => {}) {
      const started = JSON.parse(begin(readme, resume));
      if (started.error) throw new Error(started.error);
      let requests = 0;
      for (;;) {
        const pending = JSON.parse(step());
        if (pending.report) return pending.report;
        const answers = {};
        for (let offset = 0; offset < pending.needed.length; offset += 4) {
          await Promise.all(pending.needed.slice(offset, offset + 4).map(async path => {
            if (requests >= packetLimit) {
              answers[path] = { error: "已達此輪查證上限。" };
              return;
            }
            requests += 1;
            try {
              const value = await read(path);
              answers[path] = value ? { value } : { error: "已擷取的資料未包含這筆紀錄。" };
            } catch (error) {
              answers[path] = { error: error.message || "無法取得查證資料。" };
            }
          }));
          progress(requests);
        }
        receive(JSON.stringify(answers));
      }
    },
  };
}