import { locations, thumbnail, openScene, tabs } from "./catalog.js?v=grid1";

const grid = document.querySelector("#gallery-grid");
const selectedCategory = () => location.hash === "#video" ? "video" : "photo";
document.querySelector("header").insertAdjacentHTML("beforeend", tabs(selectedCategory()));

function showGallery() {
  const category = selectedCategory();
  for (const tab of document.querySelectorAll("[data-category]")) {
    if (tab.dataset.category === category) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
  grid.dataset.list = category;
  const entries = Object.entries(locations).filter(
    ([, scene]) => Boolean(scene.video) === (category === "video"),
  );
  grid.innerHTML = entries.map(([id, scene], index) => `
    <a class="scene-card" data-id="${id}" href="${openScene(id)}">
      <div class="cover">
        <img src="${thumbnail(id)}" alt="" decoding="async" loading="${index < 4 ? "eager" : "lazy"}">
        ${scene.video ? `<span class="duration"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l15-9z"/></svg>${scene.duration}</span>` : ""}
      </div>
      <div class="caption">
        <span>${scene.title}</span>
        ${scene.video && scene.videoTitle !== scene.title ? `<small>${scene.videoTitle}</small>` : ""}
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
      </div>
    </a>`).join("");
}

grid.addEventListener("error", (event) => {
  if (event.target.matches("img")) {
    event.target.hidden = true;
    event.target.parentElement.insertAdjacentText("afterbegin", "预览暂不可用");
  }
}, true);
window.addEventListener("hashchange", () => {
  showGallery();
  window.scrollTo(0, 0);
});
showGallery();
