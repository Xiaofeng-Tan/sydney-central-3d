import * as T from "three";
import { runnerFrame, raiseStreet } from "./street-path.js";

// The pulse of the original walk and the two new tracks share a 320-frame loop.
const ORIGIN = new T.Vector3(2, 0, -21.65);
const VERTICAL = new T.Vector3(0, 1, 0);
export const projectShadow = new T.Matrix4().set(
  1,
  -0.645,
  0,
  0,
  0,
  0,
  0,
  0.009,
  0,
  -0.315,
  1,
  0,
  0,
  0,
  0,
  1,
);

function createFighter(walker, frames) {
  const source = walker.geometry;
  const count = source.attributes.position.count;
  const stride = (count + 4) * 3; // two cuff and two knuckle markers after the body
  if (frames.length !== stride * 160)
    throw new Error("Unexpected SMPL clip size");
  const geom = new T.BufferGeometry();
  geom.setIndex(source.index);
  geom.setAttribute("color", source.attributes.color);
  const position = new T.BufferAttribute(new Float32Array(count * 3), 3);
  position.setUsage(T.DynamicDrawUsage);
  geom.setAttribute("position", position);
  const body = new T.Mesh(geom, walker.material);
  body.position.copy(ORIGIN);
  body.frustumCulled = false;
  const shell = new T.SphereGeometry(1, 16, 12);
  const fabric = new T.MeshStandardMaterial({
    color: 0xf04432,
    roughness: 0.49,
  });
  const tape = new T.MeshStandardMaterial({ color: 0xffefe0, roughness: 0.83 });
  const gloves = [0, 1].map(() => {
    const glove = new T.Mesh(shell, fabric),
      cuff = new T.Mesh(shell, tape);
    glove.scale.set(0.079, 0.106, 0.079);
    cuff.scale.set(0.057, 0.052, 0.057);
    body.add(glove, cuff);
    return { glove, cuff };
  });
  const mark = new Float32Array(12),
    axis = new T.Vector3();
  function pose(time) {
    const f = time * 15,
      a = Math.floor(f) % 160,
      b = (a + 1) % 160;
    const mix = f - Math.floor(f),
      start = a * stride,
      end = b * stride;
    for (let i = 0; i < stride; i++) {
      const val =
        ((1 - mix) * frames[start + i] + mix * frames[end + i]) / 4096;
      if (i < count * 3) position.array[i] = val;
      else mark[i - count * 3] = val;
    }
    position.needsUpdate = true;
    geom.computeVertexNormals();
    gloves.forEach(({ glove, cuff }, i) => {
      cuff.position.fromArray(mark, i * 6);
      glove.position.fromArray(mark, i * 6 + 3);
      axis.subVectors(glove.position, cuff.position).normalize();
      glove.quaternion.setFromUnitVectors(VERTICAL, axis);
      cuff.quaternion.copy(glove.quaternion);
    });
  }
  const shadow = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({
      color: 0x141722,
      transparent: true,
      opacity: 0.43,
      depthFunc: T.LessDepth,
      side: T.DoubleSide,
    }),
  );
  shadow.matrixAutoUpdate = false;
  shadow.matrix
    .copy(projectShadow)
    .multiply(new T.Matrix4().makeTranslation(...ORIGIN.toArray()));
  shadow.frustumCulled = false;
  shadow.material.forceSinglePass = true;
  const wire = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({ color: 0xffc270, wireframe: true }),
  );
  wire.position.copy(ORIGIN);
  wire.frustumCulled = false;
  return { body, wire, shadow, pose };
}

function createRunner(atlas) {
  atlas.colorSpace = T.SRGBColorSpace;
  atlas.repeat.set(1 / 6, 1 / 4);
  atlas.generateMipmaps = false;
  atlas.minFilter = T.LinearFilter;
  const plane = new T.PlaneGeometry(1.18, 2.006);
  // Align the lowest opaque shoe pixel in the 24-frame atlas with the road.
  plane.translate(-0.02, 0.846, 0);
  const runner = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      map: atlas,
      transparent: true,
      alphaTest: 0.18,
      side: T.DoubleSide,
    }),
  );
  runner.material.forceSinglePass = true;
  runner.matrixAutoUpdate = false;
  const shade = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      color: 0x151321,
      map: atlas,
      alphaTest: 0.2,
      transparent: true,
      side: T.DoubleSide,
    }),
  );
  shade.matrixAutoUpdate = false;
  shade.material.forceSinglePass = true;
  // Keep the runner inside the source photograph as he passes the near curb.
  runner.material.clippingPlanes = shade.material.clippingPlanes = [
    new T.Plane(new T.Vector3(0, 1, -358 / 1850), -3.68).normalize(),
  ];
  function pose(time) {
    const frame = Math.floor(32 * time) % 24;
    atlas.offset.set((frame % 6) / 6, (3 - Math.floor(frame / 6)) / 4);
    runnerFrame(time, runner.matrix);
    runner.matrixWorldNeedsUpdate = true;
    const z = runner.matrix.elements[14];
    const brightness = T.MathUtils.smoothstep(z, -24.5, -23);
    const opacity =
      T.MathUtils.smoothstep(time, 0, 0.28) *
      (1 - T.MathUtils.smoothstep(time, 10.2, 10.65));
    runner.material.color.setScalar(0.41 + 0.59 * brightness);
    runner.material.opacity = opacity;
    shade.material.opacity = opacity * (0.08 + 0.36 * brightness);
    shade.matrix.copy(runner.matrix).multiply(projectShadow);
    shade.matrixWorldNeedsUpdate = true;
  }
  return { runner, shade, pose };
}

export async function performanceTracks(scene, group, walker, asset) {
  const loader = new T.TextureLoader();
  const [data, atlas, patch] = await Promise.all([
    fetch(asset("muay-thai.bin")).then((r) => {
      if (!r.ok) throw new Error("Motion unavailable");
      return r.arrayBuffer();
    }),
    loader.loadAsync(asset("jogger.webp")),
    loader.loadAsync(asset("street-clean.webp")),
  ]);
  const road = group.getObjectByName("Street_paving");
  raiseStreet(road);
  // Replace only the original runner's footprint and baked shadow in the paving.
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  const original = road.material.map;
  canvas.width = original.image.width;
  canvas.height = original.image.height;
  ctx.drawImage(original.image, 0, 0);
  ctx.drawImage(patch.image, 720, 1140);
  const surface = new T.CanvasTexture(canvas);
  surface.flipY = false;
  surface.colorSpace = T.SRGBColorSpace;
  surface.anisotropy = 4;
  road.material = road.material.clone();
  road.material.map = surface;
  patch.dispose();
  const fighter = createFighter(walker, new Int16Array(data));
  const jog = createRunner(atlas);
  scene.add(fighter.body, fighter.wire, fighter.shadow, jog.runner, jog.shade);
  let last = -1;
  return (time, mode, thai, running) => {
    fighter.body.visible = fighter.shadow.visible = thai && mode === "model";
    fighter.wire.visible = thai && mode === "wire";
    if (thai && time !== last) {
      fighter.pose(time);
      last = time;
    }
    jog.runner.visible = jog.shade.visible = running && mode === "model";
    if (jog.runner.visible) jog.pose(time);
  };
}
