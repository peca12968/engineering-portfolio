import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const engine = JSON.parse(await readFile(new URL("../sample.json", import.meta.url), "utf8"));
const source = "https://raw.githubusercontent.com/peca12968/Aevrynd/" + engine.engine_sha + "/engine/native/include/Aevrynd/";
const fingerprints = {
  "Camera.h": "210078ab655a405317fadd1177103d310c2dca7ec504f0ed48e8b699cd37553f",
  "Geometry3D.h": "1ac796f82058c359de5bd4dc89c9451e43a6ac130601b3fc916a06fcd9caa297",
  "GeometryNormals3D.h": "d71f096f5ae081e6f219bd89bd70d2fe1cc345075eeaa3954d4091b7f7931b31",
  "Math.h": "00e44d164adbba33d0e41d3019e3391905be26775d096e74af2b74bcd81afdf5",
  "Mesh3D.h": "922432a9c0505caf865fb189a7df6a40dea742e31afd85745450e9f60f7370fc",
  "Renderer.h": "f0b8fcbbe329bcc2a5e0cd4491fc46d18737fce504726ea447bbf36a76638bb5",
  "Scene3D.h": "12050b42f215b5df5c8e7c702697ee14a618580f68c9c03c655c1a614ae2ccc0",
};
const [local] = process.argv.slice(2);
const headers = {};
for (const [name, expected] of Object.entries(fingerprints)) {
  let buffer;
  if (local) {
    buffer = await readFile(join(resolve(local), name));
  } else {
    const response = await fetch(source + name);
    if (!response.ok) throw new Error(name + " could not be fetched from the source commit: " + response.status);
    buffer = Buffer.from(await response.arrayBuffer());
  }
  if (createHash("sha256").update(buffer).digest("hex") !== expected) throw new Error("Unexpected Aevrynd source: " + name);
  headers[name] = buffer.toString("utf8").replaceAll("\r\n", "\n");
}

const generated = new URL("./generated/", import.meta.url);
const portable = new URL("Aevrynd/", generated);
const dist = new URL("./dist/", import.meta.url);
await mkdir(portable, { recursive: true });
await mkdir(dist, { recursive: true });
for (const name of ["Math.h", "Camera.h", "Geometry3D.h", "GeometryNormals3D.h"]) {
  await writeFile(new URL(name, portable), headers[name]);
}

function before(code, start, end) {
  const first = code.indexOf(start);
  const last = code.indexOf(end, first + start.length);
  if (first < 0 || last <= first) throw new Error("Missing verified C++ source block: " + start);
  return code.slice(first, last).trim();
}
function line(code, marker) {
  return before(code, marker, "\n");
}

const mesh = headers["Mesh3D.h"];
const scene = headers["Scene3D.h"];
const storage = "std::atomic<std::shared_ptr<const MeshRaycastIndex3D>> index;";
const data = before(mesh, "struct Transform3D ", "    static Mesh3D CreateUnitBox(");
if (!data.includes(storage)) throw new Error("Missing cache storage seam");
const model = [
  line(headers["Renderer.h"], "struct Vertex3D "),
  data.replace(storage, "SingleThreadSnapshot<const MeshRaycastIndex3D> index;"),
  "};",
  line(mesh, "inline MeshBounds3D TransformBounds("),
  before(scene, "enum class SceneObjectType3D ", "class Scene3D {"),
  line(scene, "struct BvhTraversalItem "),
  before(scene, "    static std::uint32_t BuildMeshBvhNode(", "    void InvalidateRaycastIndex()"),
].join("\n\n");
await writeFile(new URL("model.inc", generated), model + "\n");
await writeFile(new URL("traversal.inc", generated),
  before(scene, "        auto testTriangle=[&]", "        bvhTraversal_.clear();") + "\n");

const compiler = process.env.EMXX_PY ? process.env.PYTHON || "python" : process.env.EMXX || "em++";
const args = process.env.EMXX_PY ? [process.env.EMXX_PY] : [];
const compiled = spawnSync(compiler, [...args, "-std=c++20", "-O2", "--no-entry",
  "-sMODULARIZE=1", "-sEXPORT_ES6=1", "-sENVIRONMENT=web,node", "-sFILESYSTEM=0", "-sALLOW_MEMORY_GROWTH=1",
  "-I", fileURLToPath(generated), fileURLToPath(new URL("BvhDemo.cpp", import.meta.url)),
  "-o", fileURLToPath(new URL("mesh-core.mjs", dist)),
], { cwd: fileURLToPath(new URL(".", import.meta.url)), stdio: "inherit" });
if (compiled.error || compiled.status !== 0) throw compiled.error ?? new Error("Emscripten did not produce the browser build");
for (const name of ["index.html", "style.css", "engine.mjs", "workbench.mjs", "emscripten-license.txt"]) {
  await copyFile(new URL(name, import.meta.url), new URL(name, dist));
}
await writeFile(new URL("engine-source.json", dist), JSON.stringify({ engine: engine.engine_sha }) + "\n");