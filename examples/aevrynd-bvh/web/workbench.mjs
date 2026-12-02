import { createTerrain } from "./engine.mjs";

const el = id => document.getElementById(id);
const canvas = el("scene");
const status = el("status");
const context = canvas.getContext("2d");
const formatter = new Intl.NumberFormat("zh-TW");
const integer = value => formatter.format(value);
const coordinate = value => value.toFixed(2);
const colors = ["#59c8b0", "#8daef4"];
const keys = ["x", "y", "z", "dx", "dz", "limit"];
let terrain;
let model;
let projection;
let latest;

function message(text, error = false) {
  status.textContent = text;
  status.dataset.error = String(error);
}

function line(points, color, closed = false, fill = undefined) {
  context.beginPath();
  for (const [i, point] of points.entries()) {
    if (i === 0) context.moveTo(...point);
    else context.lineTo(...point);
  }
  if (closed) context.closePath();
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  context.strokeStyle = color;
  context.stroke();
}

function render() {
  if (!model || !context) return;
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.fillStyle = "#122730";
  context.fillRect(0, 0, width, height);
  const points = model.objects.flat();
  const xs = points.map(point => point[0]);
  const zs = points.map(point => point[2]);
  const minX = Math.min(...xs);
  const minZ = Math.min(...zs);
  const spanX = Math.max(...xs) - minX;
  const spanZ = Math.max(...zs) - minZ;
  const scale = Math.min((width - 34) / spanX, (height - 36) / spanZ);
  const marginX = (width - spanX * scale) / 2;
  const marginZ = (height - spanZ * scale) / 2;
  const project = ([x, , z]) => [marginX + (x - minX) * scale, marginZ + (z - minZ) * scale];
  projection = ([x, z]) => [(x - marginX) / scale + minX, (z - marginZ) / scale + minZ];

  for (const [id, object] of model.objects.entries()) {
    const outline = object.map(project);
    const color = colors[id];
    context.lineWidth = 1.3;
    line(outline, color, true, id === 0 ? "#204b4e" : "#2c3d5c");
    const mix = (a, b, f) => a.map((value, index) => value + (b[index] - value) * f);
    context.lineWidth = .65;
    context.globalAlpha = .5;
    for (let step = 1; step < 8; step += 1) {
      const fraction = step / 8;
      line([mix(outline[0], outline[1], fraction), mix(outline[3], outline[2], fraction)], color);
      line([mix(outline[0], outline[3], fraction), mix(outline[1], outline[2], fraction)], color);
    }
    context.globalAlpha = 1;
    context.fillStyle = "#f0f7fa";
    context.font = "600 13px system-ui";
    const center = mix(outline[0], outline[2], .5);
    context.fillText("地形 " + (id + 1), center[0] - 16, center[1] - 7);
  }
  if (!latest) return;
  const { ray, outcome } = latest;
  const start = project([ray.x, ray.y, ray.z]);
  context.fillStyle = "#f1c575";
  context.beginPath();
  context.arc(...start, 4, 0, Math.PI * 2);
  context.fill();
  if (!outcome.hit) return;
  const hit = project(outcome.hit.position);
  context.lineWidth = 1.8;
  line(outcome.hit.corners.map(project), "#ffe39a", true, "#6e5c37");
  context.setLineDash([3, 3]);
  line([start, hit], "#ffe39a");
  context.setLineDash([]);
  context.strokeStyle = "#fff2c8";
  context.beginPath();
  context.arc(...hit, 6.5, 0, Math.PI * 2);
  context.stroke();
}

function run() {
  const form = el("query");
  if (!model || !form.reportValidity()) return;
  const ray = Object.fromEntries(keys.map(key => [key, el(key).valueAsNumber]));
  try {
    const outcome = terrain.shoot(ray);
    latest = { outcome, ray };
    el("candidates").textContent = integer(outcome.candidates);
    el("nodes").textContent = integer(outcome.nodes);
    el("scan").textContent = integer(outcome.fullScan.tested);
    const hit = outcome.hit;
    el("hit").textContent = hit
      ? "命中地形 " + (hit.object + 1) + " · 三角形 " + integer(hit.triangle) + " · 距離 " + coordinate(hit.distance) +
        " · 位置 (" + hit.position.map(coordinate).join(", ") + ")"
      : "在此距離內沒有命中。";
    el("compare").textContent = outcome.agrees ? "BVH 與逐三角形掃描的命中結果一致。" : "兩種查詢的命中結果不同。";
    el("compare").dataset.error = String(!outcome.agrees);
    el("cache").textContent = "每個地形 " + integer(model.count) + " 個三角形 · 本次建立索引 " + outcome.builds +
      " 次 · 查詢後索引 " + integer(outcome.cacheAfter) + " 位元組";
    render();
    message("查詢完成。");
  } catch (error) {
    message(error.message, true);
  }
}

function setOrigin(x, y, z) {
  for (const [key, value] of Object.entries({ x, y, z })) el(key).value = coordinate(value);
}

function changeMesh() {
  const cells = Number(el("cells").value);
  model = terrain.build(cells);
  setOrigin(cells * .3125, 10, cells * .3125);
  run();
}

el("query").addEventListener("submit", event => {
  event.preventDefault();
  run();
});
el("cells").addEventListener("change", changeMesh);
el("second").addEventListener("click", () => {
  const [origin, , opposite] = model.objects[1];
  setOrigin((origin[0] + opposite[0]) / 2, 20, (origin[2] + opposite[2]) / 2);
  el("dx").value = "0";
  el("dz").value = "0";
  run();
});
el("clear").addEventListener("click", () => {
  terrain.clear();
  message("索引已清除。下次命中地形範圍時會重新建立。");
});
canvas.addEventListener("click", event => {
  if (!projection) return;
  const box = canvas.getBoundingClientRect();
  const [x, z] = projection([event.clientX - box.left, event.clientY - box.top]);
  el("x").value = coordinate(x);
  el("z").value = coordinate(z);
  run();
});
new ResizeObserver(render).observe(canvas);

try {
  terrain = await createTerrain();
  el("fields").disabled = false;
  changeMesh();
} catch (error) {
  message("無法啟動網格查詢。" + error.message, true);
}