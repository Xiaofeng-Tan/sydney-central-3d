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
  central: { title: "中央车站", path: "/sydney-central-3d/central/" },
  chinatown: {
    title: "唐人街",
    path: "/chinatown-3d/",
    video: "assets/chinatown-thai.mp4",
    duration: "0:11",
    videoTitle: "上坡与泰拳",
  },
  lighthouse: { title: "日出灯塔", path: "/lighthouse-3d/", viewer: "harbour" },
  boat: {
    title: "快艇掠海",
    path: "/sydney-central-3d/boat/",
    still: true,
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
    duration: "0:08",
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
    duration: "0:05",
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
    duration: "0:12",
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

const thumbnail = (id) => new URL(`thumbs/${id}.webp`, root);
const openScene = (id) => {
  const { path, still } = locations[id];
  return still ? path : `${path}?view=3d`;
};
const galleryURL = (category) => new URL(`#${category}`, root);

function tabs(active) {
  const total = Object.values(locations).length;
  const videos = Object.values(locations).filter((scene) => scene.video).length;
  return `<div class="categories" role="navigation" aria-label="场景分类">
    <a data-category="photo" href="${galleryURL("photo")}" ${active === "photo" ? 'aria-current="page"' : ""}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.6"/><path d="m4 18 5-5 3 3 4-5 5 6"/></svg>
      照片 <span>${total - videos}</span>
    </a>
    <a data-category="video" href="${galleryURL("video")}" ${active === "video" ? 'aria-current="page"' : ""}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>
      视频 <span>${videos}</span>
    </a>
  </div>`;
}

export { root, locations, galleryURL, thumbnail, openScene, tabs };
