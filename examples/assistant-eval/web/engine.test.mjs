import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createGate } from "./dist/engine.mjs";

const read = async file => JSON.parse(await readFile(new URL(file, import.meta.url), "utf8"));
const modules = await read("./dist/modules.json");
const samples = await read("./dist/samples.json");
const expected = await read("../sample.json");
const gate = await createGate(modules, fileURLToPath(new URL("./dist/runtime/", import.meta.url)));
const encoder = new TextEncoder();

function inputs(candidate, suite = samples.suite) {
  return {
    suite: encoder.encode(suite),
    baseline: encoder.encode(JSON.stringify(samples.baseline)),
    candidate: encoder.encode(JSON.stringify(candidate)),
  };
}

test("browser gate runs the upstream evaluator for every published outcome", () => {
  assert.equal(samples.ref, expected.assistant_sha);
  for (const { scenario, ...result } of expected.scenarios) {
    assert.deepEqual(gate.compare(inputs(samples.variants[scenario])), result);
  }
});

test("input bytes, report bindings and strict JSON are checked, including after a failed run", () => {
  const candidate = structuredClone(samples.variants.regression);
  candidate.results[0].answer += "!";
  assert.throws(() => gate.compare(inputs(candidate)), /不能沿用舊評分/u);
  assert.throws(() => gate.compare(inputs(samples.variants.improved, samples.suite + " ")), /原始位元組與報告指紋不符/u);
  const mixed = inputs(samples.variants.improved);
  mixed.candidate = encoder.encode('{"results":[],"results":[]}');
  assert.throws(() => gate.compare(mixed), /重複欄位/u);
  assert.equal(gate.compare(inputs(samples.variants.improved)).verdict, "pass");
});