import * as T from "three";

// The clip atlas stores a stabilised patch of the vessel and its foam mask
// above the water strip. All layers share one decoder and one playback clock.
export async function liveBoat(gltf, asset, reduced, invalidate) {
  const boat = gltf.scene.getObjectByName("Speedboat");
  const mixer = new T.AnimationMixer(gltf.scene);
  const clip = gltf.animations[0];
  mixer.clipAction(clip).play();
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.loop = true;
  video.preload = "auto";
  const button = document.querySelector("#motion");
  const seek = document.querySelector("#clip-time");
  const slow = document.querySelector("#slow");
  const duration = clip.duration;
  let mediaTime = 0;
  let lastTime = -1;
  let fallback = false;
  let playing = !reduced;
  let spray;
  function refresh() {
    button.textContent = playing ? "暂停动态" : "播放动态";
    button.setAttribute("aria-pressed", String(playing));
    slow.setAttribute("aria-pressed", String(video.playbackRate === 0.5));
    invalidate();
  }
  function clock(t) {
    mediaTime = Math.min(t, duration - 0.001);
    invalidate();
  }
  function onFrame(_, frame) {
    clock(frame.mediaTime);
    video.requestVideoFrameCallback(onFrame);
  }
  async function setPlaying(enabled) {
    playing = enabled;
    if (!fallback) {
      if (!playing) video.pause();
      else {
        try {
          await video.play();
        } catch {
          playing = false;
        }
      }
    }
    refresh();
  }
  function videoLayer(m, water, map) {
    const uv = m.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const x = uv.getX(i) * 1536,
        y = uv.getY(i) * 1152;
      uv.setXY(
        i,
        water ? x / 1536 : (x - 360) / 1536,
        water ? Math.max(193, y - 432) / 720 : (y - 504) / 720,
      );
    }
    uv.needsUpdate = true;
    m.material = m.material.clone();
    m.material.map = map;
  }
  try {
    // Use a seekable blob even when a static host does not serve byte ranges.
    let src = asset("speedboat-motion.mp4");
    if (!src.startsWith("blob:")) {
      const response = await fetch(src, { signal: AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`Motion clip: HTTP ${response.status}`);
      src = URL.createObjectURL(await response.blob());
      window.addEventListener("pagehide", (event) => {
        if (!event.persisted) URL.revokeObjectURL(src);
      });
    }
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Video timeout")), 15000);
      video.onloadeddata = () => {
        clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timer);
        reject(new Error("Video unavailable"));
      };
      video.src = src;
      video.load();
    });
    const map = new T.VideoTexture(video);
    map.flipY = false;
    map.colorSpace = T.SRGBColorSpace;
    boat.traverse((o) => {
      if (o.isMesh) videoLayer(o, false, map);
    });
    videoLayer(gltf.scene.getObjectByName("Ocean"), true, map);
    // The translucent wake follows the tracked hull instead of sticking to the shore.
    const k = 0.1 * (1 - 59 / 2300);
    const plane = new T.PlaneGeometry(320 * k, 128 * k);
    const uv = plane.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * 480) / 1536, ((1 - uv.getY(i)) * 192) / 720);
    const mist = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
    });
    mist.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        "#include <alphamap_fragment>",
        "diffuseColor.a *= texture2D(map, vMapUv + vec2(480.0/1536.0,0.0)).r;",
      );
    };
    spray = new T.Mesh(plane, mist);
    spray.position.set((400 - 512) * k, (384 - 400) * k, 5.9);
    boat.add(spray);
    if (video.requestVideoFrameCallback)
      video.requestVideoFrameCallback(onFrame);
    video.onseeked = () => clock(video.currentTime);
  } catch (e) {
    console.warn("Using the tracked GLB motion without video", e);
    fallback = true;
    video.onerror = video.onloadeddata = null;
    video.removeAttribute("src");
    video.load();
  }
  button.onclick = () => setPlaying(!playing);
  slow.onclick = () => {
    video.playbackRate = video.playbackRate === 1 ? 0.5 : 1;
    refresh();
  };
  seek.oninput = () => {
    setPlaying(false);
    clock((Number(seek.value) * duration) / 1000);
    if (!fallback) video.currentTime = mediaTime;
  };
  await setPlaying(playing);
  return {
    boat,
    fallback,
    tick(dt, mode, isolated) {
      if (spray) spray.visible = mode === "model" && !isolated;
      if (playing && fallback)
        clock((mediaTime + dt * video.playbackRate) % duration);
      if (playing && !fallback && !video.requestVideoFrameCallback)
        clock(video.currentTime);
      if (lastTime !== mediaTime) {
        mixer.setTime(mediaTime);
        seek.value = Math.round((1000 * mediaTime) / duration);
        lastTime = mediaTime;
        invalidate();
      }
    },
  };
}
