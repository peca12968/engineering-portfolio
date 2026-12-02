#include <Aevrynd/Geometry3D.h>
#include <emscripten/emscripten.h>

#include <array>
#include <atomic>
#include <memory>
#include <utility>
#include <vector>

namespace Aevrynd {

template <class T>
class SingleThreadSnapshot {
public:
    std::shared_ptr<T> load(std::memory_order) const { return value_; }
    void store(std::shared_ptr<T> next, std::memory_order) { value_ = std::move(next); }
    std::shared_ptr<T> exchange(std::shared_ptr<T> next, std::memory_order) {
        return std::exchange(value_, std::move(next));
    }
    bool compare_exchange_strong(std::shared_ptr<T>& expected, std::shared_ptr<T> next,
                                 std::memory_order, std::memory_order) {
        if (expected != value_) {
            expected = value_;
            return false;
        }
        value_ = std::move(next);
        return true;
    }

private:
    std::shared_ptr<T> value_;
};

#include "model.inc"

namespace {
Mesh3D mesh;
MeshBounds3D bounds;
std::array<Transform3D, 2> placement;
std::vector<BvhTraversalItem> meshBvhTraversal_;
std::array<double, 23> result{};
std::array<Vec3, 3> triangle{};
int dimension = 0;

Vec3 vertex(const Matrix4& matrix, std::uint32_t index) {
    const auto& point = mesh.vertices[index];
    return TransformPoint(matrix, {point.x, point.y, point.z});
}

std::pair<SceneHit3D, SceneQueryStats3D> accelerated(Ray3D ray, float limit) {
    SceneQueryStats3D stats{};
    SceneHit3D closest{};
    const bool cullBackfaces = false;

    #include "traversal.inc"

    for (std::size_t i = 0; i < placement.size(); ++i) {
        testMesh(mesh, bounds, placement[i], SceneObjectType3D::Mesh, i);
    }
    return {closest, stats};
}

std::pair<SceneHit3D, std::size_t> exhaustive(Ray3D ray, float limit) {
    SceneHit3D best{};
    std::size_t tested = 0;
    for (std::size_t object = 0; object < placement.size(); ++object) {
        const Matrix4 matrix = placement[object].Matrix();
        for (std::size_t i = 0; i < mesh.indices.size(); i += 3) {
            const auto hit = RayIntersectsTriangle(ray, vertex(matrix, mesh.indices[i]),
                vertex(matrix, mesh.indices[i + 1]), vertex(matrix, mesh.indices[i + 2]),
                std::min(limit, best.distance), false);
            ++tested;
            if (hit) best = {SceneObjectType3D::Mesh, object, i / 3, hit.distance,
                ray.origin + ray.direction * hit.distance, hit.normal, hit.barycentric};
        }
    }
    return {best, tested};
}

float axis(Vec3 point, int selected) {
    return selected == 0 ? point.x : selected == 1 ? point.y : point.z;
}
}

extern "C" {

EMSCRIPTEN_KEEPALIVE int build_terrain(int cells) {
    if (cells != 16 && cells != 32 && cells != 64 && cells != 128) return 0;
    dimension = cells;
    const auto stride = static_cast<std::uint32_t>(cells + 1);
    Mesh3D next;
    next.vertices.reserve(stride * stride);
    next.indices.reserve(static_cast<std::size_t>(cells) * cells * 6);
    for (int z = 0; z <= cells; ++z) {
        for (int x = 0; x <= cells; ++x) {
            const float y = .15f * std::sin(float(x) * .2f) * std::cos(float(z) * .17f);
            next.vertices.push_back({float(x), y, float(z), 0, 0xffffffffu});
        }
    }
    for (std::uint32_t z = 0; z < stride - 1; ++z) {
        for (std::uint32_t x = 0; x < stride - 1; ++x) {
            const auto a = z * stride + x, b = a + 1, c = a + stride, d = c + 1;
            next.indices.insert(next.indices.end(), {a, c, b, b, c, d});
        }
    }
    mesh = std::move(next);
    bounds = mesh.Bounds();
    placement = {Transform3D{}, Transform3D{{cells * 1.5625f, 0, 0}, {0, .18f, 0}, {1.5f, 2.f, .75f}}};
    return static_cast<int>(mesh.indices.size() / 3);
}

EMSCRIPTEN_KEEPALIVE void clear_index() { mesh.TrimRaycastIndex(); }

EMSCRIPTEN_KEEPALIVE int shoot(float x, float y, float z, float dx, float dy, float dz, float limit) {
    if (!dimension || !std::isfinite(x) || !std::isfinite(y) || !std::isfinite(z) ||
        !std::isfinite(dx) || !std::isfinite(dy) || !std::isfinite(dz) || !std::isfinite(limit) || limit < 0)
        return 0;
    const Ray3D ray = MakeRay3D({x, y, z}, {dx, dy, dz});
    if (Length(ray.direction) < .0001f) return 0;
    const auto before = mesh.RaycastIndexBytes();
    const auto [hit, stats] = accelerated(ray, limit);
    const auto after = mesh.RaycastIndexBytes();
    const auto [baseline, tests] = exhaustive(ray, limit);
    const bool agrees = static_cast<bool>(hit) == static_cast<bool>(baseline) &&
        (!hit || (hit.objectIndex == baseline.objectIndex && std::abs(hit.distance - baseline.distance) <= .0001f));
    triangle = {};
    if (hit) {
        const auto matrix = placement[hit.objectIndex].Matrix();
        for (std::size_t i = 0; i < triangle.size(); ++i)
            triangle[i] = vertex(matrix, mesh.indices[hit.triangleIndex * 3 + i]);
    }
    result = {double(agrees), double(bool(hit)), double(hit.objectIndex), double(hit.triangleIndex),
        hit ? double(hit.distance) : 0.0, hit.position.x, hit.position.y, hit.position.z,
        hit.barycentric.x, hit.barycentric.y, hit.barycentric.z,
        double(stats.meshBvhBuilds), double(stats.meshBvhNodesTested), double(stats.meshTriangleCandidates),
        double(stats.trianglesTested), double(tests), double(before), double(after), double(bool(baseline)),
        double(baseline.objectIndex), baseline ? double(baseline.distance) : 0.0,
        double(stats.boundsTested), double(stats.boundsRejected)};
    return 1;
}

EMSCRIPTEN_KEEPALIVE double read_result(int index) {
    return index >= 0 && index < int(result.size()) ? result[index] : 0;
}

EMSCRIPTEN_KEEPALIVE float read_corner(int object, int corner, int coordinate) {
    if (object < 0 || object >= int(placement.size()) || corner < 0 || corner > 3) return 0;
    const float edge = static_cast<float>(dimension);
    const Vec3 corners[] = {{0, 0, 0}, {edge, 0, 0}, {edge, 0, edge}, {0, 0, edge}};
    return axis(TransformPoint(placement[object].Matrix(), corners[corner]), coordinate);
}

EMSCRIPTEN_KEEPALIVE float read_triangle(int point, int coordinate) {
    return point >= 0 && point < int(triangle.size()) ? axis(triangle[point], coordinate) : 0;
}
}
}