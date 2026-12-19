const root = new URL("./", import.meta.url);
const icon = document.createElement("link");
icon.rel = "icon";
icon.href =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#153833"/><path d="M16 4 27 10v12L16 28 5 22V10z M5 10l11 6 11-6 M16 16v12" stroke="#92e4cd" stroke-width="2" fill="none"/></svg>',
  );
document.head.append(icon);
const locations = {
  central: { title: "中央车站", path: "/sydney-central-3d/" },
  chinatown: {
    title: "唐人街",
    path: "/chinatown-3d/",
    video: "assets/chinatown-thai.mp4",
    videoTitle: "上坡与泰拳",
  },
  lighthouse: { title: "日出灯塔", path: "/lighthouse-3d/", viewer: "harbour" },
  boat: {
    title: "快艇掠海",
    path: "/sydney-central-3d/boat/",
    viewer: "harbour",
  },
  beach: {
    title: "山海沙滩",
    path: "/sydney-central-3d/beach/",
    viewer: "harbour",
  },
  warning: {
    title: "海滩警示牌",
    path: "/sydney-central-3d/warning/",
    viewer: "harbour",
    video: "assets/beach-dance.mp4",
    videoTitle: "SMPL 舞蹈",
  },
  "walkers-photo": {
    title: "迎浪漫步",
    path: "/sydney-central-3d/walkers-photo/",
    viewer: "harbour",
  },
  walkers: {
    title: "迎浪漫步",
    path: "/sydney-central-3d/walkers/",
    viewer: "harbour",
    video: "assets/shore-walk.mp4",
    videoTitle: "迎浪漫步",
  },
  bend: {
    title: "临海弯道",
    path: "/sydney-central-3d/bend/",
    viewer: "harbour",
  },
  outbound: {
    title: "快艇出湾",
    path: "/sydney-central-3d/outbound/",
    viewer: "harbour",
  },
  inlet: {
    title: "静水小湾",
    path: "/sydney-central-3d/inlet/",
    viewer: "harbour",
  },
  street: {
    title: "街道与巴士",
    path: "/sydney-central-3d/street/",
    viewer: "harbour",
  },
  skyline: {
    title: "维港天际线",
    path: "/sydney-central-3d/skyline/",
    viewer: "harbour",
  },
  "skyline-flight": {
    title: "维港飞行",
    path: "/sydney-central-3d/skyline-flight/",
    viewer: "harbour",
    video: "assets/harbour-flight.mp4",
    videoTitle: "哆啦飞越维港",
  },
  tram: {
    title: "香港电车",
    path: "/sydney-central-3d/tram/",
    viewer: "harbour",
  },
  wind: {
    title: "海上风场",
    path: "/sydney-central-3d/wind/",
    viewer: "harbour",
  },
  shops: {
    title: "澳门街铺",
    path: "/sydney-central-3d/shops/",
    viewer: "harbour",
  },
};
const name = document.body.dataset.scene;
const { title, viewer = name, video, videoTitle } = locations[name];
const isGate = name === "chinatown";
const dancing = name === "warning";
const walking = name === "walkers";
const shorePhoto = name === "walkers-photo";
const flying = name === "skyline-flight";
const harbour = viewer === "harbour";
const categories = { photo: [], video: [] };
for (const [id, location] of Object.entries(locations)) {
  categories[location.video ? "video" : "photo"].push(
    `<a href="${location.path}" ${id === name ? 'aria-current="page"' : ""}>${location.title}</a>`,
  );
}

const streetControls = `
  <div class="actors">
    <select id="person" aria-label="SMPL 动作">
      <option value="both">上坡 + 泰拳</option>
      <option value="thai">泰拳表演</option>
      <option value="walk">SMPL 上坡</option>
      <option value="none">隐藏 SMPL</option>
    </select>
    <button id="jog" aria-pressed="true">跑者</button>
    <button id="closeup" aria-pressed="false">近景</button>
    <button id="orbit" aria-pressed="false">自动环绕</button>
  </div>
  <div class="transport">
    <button id="play">暂停</button>
    <input id="seek" aria-label="动画时间" type="range" min="0" max="319" value="0" step="1">
    <span id="clock">0.0 s</span>
  </div>`;
const stationControls = `
  <button id="play" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-27 12 12)"/><circle cx="12" cy="12" r="2"/></svg>自动环绕</button>`;
const liveControls = `
  <div class="transport">
    <button id="motion" aria-pressed="false">播放动态</button>
    <input id="clip-time" type="range" min="0" max="1000" value="0" aria-label="${title}动画进度">
    <button id="slow" aria-pressed="false">慢放</button>
  </div>`;

document.body.innerHTML = `
  <header>
    <div class="scene-list" role="navigation" aria-label="3D 场景">
      <div class="categories" role="group" aria-label="场景分类">
        <button data-category="photo" aria-controls="places">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.6"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>
          照片 <span>${categories.photo.length}</span>
        </button>
        <button data-category="video" aria-controls="places">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>
          视频 <span>${categories.video.length}</span>
        </button>
      </div>
      <div class="scene-strip">
        <button id="prev-places" aria-label="向左浏览场景">‹</button>
        <div class="places" id="places"></div>
        <button id="next-places" aria-label="向右浏览场景">›</button>
      </div>
    </div>
    <nav aria-label="显示方式">
      <button data-mode="model" aria-pressed="true">纹理模型</button>
      ${harbour ? '<button data-mode="clay" aria-pressed="false">白模</button>' : ""}
      <button data-mode="wire" aria-pressed="false">结构线框</button>
      <button data-mode="cloud" aria-pressed="false">深度点云</button>
    </nav>
  </header>
  <main>
    <canvas aria-label="三维场景，拖动或用方向键旋转" tabindex="0"></canvas>
    ${name === "skyline" ? `<a class="version" href="${locations["skyline-flight"].path}">看哆啦戴竹蜻蜓飞行</a>` : ""}
    ${flying ? `<a class="version" href="${locations.skyline.path}">查看照片版</a>` : ""}
    ${walking ? `<a class="version" href="${locations["walkers-photo"].path}">查看照片版</a>` : ""}
    ${shorePhoto ? `<a class="version" href="${locations.walkers.path}">查看视频版</a><a class="related" href="${new URL("IMG_7648.jpg", root)}" target="_blank" rel="noopener">高清原图 ↗</a>` : ""}
    ${video ? `<a class="related" href="${new URL(video, root)}${isGate ? "?v=duo1" : ""}${walking ? "?v=shore2" : ""}" target="_blank" rel="noopener" aria-label="视频：${videoTitle}（新窗口）">视频 · ${videoTitle} ↗</a>` : ""}
    ${name === "boat" ? `<a class="related" href="${new URL("Speedboat.jpg", root)}" target="_blank" rel="noopener">查看照片 ↗</a>` : ""}
    <div id="info">${name === "boat" ? "照片 · 估算深度" : "HEIC 静帧 · 单视角重建"}</div>
    <div id="angle"></div>
    <div id="status" role="status">正在载入${title}…</div>
  </main>
  <footer>
    <p>拖动旋转　滚轮或双指缩放　右键或双指平移</p>
    <div class="group">
      ${dancing || walking || flying ? liveControls : ""}
      ${harbour ? '<button id="focus" aria-pressed="false">只看主体</button>' : ""}
      ${isGate ? streetControls : stationControls}
      <button id="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/></svg>原始视角</button>
    </div>
  </footer>`;

const places = document.querySelector(".places");
const previous = document.querySelector("#prev-places");
const next = document.querySelector("#next-places");
function updateArrows() {
  previous.disabled = places.scrollLeft < 1;
  next.disabled =
    places.scrollLeft + places.clientWidth >= places.scrollWidth - 1;
}
for (const [button, direction] of [
  [previous, -1],
  [next, 1],
]) {
  button.onclick = () =>
    places.scrollBy({ left: direction * places.clientWidth * 0.85 });
}
places.addEventListener("scroll", updateArrows);
function centerCurrent() {
  places
    .querySelector("[aria-current]")
    ?.scrollIntoView({ block: "nearest", inline: "center" });
  updateArrows();
}
const categoryButtons = document.querySelectorAll("[data-category]");
function showCategory(category) {
  for (const button of categoryButtons) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.category === category),
    );
  }
  places.parentElement.dataset.list = category;
  places.innerHTML = categories[category].join("");
  places.scrollLeft = 0;
  centerCurrent();
}
for (const button of categoryButtons) {
  button.onclick = () => showCategory(button.dataset.category);
}
showCategory(video ? "video" : "photo");
new ResizeObserver(centerCurrent).observe(places);

const status = document.querySelector("#status");
try {
  const modelName = flying ? "skyline" : name;
  const model = new URL(`assets/${modelName}.glb`, root);
  if (name === "boat") model.searchParams.set("v", "still1");
  if (walking) model.searchParams.set("v", "shore2");
  const response = await fetch(model);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = Number(response.headers.get("content-length"));
  const reader = response.body.getReader();
  const parts = [];
  let received = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    parts.push(value);
    received += value.length;
    if (bytes > 0)
      status.textContent = `正在载入${title} · ${Math.min(100, Math.round((100 * received) / bytes))}%`;
  }
  status.textContent = "正在准备 3D 场景…";
  const { start } = await import(`./build/${viewer}.js?v=${isGate ? "duo1" : "still1"}`);
  await start(
    await new Blob(parts).arrayBuffer(),
    new URL(`assets/${shorePhoto ? "walkers" : modelName}-depth.png`, root).href,
    (file) => new URL(`assets/${file}`, root).href,
  );
} catch (err) {
  console.error(err);
  status.hidden = false;
  status.innerHTML =
    '载入失败，请检查网络和 WebGL 2 支持。<a href="">重新加载</a>';
}
