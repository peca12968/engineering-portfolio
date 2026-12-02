import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createTerrain } from "./dist/engine.mjs";

const native = JSON.parse(await readFile(new URL("../sample.json", import.meta.url), "utf8"));
const manifest = JSON.parse(await readFile(new URL("./dist/engine-source.json", import.meta.url), "utf8"));

test("original native probe's hit, reuse and rebuild agree with the compiled Aevrynd mesh code", async () => {
  const web = await createTerrain();
  assert.equal(manifest.engine, native.engine_sha);
  assert.equal(web.build(64).count, native.probe.triangles);
  const source = [{ x: 20, y: 10, z: 20 }, { x: 120, y: 20, z: 10 }, { x: 20, y: 10, z: 20 }];
  const checks = source.map((ray, index) => {
    if (index === 2) web.clear();
    return web.shoot(ray);
  });
  for (const [index, step] of checks.entries()) {
    const evidence = native.probe.stages[index];
    assert.ok(step.agrees);
    assert.equal(step.hit.object, evidence.object);
    assert.equal(step.builds, evidence.builds);
    assert.ok(step.candidates > 0 && step.candidates < 128);
    assert.equal(step.candidates, step.tested);
    assert.ok(step.nodes > 0 && step.cacheAfter > 0);
    assert.equal(step.cacheBefore > 0, !step.builds);
    assert.equal(step.fullScan.tested, native.probe.triangles * 2);
  }
  assert.equal(checks[0].cacheAfter, checks[1].cacheBefore);
  assert.equal(checks[0].cacheAfter, checks[2].cacheAfter);
});

test("accelerated results match an independent walk through every triangle for off-axis and missing rays", async () => {
  const web = await createTerrain();
  for (const cells of [16, 32, 64, 128]) {
    const model = web.build(cells);
    assert.equal(model.count, 2 * cells ** 2);
    const rays = [
      { x: cells * 0.32, y: 10, z: cells * 0.48, dx: 0.1, dz: 0.05 },
      { x: cells * 2, y: 20, z: cells * 0.29, dx: -0.05, dz: 0.03 },
      { x: -70, y: 10, z: -70 },
      { x: cells / 2, y: 10, z: cells / 3, limit: 1 },
    ];
    for (const [index, ray] of rays.entries()) {
      const result = web.shoot(ray);
      assert.ok(result.agrees);
      assert.equal(result.hit?.object ?? null, index < 2 ? index : null);
      assert.equal(result.fullScan.tested, model.count * 2);
      if (!result.hit) continue;
      const weights = result.hit.barycentric;
      assert.ok(Math.abs(weights.reduce((sum, value) => sum + value, 0) - 1) < 0.0001);
      for (const axis of [0, 1, 2]) {
        const reconstructed = result.hit.corners.reduce((sum, corner, index) => sum + corner[axis] * weights[index], 0);
        assert.ok(Math.abs(reconstructed - result.hit.position[axis]) < 0.0002);
      }
    }
  }
});
test("varied positions and directions keep the index and exhaustive query in agreement", async () => {
  const web = await createTerrain();
  web.build(64);
  let seed = 69173;
  function unit() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  }
  let hits = 0;
  let misses = 0;
  for (let i = 0; i < 64; i += 1) {
    const ray = {
      x: unit() * 220 - 10, y: 8 + unit() * 16, z: unit() * 90 - 20,
      dx: unit() * .5 - .25, dz: unit() * .5 - .25, limit: 30,
    };
    const result = web.shoot(ray);
    assert.ok(result.agrees, JSON.stringify(ray));
    if (result.hit) hits += 1;
    else misses += 1;
  }
  assert.ok(hits > 10 && misses > 10);
});
