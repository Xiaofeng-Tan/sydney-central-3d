import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
export async function start(modelBuffer, depthURL) {
  const $ = (s) => document.querySelector(s),
    canvas = $("canvas"),
    stage = $("main"),
    info = $("#info"),
    status = $("#status");
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(23, 4 / 3, 0.4, 95);
  const deg = Math.PI / 180,
    dist = 23.25,
    clamp = T.MathUtils.clamp;
  const seek = $("#seek"),
    play = $("#play"),
    person = $("#person");
  let r,
    group,
    walker,
    mixer,
    lines,
    cloud,
    shadow,
    sun,
    sky,
    yaw = 0,
    pitch = 0,
    mx = 0,
    my = 0,
    zoom = 1;
  let mode = "model",
    playing = true,
    visible = true,
    time = 0,
    dirty = true,
    wireWalker,
    previous = 0;
  function resize() {
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.fov =
      (2 *
        Math.atan((384 / 1850) * Math.max(1, 4 / 3 / camera.aspect) * 1.025)) /
      deg;
    dirty = true;
  }
  function draw() {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[9] =
      (26 / 1850) * camera.projectionMatrix.elements[5];
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.set(
      mx + dist * Math.sin(yaw) * Math.cos(pitch),
      3.68 + my + dist * Math.sin(pitch),
      dist * Math.cos(yaw) * Math.cos(pitch) - dist,
    );
    camera.lookAt(mx, 3.68 + my, -dist);
    cloud.material.size =
      (stage.clientHeight / 576) *
      zoom *
      1.5 *
      Math.min(1, camera.aspect * 0.75);
    group.visible = mode === "model";
    cloud.visible = mode === "cloud";
    lines.visible = mode === "wire";
    walker.visible = visible;
    wireWalker.visible = visible && lines.visible;
    shadow.visible = visible && group.visible;
    if (visible) {
      mixer.setTime(Math.min(time, 319 / 30 - 0.0001));
      const inSun = T.MathUtils.smoothstep(walker.position.z, -24.6, -23.1);
      sun.intensity = 0.35 + 2.7 * inSun;
      sky.intensity = 1.05 + 0.86 * inSun;
      shadow.material.opacity = 0.08 + 0.38 * inSun;
      wireWalker.position.copy(walker.position);
      shadow.matrix
        .makeTranslation(0, 0.009, 0)
        .multiply(
          new T.Matrix4().set(
            1,
            -0.645,
            0,
            0,
            0,
            0,
            0,
            0,
            0,
            -0.315,
            1,
            0,
            0,
            0,
            0,
            1,
          ),
        )
        .multiply(
          new T.Matrix4().makeTranslation(...walker.position.toArray()),
        );
      shadow.matrixWorldNeedsUpdate = true;
      seek.value = Math.round(time * 30);
      $("#clock").textContent = time.toFixed(1) + " s";
    }
    r.render(scene, camera);
    dirty = false;
    $("#angle").textContent =
      `${(yaw / deg).toFixed(1)}°  /  ${Math.round(zoom * 100)}%`;
  }
  function tick(t) {
    if (playing && visible && mode !== "cloud" && t - previous >= 30) {
      time = (time + Math.min(0.12, (t - previous) / 1000)) % (320 / 30);
      dirty = true;
      previous = t;
    }
    if (dirty) draw();
    requestAnimationFrame(tick);
  }
  function reset() {
    yaw = pitch = mx = my = 0;
    zoom = 1;
    dirty = true;
  }
  function rotate(x, y) {
    yaw = clamp(yaw + x, -10 * deg, 10 * deg);
    pitch = clamp(pitch + y, -5 * deg, 5 * deg);
    dirty = true;
  }
  function pan(dx, dy) {
    const k =
      (2 * dist * Math.tan((camera.fov * deg) / 2)) / stage.clientHeight / zoom;
    mx = clamp(mx - k * dx, -6, 6);
    my = clamp(my + k * dy, -4.8, 4.8);
  }
  function magnify(f, x, y) {
    const prev = zoom;
    zoom = clamp(zoom * f, 0.6, 5);
    const b = canvas.getBoundingClientRect();
    pan(
      (x - b.x - b.width / 2) * (1 - zoom / prev),
      (y - b.y - b.height / 2) * (1 - zoom / prev),
    );
    dirty = true;
  }
  function refresh() {
    person.setAttribute("aria-pressed", String(visible));
    play.textContent = playing ? "暂停" : "播放";
    play.disabled = seek.disabled = !visible || mode === "cloud";
    person.disabled = mode === "cloud";
    dirty = true;
  }
  function setup() {
    const pointers = new Map();
    const distance = () => {
      const [a, b] = pointers.values();
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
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
        dirty = true;
      } else
        rotate(
          (-dx * 0.00038) / Math.sqrt(zoom),
          (dy * 0.00035) / Math.sqrt(zoom),
        );
    };
    canvas.onpointercancel =
      canvas.onpointerup =
      canvas.onlostpointercapture =
        (e) => pointers.delete(e.pointerId);
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onwheel = (e) => {
      e.preventDefault();
      magnify(Math.exp(-0.0018 * e.deltaY), e.clientX, e.clientY);
    };
    canvas.ondblclick = reset;
    $("#home").onclick = reset;
    play.onclick = () => {
      playing = !playing;
      refresh();
    };
    person.onclick = () => {
      visible = !visible;
      refresh();
    };
    seek.oninput = () => {
      time = Number(seek.value) / 30;
      playing = false;
      refresh();
    };
    window.onkeydown = (e) => {
      if (e.key === "Escape") reset();
      if (e.key.startsWith("Arrow") && e.target !== seek) {
        e.preventDefault();
        rotate(
          (+(e.key === "ArrowRight") - +(e.key === "ArrowLeft")) * 0.012,
          (+(e.key === "ArrowUp") - +(e.key === "ArrowDown")) * 0.01,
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
          info.textContent =
            mode === "cloud"
              ? "HEIC 视差 · 相对深度"
              : mode === "wire"
                ? "建筑结构与网格"
                : "照片纹理 · 单视角重建";
          refresh();
        }),
    );
    refresh();
  }
  async function boot() {
    r = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    const gltf = await new GLTFLoader().parseAsync(modelBuffer, "");
    group = gltf.scene;
    scene.add(group);
    walker = group.getObjectByName("Walker");
    mixer = new T.AnimationMixer(group);
    mixer.clipAction(gltf.animations[0]).play();
    walker.frustumCulled = false;
    shadow = new T.Mesh(
      walker.geometry,
      new T.MeshBasicMaterial({
        color: 0x141722,
        transparent: true,
        opacity: 0.45,
        depthFunc: T.LessDepth,
        side: T.DoubleSide,
      }),
    );
    shadow.material.forceSinglePass = true;
    shadow.morphTargetInfluences = walker.morphTargetInfluences;
    shadow.matrixAutoUpdate = false;
    shadow.frustumCulled = false;
    scene.add(shadow);
    wireWalker = new T.Mesh(
      walker.geometry,
      new T.MeshBasicMaterial({ color: 0xffc270, wireframe: true }),
    );
    wireWalker.morphTargetInfluences = walker.morphTargetInfluences;
    wireWalker.frustumCulled = false;
    scene.add(wireWalker);
    sky = new T.HemisphereLight(0xe3f4ff, 0xffead7, 2);
    scene.add(sky);
    sun = new T.DirectionalLight(0xfff1d6, 3);
    sun.position.set(0.645, 1, 0.315);
    scene.add(sun);
    let texture;
    lines = new T.Group();
    const mat = new T.LineBasicMaterial({
      color: 0x88e1d3,
      opacity: 0.52,
      transparent: true,
    });
    group.traverse((m) => {
      if (!m.isMesh || m === walker) return;
      m.material.map.anisotropy = 4;
      if (m.material.name === "Photo") texture = m.material.map;
      const angle = m.name.includes("tiles") ? 8 : 20;
      lines.add(
        new T.LineSegments(new T.EdgesGeometry(m.geometry, angle), mat),
      );
    });
    scene.add(lines);
    const im = new Image();
    im.src = depthURL;
    await im.decode();
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 576;
    const ctx = c.getContext("2d");
    ctx.drawImage(im, 0, 0);
    const disp = ctx.getImageData(0, 0, 768, 576).data,
      positions = [],
      uv = [];
    for (let j = 0; j < 576; j++)
      for (let i = 0; i < 768; i++) {
        const v = disp[4 * (j * 768 + i)],
          d = 23.25 + (150 - v) * 0.055;
        positions.push(
          ((((i + 0.5) * 4) / 3 - 512) * d) / 1850,
          3.68 + ((410 - ((j + 0.5) * 4) / 3) * d) / 1850,
          -d,
        );
        uv.push((i + 0.5) / 768, (j + 0.5) / 576);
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
    playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    setup();
    resize();
    window.addEventListener("resize", resize);
    draw();
    requestAnimationFrame(tick);
    status.hidden = true;
    document.body.classList.add("ready");
  }
  await boot();
}
