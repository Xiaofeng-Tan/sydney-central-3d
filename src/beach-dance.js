import * as T from "three";

// A loop of posed SMPL meshes. The header describes frame count, vertex
// count, triangle index count and sample rate; positions use 4096 units/m.
export async function beachDance(scene, asset, reduced, invalidate) {
  const response = await fetch(asset("beach-dance.bin"));
  if (!response.ok) throw new Error(`Dance: HTTP ${response.status}`);
  const data = await response.arrayBuffer();
  const [frames, vertices, indices, fps] = new Uint32Array(data, 0, 4);
  const stride = vertices * 3;
  const rgbOffset = 16 + indices * 2;
  const positions = new Int16Array(data, rgbOffset + stride);
  if (!fps || !frames || positions.length !== stride * frames)
    throw new Error("Invalid dance clip");

  const geometry = new T.BufferGeometry();
  geometry.setIndex(
    new T.BufferAttribute(new Uint16Array(data, 16, indices), 1),
  );
  const rgb = new Uint8Array(data, rgbOffset, stride);
  const colors = new Float32Array(stride);
  const color = new T.Color();
  for (let i = 0; i < stride; i += 3)
    color
      .setRGB(
        rgb[i] / 255,
        rgb[i + 1] / 255,
        rgb[i + 2] / 255,
        T.SRGBColorSpace,
      )
      .toArray(colors, i);
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  const xyz = new T.BufferAttribute(new Float32Array(stride), 3);
  xyz.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("position", xyz);
  const materials = {
    model: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 }),
    clay: new T.MeshStandardMaterial({ color: 0xd4d5d7, roughness: 0.92 }),
    wire: new T.MeshBasicMaterial({ color: 0xffad65, wireframe: true }),
  };
  const body = new T.Mesh(geometry, materials.model);
  body.name = "Beach dancer";
  body.frustumCulled = false;
  body.scale.setScalar(16.8);
  body.position.set(15.1, -30.3, 27);
  body.updateMatrix();
  // Project towards the right like the sign's shadow. Stencil prevents
  // overlapping triangles from darkening the same patch of sand twice.
  const shadow = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      color: 0x181423,
      opacity: 0.53,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      stencilWrite: true,
      stencilFunc: T.EqualStencilFunc,
      stencilRef: 0,
      stencilZPass: T.IncrementStencilOp,
    }),
  );
  shadow.material.forceSinglePass = true;
  shadow.matrixAutoUpdate = false;
  shadow.frustumCulled = false;
  shadow.matrix
    .copy(body.matrix)
    .multiply(
      new T.Matrix4().set(
        1,
        0.31,
        0,
        0,
        0,
        -0.085,
        -0.16,
        0,
        0,
        0.08,
        0.46,
        -0.06,
        0,
        0,
        0,
        1,
      ),
    );
  scene.add(body, shadow);
  const button = document.querySelector("#motion");
  const seek = document.querySelector("#clip-time");
  const slow = document.querySelector("#slow");
  const duration = frames / fps;
  let playing = !reduced,
    rate = 1,
    time = 0,
    last = -1;
  function refresh() {
    button.textContent = playing ? "暂停舞蹈" : "播放舞蹈";
    button.setAttribute("aria-pressed", String(playing));
    slow.setAttribute("aria-pressed", String(rate === 0.5));
    invalidate();
  }
  button.onclick = () => {
    playing = !playing;
    refresh();
  };
  slow.onclick = () => {
    rate = rate === 1 ? 0.5 : 1;
    refresh();
  };
  seek.oninput = () => {
    playing = false;
    time = (Number(seek.value) / 1000) * duration;
    refresh();
  };
  refresh();
  return {
    tick(dt, mode, isolated) {
      body.visible = mode !== "cloud";
      shadow.visible = mode === "model" && !isolated;
      if (!body.visible) return;
      body.material = materials[mode];
      if (playing) time = (time + Math.min(dt, 0.1) * rate) % duration;
      if (time === last) return;
      last = time;
      const sample = time * fps;
      const a = Math.floor(sample) % frames;
      const f = sample - Math.floor(sample);
      const start = a * stride,
        end = ((a + 1) % frames) * stride;
      for (let j = 0; j < stride; j++)
        xyz.array[j] =
          ((1 - f) * positions[start + j] + f * positions[end + j]) / 4096;
      xyz.needsUpdate = true;
      geometry.computeVertexNormals();
      seek.value = Math.round((1000 * time) / duration);
      invalidate();
    },
  };
}
