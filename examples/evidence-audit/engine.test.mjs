import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createAuditor, github } from "./dist/engine.mjs";

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const snapshot = await read("./dist/snapshot.json");
const modules = await read("./dist/modules.json");
const gate = await createAuditor(modules, fileURLToPath(new URL("./dist/runtime/", import.meta.url)));

test("the browser executes the same report as the Python CLI on the real captured responses", async () => {
  assert.ok(snapshot.expect.projects.length > 0);
  const actual = await gate.audit(snapshot.readme, snapshot.resume, key => snapshot.responses[key]);
  assert.deepEqual(actual, snapshot.expect);
  assert.ok(actual.projects.some(project => project.repository === "VoiceTranslator"));
});

test("revision mismatch, missing files and unavailable data remain distinguishable", async () => {
  const voice = snapshot.expect.projects.find(project => project.repository === "VoiceTranslator");
  const prefix = "https://github.com/peca12968/VoiceTranslator/blob/";
  const wrong = "f".repeat(40);
  const modified = source => source.replaceAll(prefix + voice.ci.sha, prefix + wrong);
  const calls = [];
  async function read(path) {
    calls.push(path);
    return snapshot.responses[path];
  }
  const revised = await gate.audit(modified(snapshot.readme), modified(snapshot.resume), read);
  assert.deepEqual(revised.projects.find(row => row.repository === voice.repository).issues, ["revision_mismatch"]);
  assert.ok(!calls.some(path => path.includes("VoiceTranslator/git/trees/")));
  const removed = await gate.audit(snapshot.readme.replace("web-demo/check.mjs)", "web-demo/absent.mjs)"), snapshot.resume, read);
  const missing = removed.projects.find(row => row.repository === voice.repository);
  assert.deepEqual(missing.issues, ["file_missing"]);
  assert.deepEqual(missing.files.map(file => file.exists), [true, false]);

  const incomplete = await gate.audit(snapshot.readme, snapshot.resume, path =>
    path.includes("VoiceTranslator/actions/runs") ? undefined : snapshot.responses[path]);
  assert.deepEqual(incomplete.projects.find(row => row.repository === voice.repository).issues, ["source_unavailable"]);
  assert.ok(incomplete.projects.find(row => row.repository === voice.repository).files.every(file => file.exists === null));
  assert.equal(incomplete.projects.filter(row => row.issues.length).length, 1);
  assert.equal(incomplete.ok, false);
});

test("invalid resume does not request metadata; truncated trees request targeted subtrees", async () => {
  const voiceRun = snapshot.expect.projects.find(row => row.repository === "VoiceTranslator").ci.id;
  await assert.rejects(gate.audit(snapshot.readme, snapshot.resume.replace("runs/" + voiceRun, "runs/3"),
    () => assert.fail("No API request expected")), /Resume/u);
  const sha = "a".repeat(40);
  const root = "b".repeat(40);
  const dir = "c".repeat(40);
  const prefix = "repos/peca12968/Sample";
  const url = "https://github.com/peca12968/Sample";
  const readme = "| 作品 | 使用技術 | 可重現的情境 | 驗證 |\n| --- | --- | --- | --- |\n" +
    "| [Sample](" + url + ") | Node | 測試 | [實作](" + url + "/blob/" + sha + "/doc/a.md) " +
    "[測試](" + url + "/blob/" + sha + "/doc/test%20suite.js) [CI](" + url + "/actions/runs/12) |";
  const resume = "### 範例\n[實作](" + url.toLowerCase() + "/blob/" + sha + "/doc/a.md) [CI](" + url + "/actions/runs/12)";
  const upstream = {
    [prefix + "/actions/runs/12"]: { head_sha: sha, status: "completed", conclusion: "success",
      repository: { full_name: "peca12968/Sample" }, head_repository: { full_name: "peca12968/Sample" } },
    [prefix + "/git/trees/" + sha + "?recursive=1"]: { sha: root, truncated: true, tree: [] },
    [prefix + "/git/trees/" + root]: { sha: root, truncated: false,
      tree: [{ path: "doc", type: "tree", sha: dir }] },
    [prefix + "/git/trees/" + dir]: { sha: dir, truncated: false,
      tree: [{ path: "a.md", type: "blob" }, { path: "test suite.js", type: "blob" }] },
  };
  const calls = [];
  const result = await gate.audit(readme, resume, path => {
    calls.push(path);
    assert.ok(Object.hasOwn(upstream, path), path);
    return upstream[path];
  });
  assert.equal(result.ok, true);
  assert.equal(result.projects[0].files[1].path, "doc/test suite.js");
  assert.deepEqual(calls, Object.keys(upstream));
});

test("live requests only accept read-only public evidence endpoints and report rate limits", async () => {
  const real = globalThis.fetch;
  let requests = 0;
  globalThis.fetch = async (url, options) => {
    requests += 1;
    assert.equal(url, "https://api.github.com/repos/peca12968/VoiceTranslator/actions/runs/2");
    assert.equal(options.credentials, "omit");
    assert.equal(options.redirect, "error");
    return new Response(null, { status: 429 });
  };
  try {
    await assert.rejects(github("repos/other/project/actions/runs/2"), /範圍/u);
    await assert.rejects(github("repos/peca12968/../releases"), /範圍/u);
    await assert.rejects(github("repos/peca12968/VoiceTranslator/actions/runs/2"), /限制/u);
    assert.equal(requests, 1);
  } finally {
    globalThis.fetch = real;
  }
});