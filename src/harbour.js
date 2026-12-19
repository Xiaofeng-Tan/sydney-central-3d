import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { liveBoat } from "./live-boat.js";
import { beachDance } from "./beach-dance.js";
import { shoreWalk } from "./shore-walk.js";
import { harbourFlight } from "./harbour-flight.js";

// Match each model's projection and subject framing to its source photograph.
const shots = {
  lighthouse: {
    size: [1024, (1024 * 2010) / 2666],
    dist: 527,
    focus: [1.55, 21, -1],
    arc: 4.4,
  },
  boat: { size: [1024, 768], dist: 230, focus: [3.85, -9.5, -2.9] },
  beach: { size: [1024, 768], dist: 354, focus: [1, 0, -1] },
  warning: { size: [768, 1024], dist: 358, focus: [1.35, 10, -13], arc: 2.7 },
  walkers: { size: [768, 576], dist: 268, focus: [1.7, -2, 1] },
  "walkers-photo": { size: [768, 576], dist: 268, focus: [1.7, -9, 2] },
  bend: {
    size: [576, 768],
    dist: 107.2,
    focus: [1.35, 1, -7],
    estimated: true,
  },
  outbound: { size: [768, 576], dist: 268, focus: [4.2, 1.5, -8.5] },
  inlet: {
    size: [576, 768],
    dist: 268.5,
    focus: [1.28, 0, 9],
    estimated: true,
  },
  street: {
    size: [576, 768],
    dist: 107,
    focus: [1.52, 0, -9],
    estimated: true,
    arc: 2.3,
  },
  skyline: { size: [768, 576], dist: 107, focus: [1.2, 0, -12], arc: 2.3 },
  tram: {
    size: [576, 768],
    dist: 470,
    focus: [1.56, -5, -2],
    estimated: true,
    arc: 2.3,
  },
  wind: {
    size: [768, 576],
    dist: 267,
    focus: [2.4, 0, -4],
    estimated: true,
    arc: 2.3,
  },
  shops: {
    size: [768, 576],
    dist: 107,
    focus: [1.12, -2, 0],
    estimated: true,
    arc: 2.3,
  },
};
const background = new Set([
  "Backdrop",
  "Promenade",
  "Sky",
  "Ocean",
  "Gull",
  "Foreshore",
  "Coastal_road",
  "Grassy_bank",
  "Breakwater",
  "Rocks",
  "Hills",
  "Headland",
]);
export async function start(modelBuffer, depthURL, asset) {
  const $ = (s) => document.querySelector(s),
    stage = $("main"),
    canvas = $("canvas"),
    play = $("#play"),
    focus = $("#focus"),
    status = $("#status");
  const name = document.body.dataset.scene,
    boat = name === "boat",
    dancing = name === "warning",
    walking = name === "walkers",
    flying = name === "skyline-flight",
    reduced = matchMedia("(prefers-reduced-motion: reduce)").matches,
    {
      size: [W, H],
      dist,
      focus: closeup,
      arc = 3.4,
      estimated,
    } = shots[flying ? "skyline" : name];
  const rad = Math.PI / 180,
    clamp = T.MathUtils.clamp;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(20, 1, 1, 1200),
    clock = new T.Clock();
  const parts = [];
  let r,
    cloud,
    live,
    cloudHeight,
    mode = "model",
    spin = false,
    isolated = false,
    yaw = 0,
    pitch = 0,
    mx = 0,
    my = 0,
    zoom = 1,
    phase = 0,
    dirty = true;
  const clay = new T.MeshStandardMaterial({
    color: 0xd4d5d7,
    roughness: 0.92,
    side: T.DoubleSide,
  });
  const wires = new T.LineBasicMaterial({
    color: 0xffc486,
    transparent: true,
    opacity: 0.56,
  });
  const matte = new T.MeshBasicMaterial({
    color: 0x16212b,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    r.setSize(w, h, false);
    r.setPixelRatio(Math.min(2, devicePixelRatio));
    camera.aspect = w / h;
    camera.fov =
      (2 *
        Math.atan(
          ((H * 0.05) / dist) * Math.max(1, W / H / camera.aspect) * 1.055,
        )) /
      rad;
    dirty = true;
  }
  function draw() {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    const a = yaw * rad,
      b = pitch * rad;
    const target = isolated ? (boat ? live.boat.position : live?.target) : null;
    const tx = mx + (target?.x ?? 0);
    const ty = my + (target?.y ?? 0);
    const tz = target ? (boat ? 8.4 : 0) + target.z : 0;
    camera.position.set(
      tx + dist * Math.sin(a) * Math.cos(b),
      ty + dist * Math.sin(b),
      tz + dist * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(tx, ty, tz);
    cloud.material.size =
      (stage.clientHeight / cloudHeight) *
      zoom *
      1.4 *
      Math.min(1, (camera.aspect * H) / W);
    // Keep the outer edges of the single-view surfaces outside the automatic shot.
    const framed = spin && mode === "model" && !isolated && zoom === 1;
    if (framed) {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      const unit = Math.min(w / W, h / H) / 1.055;
      const fw = W * unit * 0.94,
        fh = H * unit * 0.955;
      r.clear();
      r.setScissor((w - fw) / 2, (h - fh) / 2, fw, fh);
      r.setScissorTest(true);
    }
    r.render(scene, camera);
    if (framed) r.setScissorTest(false);
    $("#angle").textContent =
      `${yaw.toFixed(1)}°  /  ${Math.round(zoom * 100)}%`;
    dirty = false;
  }
  function frame() {
    const dt = clock.getDelta();
    live?.tick(dt, mode, isolated);
    if (spin) {
      phase += Math.min(dt, 0.08) * 0.42;
      yaw = Math.sin(phase) * (isolated ? 12 : arc);
      pitch = 1.15 * Math.sin(2 * phase);
      dirty = true;
    }
    if (dirty) draw();
    requestAnimationFrame(frame);
  }
  function stop() {
    spin = false;
    play.setAttribute("aria-pressed", "false");
    play.lastChild.textContent = "自动环绕";
  }
  function reset() {
    stop();
    mx = my = yaw = pitch = phase = 0;
    zoom = 1;
    dirty = true;
  }
  function update() {
    cloud.visible = mode === "cloud";
    focus.disabled = cloud.visible;
    if (boat || dancing || walking || flying) {
      for (const id of ["#motion", "#clip-time", "#slow"])
        $(id).disabled = cloud.visible || !live;
    }
    focus.setAttribute("aria-pressed", String(isolated));
    for (const { m, tex, line, env } of parts) {
      m.visible =
        !cloud.visible &&
        (!env || (!isolated && (mode === "model" || m.name !== "Sky")));
      line.visible = m.visible && mode === "wire";
      m.material = mode === "wire" ? matte : mode === "clay" ? clay : tex;
    }
    $("#info").textContent =
      walking && mode === "model"
        ? "照片动画 · 4.8 秒循环"
        : dancing && !cloud.visible && mode === "model"
          ? live
            ? "SMPL 舞蹈 · 8 秒循环"
            : "舞蹈加载失败 · 可观看视频"
          : cloud.visible
            ? boat
              ? "视频参考帧 · 估算深度"
              : estimated
                ? "估算点云 · 相对深度"
                : "HEIC 视差 · 相对深度"
            : isolated
              ? "主体结构"
              : mode === "model"
                ? boat
                  ? live.fallback
                    ? "轨迹动画 · 视频贴图不可用"
                    : "实拍动态 · 1.77 秒循环"
                  : estimated
                    ? "HEIC 静帧 · 估算深度"
                    : "HEIC 静帧 · 单视角重建"
                : mode === "clay"
                  ? "白模 · 立体光照"
                  : "结构线框";
    if (flying && mode === "model")
      $("#info").textContent = "哆啦飞越维港 · 12 秒循环";
    document
      .querySelectorAll("[data-mode]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.mode === mode)),
      );
    dirty = true;
  }
  function rotate(dx, dy) {
    const limit = isolated ? 56 : 22;
    yaw = clamp(yaw + dx, -limit, limit);
    pitch = clamp(pitch + dy, -18, isolated ? 39 : 21);
    dirty = true;
  }
  function pan(dx, dy) {
    const k =
      (2 * dist * Math.tan((camera.fov * rad) / 2)) / stage.clientHeight / zoom;
    mx = clamp(mx - dx * k, -51, 51);
    my = clamp(my + dy * k, -H * 0.05, H * 0.05);
    dirty = true;
  }
  function magnify(f, x, y) {
    const prev = zoom;
    zoom = clamp(zoom * f, 0.57, 10);
    const b = canvas.getBoundingClientRect();
    pan(
      (x - b.x - b.width / 2) * (1 - zoom / prev),
      (y - b.y - b.height / 2) * (1 - zoom / prev),
    );
  }
  function setup() {
    const pointers = new Map();
    const distance = () => {
      const [a, b] = pointers.values();
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      stop();
      pointers.set(e.pointerId, e);
    };
    canvas.onpointermove = (e) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const d = pointers.size === 2 ? distance() : 0;
      pointers.set(e.pointerId, e);
      const dx = e.x - prev.x,
        dy = e.y - prev.y;
      if (d > 0) {
        const [a, b] = pointers.values();
        pan(dx / 2, dy / 2);
        magnify(distance() / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      } else if (e.buttons === 2 || e.shiftKey) {
        pan(dx, dy);
      } else
        rotate((-dx * 0.085) / Math.sqrt(zoom), (dy * 0.073) / Math.sqrt(zoom));
    };
    canvas.onpointercancel =
      canvas.onpointerup =
      canvas.onlostpointercapture =
        (e) => pointers.delete(e.pointerId);
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onwheel = (e) => {
      e.preventDefault();
      stop();
      magnify(Math.exp(-0.0018 * e.deltaY), e.clientX, e.clientY);
    };
    canvas.ondblclick = reset;
    $("#home").onclick = () => {
      isolated = false;
      reset();
      update();
    };
    play.onclick = () => {
      if (spin) {
        stop();
        return;
      }
      phase = Math.asin(clamp(yaw / (isolated ? 12 : arc), -1, 1));
      spin = true;
      play.setAttribute("aria-pressed", "true");
      play.lastChild.textContent = "暂停环绕";
    };
    focus.onclick = () => {
      isolated = !isolated;
      reset();
      if (isolated) {
        [zoom, mx, my] = flying ? [4.5, 0, 0] : closeup;
      }
      update();
    };
    window.onkeydown = (e) => {
      if (e.key === "Escape") $("#home").click();
      if (e.key.startsWith("Arrow") && e.target.type !== "range") {
        e.preventDefault();
        stop();
        rotate(
          (+(e.key === "ArrowRight") - +(e.key === "ArrowLeft")) * 2,
          (+(e.key === "ArrowUp") - +(e.key === "ArrowDown")) * 2,
        );
      }
    };
    document.querySelectorAll("[data-mode]").forEach(
      (b) =>
        (b.onclick = () => {
          if (b.dataset.mode === "cloud" && isolated) {
            isolated = false;
            reset();
          }
          mode = b.dataset.mode;
          update();
        }),
    );
  }
  async function boot() {
    r = new T.WebGLRenderer({
      canvas,
      stencil: dancing,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });

    const gltf = await new GLTFLoader().parseAsync(modelBuffer, "");
    const group = gltf.scene;
    scene.add(group);
    let texture;
    const list = [];
    group.traverse((o) => {
      if (o.isMesh) {
        list.push(o);
        if (o.material.name === "Photo") texture = o.material.map;
      }
    });
    if (flying)
      live = harbourFlight(scene, dist, reduced, () => {
        dirty = true;
      });
    if (boat)
      live = await liveBoat(gltf, asset, reduced, () => {
        dirty = true;
      });
    if (walking)
      live = shoreWalk(gltf, reduced, () => {
        dirty = true;
      });
    if (dancing) {
      try {
        live = await beachDance(scene, asset, reduced, () => {
          dirty = true;
        });
      } catch (error) {
        console.warn("Dance unavailable", error);
        $("#motion").textContent = "舞蹈不可用";
      }
    }
    for (const m of list) {
      m.material.map.anisotropy = Math.min(
        8,
        r.capabilities.getMaxAnisotropy(),
      );
      m.geometry.computeVertexNormals();
      const edge =
        m.name === "Ocean"
          ? new T.EdgesGeometry(m.geometry, 12)
          : new T.EdgesGeometry(m.geometry, 3);
      const line = new T.LineSegments(edge, wires);
      m.add(line);
      parts.push({
        m,
        line,
        tex: m.material,
        env: flying || (boat ? !m.name.startsWith("Vessel") : background.has(m.name)),
      });
    }
    scene.add(new T.HemisphereLight(0xe5f4ff, 0x8b8994, 1.3));
    const sun = new T.DirectionalLight(0xffe7cd, 2.6);
    sun.position.set(-1, 1, 0.62);
    scene.add(sun);
    const back = new T.DirectionalLight(0xa4cafa, 1.25);
    back.position.set(0.8, 0, -1);
    scene.add(back);
    const im = new Image();
    im.src = depthURL;
    await im.decode();
    const w = im.width,
      h = im.height,
      c = document.createElement("canvas");
    cloudHeight = h;
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(im, 0, 0);
    const dep = ctx.getImageData(0, 0, w, h).data,
      positions = [],
      uv = [];
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = (i + 0.5) / w,
          v = (j + 0.5) / h,
          value = dep[4 * (j * w + i)],
          d = estimated ? (125 - value) / 3.8 : (110 - value) * 0.2,
          k = 1 + d / dist;
        positions.push((u - 0.5) * W * 0.1 * k, (0.5 - v) * H * 0.1 * k, -d);
        uv.push(u, v);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    const mat = new T.PointsMaterial({
      size: 1.4,
      map: texture,
      sizeAttenuation: false,
    });
    mat.onBeforeCompile = (s) => {
      s.vertexShader =
        "varying vec2 vPhoto;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvPhoto=uv;",
        );
      s.fragmentShader =
        "varying vec2 vPhoto;\n" +
        s.fragmentShader.replace(
          "#include <map_particle_fragment>",
          "diffuseColor *= texture2D(map,vPhoto);",
        );
    };
    cloud = new T.Points(g, mat);
    scene.add(cloud);
    resize();
    window.addEventListener("resize", resize);
    setup();
    update();
    if (!reduced) play.onclick();
    draw();
    status.hidden = true;
    document.body.classList.add("ready");
    requestAnimationFrame(frame);
  }
  await boot();
}
