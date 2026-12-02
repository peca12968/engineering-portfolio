import load from "./mesh-core.mjs";

export async function createTerrain() {
  const native = await load();
  const vector = (read, ...keys) => [0, 1, 2].map(axis => read(...keys, axis));
  return {
    build(cells) {
      const count = native._build_terrain(cells);
      if (!count) throw new Error("請選擇 16、32、64 或 128 格網格。");
      return {
        count,
        objects: [0, 1].map(id => [0, 1, 2, 3].map(corner => vector(native._read_corner, id, corner))),
      };
    },
    clear() {
      native._clear_index();
    },
    shoot({ x, y, z, dx = 0, dz = 0, limit = 50 }) {
      if (!native._shoot(x, y, z, dx, -1, dz, limit)) throw new Error("請輸入有限座標與非負的查詢距離。");
      const value = native._read_result;
      const hit = value(1) ? {
        object: value(2), triangle: value(3), distance: value(4),
        position: [value(5), value(6), value(7)],
        barycentric: [value(8), value(9), value(10)],
        corners: [0, 1, 2].map(point => vector(native._read_triangle, point)),
      } : null;
      return {
        agrees: Boolean(value(0)), hit,
        builds: value(11), nodes: value(12), candidates: value(13), tested: value(14),
        fullScan: { tested: value(15), object: value(18) ? value(19) : null, distance: value(18) ? value(20) : null },
        cacheBefore: value(16), cacheAfter: value(17), boxes: value(21), boxMisses: value(22),
      };
    },
  };
}