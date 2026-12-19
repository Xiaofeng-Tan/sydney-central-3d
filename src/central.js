import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
export async function start(modelBuffer, depthURL) {
  const $ = (s) => document.querySelector(s),
    canvas = $("canvas"),
    stage = $("main");
  const info = $("#info"),
    status = $("#status"),
    play = $("#play");
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(17, 1, 1, 1600);
  const dist = 532.5,
    deg = Math.PI / 180;
  let r,
    model,
    cloud,
    lines,
    mode = "model",
    yaw = 0,
    pitch = 0,
    mx = 0,
    my = 0,
    zoom = 1,
    spin = false,
    start = 0;
  const clamp = T.MathUtils.clamp;
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, 2.5));
    r.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov =
      (2 *
        Math.atan((512 / 3550) * Math.max(1, 0.75 / camera.aspect) * 1.038)) /
      deg;
    draw();
  }
  function draw() {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.position.set(
      mx + dist * Math.sin(yaw) * Math.cos(pitch),
      my + dist * Math.sin(pitch),
      dist * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(mx, my, 0);
    if (cloud)
      cloud.material.size =
        (stage.clientHeight / 768) *
        zoom *
        1.4 *
        Math.min(1, camera.aspect / 0.75);
    const crop = spin && mode === "model" && zoom === 1 && mx === 0 && my === 0;
    if (crop) {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      const unit = Math.min(w / 768, h / 1024) / 1.038;
      r.clear();
      r.setScissor(
        (w - 642 * unit) / 2,
        (h - 980 * unit) / 2,
        642 * unit,
        980 * unit,
      );
      r.setScissorTest(true);
    }
    r.render(scene, camera);
    if (crop) r.setScissorTest(false);
    $("#angle").textContent =
      `${(yaw / deg).toFixed(1)}°  /  ${Math.round(zoom * 100)}%`;
  }
  function stop() {
    spin = false;
    play.setAttribute("aria-pressed", "false");
    play.lastChild.textContent = "自动环绕";
    draw();
  }
  function frame(time) {
    if (!spin) return;
    yaw = 6.5 * deg * Math.sin((time - start) * 0.00046);
    pitch = 1.25 * deg * Math.sin((time - start) * 0.00092);
    draw();
    requestAnimationFrame(frame);
  }
  function toggle() {
    if (spin) {
      stop();
      return;
    }
    spin = true;
    start =
      performance.now() - Math.asin(clamp(yaw / deg / 6.5, -1, 1)) / 0.00046;
    play.setAttribute("aria-pressed", "true");
    play.lastChild.textContent = "暂停环绕";
    requestAnimationFrame(frame);
  }
  function reset() {
    stop();
    yaw = pitch = mx = my = 0;
    zoom = 1;
    draw();
  }
  function rotate(x, y) {
    yaw = clamp(yaw + x, -22 * deg, 22 * deg);
    pitch = clamp(pitch + y, -12 * deg, 12 * deg);
    draw();
  }
  function pan(dx, dy) {
    const k =
      (2 * dist * Math.tan((camera.fov * deg) / 2)) / stage.clientHeight / zoom;
    mx = clamp(mx - k * dx, -56, 56);
    my = clamp(my + k * dy, -76, 76);
  }
  function magnify(f, x, y) {
    const prev = zoom;
    zoom = clamp(zoom * f, 0.68, 5);
    const b = canvas.getBoundingClientRect();
    pan(
      (x - b.x - b.width / 2) * (1 - zoom / prev),
      (y - b.y - b.height / 2) * (1 - zoom / prev),
    );
    draw();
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
      let dx = e.x - prev.x,
        dy = e.y - prev.y;
      if (d > 0) {
        const [a, b] = pointers.values();
        pan(dx / 2, dy / 2);
        magnify(distance() / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      } else if (e.buttons === 2 || e.shiftKey) {
        pan(dx, dy);
        draw();
      } else
        rotate(
          (-dx * 0.0018) / Math.sqrt(zoom),
          (dy * 0.0016) / Math.sqrt(zoom),
        );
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
    $("#home").onclick = reset;
    play.onclick = toggle;
    window.onkeydown = (e) => {
      if (e.key === "Escape") reset();
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        stop();
        rotate(
          (+(e.key === "ArrowRight") - +(e.key === "ArrowLeft")) * 0.04,
          (+(e.key === "ArrowUp") - +(e.key === "ArrowDown")) * 0.03,
        );
      }
    };
    document.querySelectorAll("[data-mode]").forEach(
      (b) =>
        (b.onclick = () => {
          mode = b.dataset.mode;
          document
            .querySelectorAll("[data-mode]")
            .forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
          model.visible = mode === "model";
          lines.visible = mode === "wire";
          cloud.visible = mode === "cloud";
          info.textContent =
            mode === "cloud"
              ? "HEIC 原生视差 · 576 × 768 · 相对深度"
              : mode === "wire"
                ? "结构线框 · 单视角估算"
                : "HEIC 静帧 · 单视角重建";
          draw();
        }),
    );
  }
  async function boot() {
    r = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    r.outputColorSpace = T.SRGBColorSpace;
    const gltf = await new GLTFLoader().parseAsync(modelBuffer, "");
    model = gltf.scene;
    scene.add(model);
    let texture;
    lines = new T.Group();
    const mat = new T.LineBasicMaterial({
      color: 0x83dce2,
      opacity: 0.57,
      transparent: true,
    });
    model.traverse((m) => {
      if (!m.isMesh) return;
      m.material.map.anisotropy = Math.min(
        r.capabilities.getMaxAnisotropy(),
        8,
      );
      if (m.material.name === "Original") texture = m.material.map;
      if (m.name !== "Horizon")
        lines.add(
          new T.LineSegments(
            new T.EdgesGeometry(m.geometry, m.name.includes("cupola") ? 4 : 16),
            mat,
          ),
        );
    });
    lines.visible = false;
    scene.add(lines);
    const im = new Image();
    im.src = depthURL;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = 576;
    c.height = 768;
    const ctx = c.getContext("2d");
    ctx.drawImage(im, 0, 0);
    const disparity = ctx.getImageData(0, 0, 576, 768).data;
    const positions = [],
      uv = [];
    for (let j = 0; j < 768; j++)
      for (let i = 0; i < 576; i++) {
        const v = disparity[4 * (j * 576 + i)];
        if (v < 12) continue;
        const d = clamp((129 - v) * 5.4, -420, 440),
          k = (1 + d / 3550) * 0.2;
        positions.push((i + 0.5 - 288) * k, (384 - j - 0.5) * k, -d * 0.15);
        uv.push((i + 0.5) / 576, (j + 0.5) / 768);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    const pm = new T.PointsMaterial({
      size: 1.5,
      map: texture,
      sizeAttenuation: false,
    });
    pm.onBeforeCompile = (s) => {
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
    cloud = new T.Points(g, pm);
    scene.add(cloud);
    cloud.visible = false;
    setup();
    resize();
    window.addEventListener("resize", resize);
    status.hidden = true;
    document.body.classList.add("ready");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) toggle();
  }
  await boot();
}
