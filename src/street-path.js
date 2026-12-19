import * as T from "three";

// The apron is level. Beyond the gate the grade rises smoothly over four metres.
const start = 23.5, transition = 4, grade = 0.085;
const slope = d => grade * T.MathUtils.clamp((d - start) / transition, 0, 1);
function height(d) {
  const s = Math.max(0, d - start);
  return grade * (s < transition ? s * s / (2 * transition) : s - transition / 2);
}

export function raiseStreet(road) {
  const vertices = road.geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const depth = -vertices.getZ(i);
    if (depth <= start) continue;
    // Intersect each original camera ray with the uphill surface. Reusing its
    // texture coordinate keeps the paving registered to the source photo.
    let lo = start, hi = depth;
    for (let j = 0; j < 18; j++) {
      const d = (lo + hi) / 2;
      if (3.68 * (1 - d / depth) > height(d)) lo = d;
      else hi = d;
    }
    vertices.setXYZ(i, vertices.getX(i) * lo / depth, height(lo), -lo);
  }
  vertices.needsUpdate = true;
  road.geometry.computeVertexNormals();
  road.geometry.computeBoundingSphere();
}

// Keep the pedestrian left of the runner, clear the bollard before turning,
// then follow the bend beyond the gate. The fighter stays on the right apron.
const path = new T.CatmullRomCurve3([
  new T.Vector3(0.1, 0, -19.98),
  new T.Vector3(-0.02, 0, -23.65),
  new T.Vector3(-0.55, 0, -26.9),
  new T.Vector3(-2.26, 0, -33.5),
]);
const point = new T.Vector3();
const tangent = new T.Vector3();
const rotation = new T.Matrix4();
const shadowProjection = new T.Matrix4();

export function streetFrame(matrix, x, depth) {
  matrix.makeShear(0, 0, 0, 0, 0, -slope(depth));
  // A small allowance for the chord between adjacent paving triangles.
  matrix.setPosition(x, height(depth) + 0.005, -depth);
  return matrix;
}

export function bindWalk(walker, clip, wire, shadow, projection) {
  const track = clip.tracks.find(t => t.name === "Walker.position");
  const delta = new T.Vector3().fromArray(track.values, track.values.length - 3)
    .sub(new T.Vector3().fromArray(track.values));
  const heading = Math.atan2(delta.x, delta.z);
  walker.matrixAutoUpdate = wire.matrixAutoUpdate = false;
  return time => {
    const u = Math.min(time / clip.duration, 1);
    path.getPointAt(u, point);
    path.getTangentAt(u, tangent);
    const depth = -point.z;
    rotation.makeRotationY(Math.atan2(tangent.x, tangent.z) - heading);
    streetFrame(walker.matrix, point.x, depth);
    shadowProjection.copy(projection);
    shadowProjection.elements[13] = 0.003;
    shadow.matrix.copy(walker.matrix).multiply(shadowProjection).multiply(rotation);
    walker.matrix.multiply(rotation);
    wire.matrix.copy(walker.matrix);
    walker.matrixWorldNeedsUpdate = wire.matrixWorldNeedsUpdate =
      shadow.matrixWorldNeedsUpdate = true;
    return depth;
  };
}

export function runnerFrame(time, matrix) {
  const depth = 32.5 - 2.23 * time;
  const x = 0.86 - 0.15 * T.MathUtils.smoothstep(depth, 24, 29)
    - 0.4 * T.MathUtils.smoothstep(22 - depth, 0, 4);
  return streetFrame(matrix, x, depth);
}
