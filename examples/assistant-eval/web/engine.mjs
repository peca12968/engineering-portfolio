import runtimeBase from "./runtime-base.mjs";

const runtime = new URL(runtimeBase, import.meta.url);
export const maxInputBytes = 32 * 1024 * 1024;

export async function createGate(modules, indexURL = runtime.href) {
  const { loadPyodide } = await import(new URL("pyodide.mjs", runtime));
  const py = await loadPyodide({ indexURL });
  py.FS.mkdirTree("/gate-code/scripts");
  py.FS.mkdirTree("/gate-input");
  for (const file of ["regression.py", "web_adapter.py", "scripts/evaluate_understanding.py",
    "scripts/review_understanding.py", "scripts/evaluation_reports.py"]) {
    py.FS.writeFile("/gate-code/" + file, modules[file]);
  }
  py.runPython("import sys\nsys.path.insert(0, '/gate-code')\nfrom web_adapter import compare_files");
  const run = py.globals.get("compare_files");
  return {
    compare(inputs) {
      const written = [];
      try {
        for (const field of ["suite", "baseline", "candidate"]) {
          const bytes = inputs[field];
          if (!(bytes instanceof Uint8Array) || !bytes.byteLength || bytes.byteLength > maxInputBytes) {
            throw new Error("每個評測 JSON 檔案必須大於 0 且不超過 32 MiB。");
          }
          const path = "/gate-input/" + field;
          py.FS.writeFile(path, bytes);
          written.push(path);
        }
        const result = JSON.parse(run());
        if (result.error) throw new Error(result.error);
        return result;
      } finally {
        for (const path of written) py.FS.unlink(path);
      }
    },
  };
}