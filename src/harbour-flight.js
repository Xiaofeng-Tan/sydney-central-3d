import * as T from "three";
import { flightDecals } from "./flight-decals.js";

const { sin, cos, PI } = Math;

// Port the supplied desk pet's rounded solids, collar pivot and ink outlines
// to scene geometry so orbit, perspective and model inspection all work.
function flyingPet() {
  const { faces, pocket, nose, bell } = flightDecals();
  const blue = 0x098ce3, white = 0xffffff, red = 0xeb1c14, yellow = 0xffcf12;
  const ink = new T.MeshBasicMaterial({ color: 0x0a0d14, side: T.BackSide });
  const solids = new Map();
  const outlines = [];
  function joint(parent, x, y, z) {
    const group = new T.Group();
    parent.add(group);
    group.position.set(x, y, z);
    return group;
  }
  function ball(parent, x, y, z, rx, ry, rz, color, map, power = 1, bend = 0) {
    const geometry = new T.SphereGeometry(1, 40, 24);
    const { position, uv } = geometry.attributes;
    const curve = v => Math.sign(v) * Math.abs(v) ** power;
    for (let i = 0; i < position.count; i++) {
      const a = curve(position.getX(i)), b = curve(position.getY(i)), c = curve(position.getZ(i));
      uv.setXY(i, a * 0.5 + 0.5, b * 0.5 + 0.5);
      position.setXYZ(i, a * rx, b * ry + bend * a * a, c * rz);
    }
    geometry.computeVertexNormals();
    const material = new T.ShaderMaterial({
      uniforms: { base: { value: new T.Color(color) }, paint: { value: map ?? null } },
      defines: map ? { PAINTED: 1 } : {},
      vertexShader: `
        varying vec3 n;
        varying vec3 decal;
        void main() {
          n = normalMatrix * normal;
          decal = vec3(uv, position.z);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        varying vec3 n;
        varying vec3 decal;
        uniform vec3 base;
        uniform sampler2D paint;
        void main() {
          vec3 rgb = base;
          #ifdef PAINTED
            vec4 mark = texture2D(paint, decal.xy, -.75);
            rgb = mix(rgb, mark.rgb, mark.a * smoothstep(0., 2., decal.z));
          #endif
          float light = dot(normalize(n), normalize(vec3(-.52,.82,.94)));
          vec3 shade = mix(vec3(.56,.64,.81), vec3(1.), smoothstep(-.18,-.03,light));
          gl_FragColor = vec4(rgb * shade * (1. + .11 * light), 1.);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new T.Mesh(geometry, material);
    parent.add(mesh);
    mesh.position.set(x, y, z);
    solids.set(mesh, material);
    const outline = new T.Mesh(geometry, ink);
    outline.scale.set(1 + 2 / rx, 1 + 2 / ry, 1 + 2 / rz);
    mesh.add(outline);
    outlines.push(outline);
    return mesh;
  }

  const body = new T.Group();
  const head = joint(body, 0, -23, 0);
  ball(body, 0, -46, 0, 42, 38, 36, blue, pocket, 0.72);
  ball(body, 0, -17, 0, 33, 13, 32, blue);
  ball(body, 0, -63, -35, 2, 2, 6, 0x0a0d14);
  ball(body, 0, -63, -43, 7, 7, 7, red);
  ball(body, 0, -23, 0, 39, 5.7, 38, red, null, 0.65, 5);
  const face = ball(head, 0, 59, 0, 62, 60, 59, blue, faces.smile, 0.94);
  ball(head, 0, 59, 64, 8, 8, 8, red, nose);
  ball(body, 0, -30, 43, 9, 9, 9, yellow, bell);
  const limbs = [];
  for (const side of [-1, 1]) {
    const arm = joint(body, side * 36, -26, 0);
    ball(arm, 0, -20, 0, 9.5, 24, 10, blue, null, 0.76);
    ball(arm, 0, -43, 0, 10, 10, 10, white);
    const leg = joint(body, side * 21, -65, 0);
    ball(leg, 0, -12, 0, 14, 15, 15, blue, null, 0.7);
    ball(leg, side * 4, -24, 5, 17.5, 7.5, 22, white, null, 0.58);
    limbs.push({ side, arm, leg });
  }

  // Parent the bamboo rotor to the skull, not to the flight path.
  ball(head, 0, 119, 0, 13, 5, 13, yellow);
  ball(head, 0, 132, 0, 2.7, 14, 2.7, yellow, null, 0.45);
  const rotor = joint(head, 0, 146, 0);
  ball(rotor, 0, 0, 0, 6, 5, 6, yellow);
  for (const side of [-1, 1])
    ball(rotor, side * 30, 0, 0, 30, 2.5, 9, yellow, null, 0.72).rotation.x = 0.23;

  const clay = new T.MeshStandardMaterial({ color: 0xe0e3e6 });
  const wire = new T.MeshBasicMaterial({ color: 0xffc486, wireframe: true });
  return {
    body,
    setMode(mode) {
      body.visible = mode !== "cloud";
      for (const outline of outlines) outline.visible = mode === "model";
      for (const [mesh, material] of solids)
        mesh.material = mode === "wire" ? wire : mode === "clay" ? clay : material;
    },
    pose(t) {
      const direction = Math.tanh(1.8 * cos(t));
      body.rotation.set(0.32 + 0.13 * cos(3 * t), direction * 0.86, -0.25 * direction + 0.11 * sin(4 * t), "ZXY");
      head.rotation.set(-0.17, -0.38 * direction, 0.09 * sin(5 * t));
      rotor.rotation.y = 42 * t;
      solids.get(face).uniforms.paint.value = cos(3 * t + 1.2) > 0.992 ? faces.blink : faces.smile;
      for (const { side, arm, leg } of limbs) {
        const wave = side === -1 ? Math.max(0, cos(2 * t)) ** 4 : 0;
        arm.rotation.z = side * (1.32 + 0.16 * sin(4 * t) + wave * (0.76 + 0.34 * sin(16 * t)));
        arm.rotation.x = -0.36;
        leg.rotation.x = 0.48 + side * 0.31 * sin(6 * t);
        leg.rotation.z = side * 0.13;
      }
    },
  };
}

export function harbourFlight(scene, distance, reduced, redraw) {
  const pet = flyingPet();
  scene.add(pet.body);
  const motion = document.querySelector("#motion");
  const slider = document.querySelector("#clip-time");
  const slow = document.querySelector("#slow");
  let playing = !reduced, speed = 1, progress = 0, mode;
  function pose() {
    // A closed 12-second path, near on the outward pass, far on return.
    const t = 2 * PI * progress - 0.52;
    const z = 14 + 9 * cos(t);
    const k = 1 - z / distance;
    pet.body.position.set(25 * sin(t) * k, (14.5 + 2.3 * sin(3 * t) - 1.6 * cos(t)) * k, z);
    pet.body.scale.setScalar(0.037 + 0.009 * cos(t));
    pet.pose(t);
    slider.value = Math.round(progress * 1000);
    redraw();
  }
  function controls() {
    motion.setAttribute("aria-pressed", String(playing));
    motion.textContent = playing ? "暂停飞行" : "继续飞行";
    slow.setAttribute("aria-pressed", String(speed < 1));
  }
  motion.onclick = () => { playing = !playing; controls(); };
  slow.onclick = () => { speed = speed === 1 ? 0.5 : 1; controls(); };
  slider.oninput = () => {
    playing = false;
    progress = slider.valueAsNumber / 1000;
    controls();
    pose();
  };
  controls();
  pose();
  return {
    target: pet.body.position,
    tick(dt, nextMode) {
      if (mode !== nextMode) {
        mode = nextMode;
        pet.setMode(mode);
        redraw();
      }
      if (!playing || !pet.body.visible) return;
      progress = (progress + Math.min(dt, 0.1) * speed / 12) % 1;
      pose();
    },
  };
}
