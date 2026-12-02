import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [revision] = process.argv.slice(2);
if (!revision) throw new Error("Pass the exact portfolio SHA or 'working' for local development.");
const require = createRequire(import.meta.url);
const runtime = dirname(require.resolve("pyodide"));
const out = new URL("./dist/", import.meta.url);
await mkdir(new URL("runtime/", out), { recursive: true });
for (const file of ["index.html", "style.css", "workbench.mjs", "worker.mjs", "engine.mjs", "runtime-base.mjs", "pyodide-license.txt"]) {
  await copyFile(new URL(file, import.meta.url), new URL(file, out));
}
for (const file of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  await copyFile(join(runtime, file), new URL("runtime/" + file, out));
}
const modules = {
  "verify.py": await readFile(new URL("../../verify.py", import.meta.url), "utf8"),
  "bridge.py": await readFile(new URL("bridge.py", import.meta.url), "utf8"),
};
await writeFile(new URL("modules.json", out), JSON.stringify(modules) + "\n");
execFileSync(process.env.PYTHON || "python", [
  "-B", "-X", "utf8", fileURLToPath(new URL("capture.py", import.meta.url)),
  fileURLToPath(new URL("snapshot.json", out)), revision,
], { stdio: "inherit" });