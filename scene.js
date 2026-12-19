import { root, locations, galleryURL, thumbnail, openScene, tabs } from "./catalog.js?v=grid1";

const name = document.body.dataset.scene;
const { title, viewer = name, video, videoTitle } = locations[name];
const isGate = name === "chinatown";
const dancing = name === "warning";
const walking = name === "walkers";
const shorePhoto = name === "walkers-photo";
const flying = name === "skyline-flight";
const harbour = viewer === "harbour";
const category = video ? "video" : "photo";
const viewerHeader = `
  <div class="viewer-bar">
    <a class="back" href="${galleryURL(category)}" aria-label="返回图库">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg>图库
    </a>
    <h1>${title}</h1>
    ${tabs(category)}
  </div>`;

// A shared scene link opens a lightweight poster. A gallery click already
// expresses intent, so it opens the interactive view in one tap.
if (location.protocol !== "file:" && new URLSearchParams(location.search).get("view") !== "3d") {
  document.body.classList.add("preview");
  document.body.innerHTML = `
    <header>${viewerHeader}</header>
    <main>
      <button class="poster" aria-label="打开${title} 3D 场景">
        <img src="${thumbnail(name)}" alt="${title}">
        <span>${video ? "播放 3D 动画" : "打开 3D 场景"}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </span>
      </button>
    </main>`;
  await new Promise((resolve) => {
    document.querySelector(".poster").addEventListener("click", resolve, { once: true });
  });
  document.body.classList.remove("preview");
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
    ${viewerHeader}
    <nav aria-label="显示方式">
      <button data-mode="model" aria-pressed="true">纹理模型</button>
      ${harbour ? '<button data-mode="clay" aria-pressed="false">白模</button>' : ""}
      <button data-mode="wire" aria-pressed="false">结构线框</button>
      <button data-mode="cloud" aria-pressed="false">深度点云</button>
    </nav>
  </header>
  <main>
    <canvas aria-label="三维场景，拖动或用方向键旋转" tabindex="0"></canvas>
    ${name === "skyline" ? `<a class="version" href="${openScene("skyline-flight")}">看哆啦戴竹蜻蜓飞行</a>` : ""}
    ${flying ? `<a class="version" href="${openScene("skyline")}">查看照片版</a>` : ""}
    ${walking ? `<a class="version" href="${openScene("walkers-photo")}">查看照片版</a>` : ""}
    ${shorePhoto ? `<a class="version" href="${openScene("walkers")}">查看视频版</a><a class="related" href="${new URL("IMG_7648.jpg", root)}" target="_blank" rel="noopener">高清原图 ↗</a>` : ""}
    ${video ? `<a class="related" href="${new URL(video, root)}${isGate ? "?v=duo1" : ""}${walking ? "?v=shore2" : ""}" target="_blank" rel="noopener" aria-label="视频：${videoTitle}（新窗口）">视频 · ${videoTitle} ↗</a>` : ""}
    ${name === "boat" ? `<a class="related" href="${new URL("Speedboat.jpg", root)}" target="_blank" rel="noopener">查看照片 ↗</a>` : ""}
    <div id="info">${name === "boat" ? "照片 · 估算深度" : "HEIC 静帧 · 单视角重建"}</div>
    <div id="angle"></div>
    <img class="loading-cover" src="${thumbnail(name)}" alt="">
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
