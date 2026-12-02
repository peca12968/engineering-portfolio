import { execFileSync } from "node:child_process";
import { copyFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [reference] = process.argv.slice(2);
if (!reference) throw new Error("Pass a checkout of the public assistant revision in sample.json");
const require = createRequire(import.meta.url);
const runtime = dirname(require.resolve("pyodide"));
const out = new URL("./dist/", import.meta.url);
await mkdir(new URL("runtime/", out), { recursive: true });
for (const file of ["index.html", "style.css", "engine.mjs", "workbench.mjs", "worker.mjs", "runtime-base.mjs", "pyodide-license.txt"]) {
  await copyFile(new URL(file, import.meta.url), new URL(file, out));
}
for (const file of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  await copyFile(join(runtime, file), new URL("runtime/" + file, out));
}
execFileSync(process.env.PYTHON || "python", [
  "-B", "-X", "utf8", fileURLToPath(new URL("package_browser.py", import.meta.url)),
  resolve(reference), fileURLToPath(out),
], { stdio: "inherit" });