import * as T from "three";

// The ocean and wet sand share one projection, so a crest can wash across
// their boundary without splitting at the edge of the two meshes.
function animateWater(mesh, uniforms) {
  const surface = mesh.material.clone();
  mesh.material = surface;
  surface.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader =
      `
      uniform float shoreTime;
      uniform vec2 shoes[6];
      uniform vec2 board;
      uniform vec2 splash;
      float fleck(vec2 p) {
        return .58*sin(p.x*.93+2.7*sin(p.y*.65+p.x*.18))*
          cos(p.y*1.91+p.x*.15)+.42*sin(p.x*2.69+p.y*1.27+sin(p.x*1.56));
      }
    ` +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      vec2 size = vec2(768.,576.);
      vec2 p = vMapUv * size;
      float t = shoreTime;
      float coast = 337. + .041*p.x;
      float water = smoothstep(149.,179.,p.y) * (1.-smoothstep(coast+4.,coast+19.,p.y));
      float ripple = sin(p.x*.042+t*2.1)+.46*sin(p.x*.17-t*3.);
      float runup = 7.5*sin(2.618*t-.009*p.x)+2.3*sin(.025*p.x+3.93*t)+2.;
      float edge = smoothstep(coast-37.,coast-6.,p.y);
      float crest = p.y*.067 - t*3.927 + .45*sin(.012*p.x+t);
      vec2 uv = p;
      uv.y -= water*mix(8.1*sin(crest)+1.25*ripple,runup+.82*ripple,edge);
      uv.x -= water*(2.6*sin(p.y*.17-t*5.+p.x*.008)+1.5*ripple);
      vec4 texel = texture2D(map,uv/size);
      float noise = fleck(uv+vec2(t*7.,t*3.));
      float foam = 1.-smoothstep(.25,3.8,abs(uv.y-coast+2.-noise));
      float crestY = 290.+.05*p.x+7.*sin(.012*p.x-2.618*t)+ripple;
      float breaking = (1.-smoothstep(.1,4.6,abs(p.y-crestY+noise*4.))) *
                       smoothstep(.52,1.15,sin(p.x*.032-t*2.)+.68*noise);
      float wakeX = board.x-p.x;
      float trail = (1.-smoothstep(0.,68.,wakeX))*step(0.,wakeX) *
                    (1.-smoothstep(1.,6.,abs(p.y-board.y+2.*noise+.06*wakeX)));
      float spray = (1.-smoothstep(.2,1.,length((p-splash)/vec2(17.,5.)))) *
                    smoothstep(-.5,.4,noise)*(.62+.38*sin(12.2*t));
      texel.rgb *= 1.+water*(.08*sin(crest)+.06*noise);
      texel.rgb = mix(texel.rgb,vec3(.96,.98,1.),clamp(
          .55*foam+.33*breaking+.78*spray+trail*(.69+.28*noise),0.,.91));
      float shade = 0.;
      for(int i=0;i<6;i++){
        vec2 d=p-shoes[i];
        d.y-=d.x*.19;
        float shadowLength=length((d-vec2(29.,0.))/vec2(51.,4.4));
        shade=max(shade, .39*(1.-smoothstep(.35,1.,shadowLength)));
        shade=max(shade, .6*(1.-smoothstep(.18,1.,length(d/vec2(15.,3.5)))));
      }
      texel.rgb *= 1.-shade;
      diffuseColor *= texel;
    `,
      );
  };
}

export function shoreWalk(gltf, reduced, invalidate) {
  const group = gltf.scene;
  const action = new T.AnimationMixer(group);
  const clip = gltf.animations[0];
  if (!clip) throw new Error("Shore walk animation unavailable");
  const track = action.clipAction(clip);
  track.setLoop(T.LoopOnce, 1);
  track.clampWhenFinished = true;
  track.play();
  const get = (name) => group.getObjectByName(name);
  const shoes = ["Green", "Yellow", "Black"].flatMap((name) => [
    get(name + "_shoe0"),
    get(name + "_shoe1"),
  ]);
  const board = get("Surfboard");
  const bather = get("Wader_torso");
  const uniforms = {
    shoreTime: { value: 0 },
    shoes: { value: shoes.map(() => new T.Vector2()) },
    board: { value: new T.Vector2() },
    splash: { value: new T.Vector2() },
  };
  const ocean = get("Ocean");
  for (const m of [ocean, get("Foreshore")]) animateWater(m, uniforms);
  const positions = ocean.geometry.attributes.position;
  const initial = positions.array.slice();
  positions.setUsage(T.DynamicDrawUsage);
  const button = document.querySelector("#motion"),
    seek = document.querySelector("#clip-time"),
    slow = document.querySelector("#slow");
  let playing = !reduced,
    rate = 1,
    time = 0,
    last = -1;
  function refresh() {
    button.textContent = playing ? "暂停动态" : "播放动态";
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
    time = (Number(seek.value) / 1000) * clip.duration;
    refresh();
  };
  refresh();
  function pixel(mesh, v) {
    const { x, y, z } = mesh.position;
    const scale = 10 / (1 - z / 268);
    v.set(384 + x * scale, 288 - y * scale);
  }
  return {
    target: get("Yellow_torso").position,
    tick(dt, mode) {
      if (mode === "cloud") return;
      if (playing) time = (time + Math.min(dt, 0.1) * rate) % clip.duration;
      if (time === last) return;
      last = time;
      // Sample explicitly for repeatable seeking, including both endpoints.
      track.paused = false;
      action.setTime(Math.min(clip.duration - 0.0001, time));
      uniforms.shoreTime.value = time;
      pixel(board, uniforms.board.value);
      pixel(bather, uniforms.splash.value);
      uniforms.splash.value.y += 57;
      shoes.forEach((m, i) => {
        const v = uniforms.shoes.value[i];
        pixel(m, v);
        v.y =
          [367, 367, 371][Math.floor(i / 2)] +
          0.026 * (v.x - [198, 313, 366][Math.floor(i / 2)]);
      });
      for (let i = 0; i < initial.length; i += 3) {
        const x = initial[i],
          y = initial[i + 1];
        const wave = Math.sin(
          y * 0.71 + time * 3.927 + 0.45 * Math.sin(0.12 * x + time),
        );
        const weight = Math.min(
          1,
          Math.max(0, (13 - y) * 0.35),
          Math.max(0, (y + 4) * 0.25),
        );
        positions.array[i + 2] = initial[i + 2] + 0.35 * weight * wave;
        positions.array[i + 1] = y + 0.12 * weight * wave;
      }
      positions.needsUpdate = true;
      if (mode === "clay") ocean.geometry.computeVertexNormals();
      seek.value = Math.round((1000 * time) / clip.duration);
      invalidate();
    },
  };
}
