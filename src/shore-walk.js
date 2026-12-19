import * as T from "three";

// A repeatable noise field keeps foam attached to a breaker even while scrubbing.
function foamTexture() {
  const bytes = new Uint8Array(256 * 256);
  let seed = 7648;
  for (let i = 0; i < bytes.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    bytes[i] = seed >>> 24;
  }
  const tex = new T.DataTexture(bytes, 256, 256, T.RedFormat);
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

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
      uniform sampler2D foamMap;
      uniform vec3 shoes[6];
      uniform vec2 hips[3];
      uniform vec2 board;
      uniform vec2 splash[2];
      float grain(vec2 p) {
        return texture2D(foamMap,p/256.).r-.5;
      }
      float froth(vec2 p) {
        return grain(p)+.56*grain(p*2.61)+.29*grain(p*6.23);
      }
      float shadeLine(vec2 point,vec2 a,vec2 b,float width) {
        vec2 line=b-a;
        float u=clamp(dot(point-a,line)/max(.001,dot(line,line)),0.,1.);
        return 1.-smoothstep(.18,1.,length(point-a-line*u)/width);
      }
    ` +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
      vec2 size = vec2(768.,576.);
      vec2 p = vMapUv * size;
      float t = shoreTime;
      float coast = 337. + .041*p.x;
      float depth = coast-p.y;
      float offshore=smoothstep(149.-.011*p.x,224.,p.y);
      float phase=.29*t+.24-.00039*p.x+.026*sin(.016*p.x+t*.54);
      float spread=grain(vec2(.025*p.x,t*.45));
      float roll=fract(phase);
      // An incoming wave steepens then collapses. Its leading foam fans
      // out over dark wet sand and drains back more slowly than it arrived.
      float run=fract(phase+.17);
      float wash=smoothstep(0.,.27,run)*(1.-smoothstep(.27,1.,run));
      float shore=depth-7.+wash*17.+4.*spread;
      float rip=froth(vec2(p.x*.083,depth*.28+t*1.1));
      float chop=froth(vec2(p.x*.19+t*.46,depth*.96+t*3.));
      float edge=shore+2.6*rip+chop;
      vec2 uv = p;
      vec4 texel = texture2D(map,p/size);
      if (depth > -16.) {
        float surge=sin(1.31*t-.008*p.x);
        uv.y-=offshore*(5.3*surge+2.4*sin(t*3.4+.02*p.x)+rip*1.8+chop*.54);
        uv.x-=offshore*(3.*sin(t+p.y*.11)+rip*1.4);
        vec3 sea=texture2D(map,uv/size).rgb;
        // Blend two downstream samples so the small ripples travel in one
        // direction instead of dragging the photograph back and forth.
        float drift=fract(t*.65+.001*p.x);
        vec2 flow=vec2(-4.,9.)*offshore;
        vec3 current=mix(texture2D(map,(uv-flow*(drift-.5))/size).rgb,
          texture2D(map,(uv-flow*(fract(drift+.5)-.5))/size).rgb,abs(2.*drift-1.));
        sea=mix(sea,current,.66);
        float band=smoothstep(226.,266.,p.y);
        // Two overlapping crops of the unbroken water travel towards shore.
        // Preserve the texture's vertical scale even at the ends of the crop.
        float strips=(p.y-247.-t*12.+rip*1.4+chop*.61)/36.;
        float base=239.+.007*p.x;
        vec2 cropUV=vec2(p.x+1.7*rip,base+36.*fract(strips));
        vec2 offset=vec2(p.x-1.7*rip,base+36.*fract(strips+.5));
        vec3 trough=mix(texture2D(map,cropUV/size).rgb,texture2D(map,offset/size).rgb,
          smoothstep(.19,.49,abs(fract(strips)-.5)));
        trough*=.86+.065*sin(.15*depth+3.6*t+rip);
        sea=mix(sea,trough,band*smoothstep(253.,287.,p.y));
        // Reuse the real crest and breaking spray in separate depth bands.
        float distanceToLip=depth-(96.-104.*roll)-5.*spread-2.7*rip;
        float lipY=coast-47.+.008*p.x-distanceToLip;
        vec3 face=texture2D(map,vec2(p.x+6.*rip,lipY)/size).rgb;
        float profile=smoothstep(-34.,-13.,distanceToLip)*(1.-smoothstep(12.,32.,distanceToLip));
        float life=smoothstep(.0,.24,roll)*(1.-smoothstep(.78,1.,roll));
        sea=mix(sea,face,profile*life*band);
        float fall=distanceToLip+4.*chop+3.*rip;
        float crash=smoothstep(.35,.77,roll+spread*.21);
        float lip=life*crash*(1.-smoothstep(1.,4.+11.*crash,abs(fall)));
        vec2 swashUV=vec2(p.x+6.*rip+2.*chop,coast-5.-.51*shore-3.*chop);
        vec3 swash=texture2D(map,swashUV/size).rgb;
        float lace=(1.-smoothstep(1.,6.,abs(edge-1.5)))*
                   smoothstep(-.48,.38,chop+.61*rip);
        float foam=(1.-smoothstep(7.,29.+7.*rip,shore))*(.79+.21*wash);
        sea=mix(sea,swash,foam);
        float wakeX=board.x-p.x;
        float trail=(1.-smoothstep(0.,53.,wakeX))*step(0.,wakeX)*
          (1.-smoothstep(.5,3.8,abs(p.y-board.y+2.*chop+.04*wakeX)));
        float spray=0.;
        for (int i=0;i<2;i++){
          vec2 delta=p-splash[i];
          float burst=1.-smoothstep(1.,10.,abs(coast-splash[i].y+1.));
          spray=max(spray,burst*(1.-smoothstep(.1,1.,length(delta/vec2(12.,5.))))*
            smoothstep(-.42,.47,chop+delta.y*.03));
        }
        sea*=1.+offshore*(.072*chop+.045*rip);
        sea=mix(sea,vec3(.93,.96,.99),clamp(.78*lip+.7*lace+.85*spray+trail*(.63+.32*chop),0.,.91));
        vec2 sandUV=vec2(p.x,coast+12.-depth*.36+1.5*rip);
        vec3 sand=texture2D(map,sandUV/size).rgb;
        vec3 wet=mix(vec3(.31,.247,.184),sand,.31)*vec3(.77,.83,.9);
        wet+=vec3(.06,.075,.08)*smoothstep(-14.,1.,edge);
        texel.rgb=mix(texel.rgb,wet,smoothstep(-16.,-6.,depth));
        texel.rgb=mix(texel.rgb,sea,smoothstep(-1.2,1.6,edge));
      }
      if (depth < 6.) {
        float shade=0.;
        for(int i=0;i<3;i++){
          float ground=.5*(shoes[i*2].y+shoes[i*2+1].y);
          float pelvisHeight=ground-hips[i].y;
          vec2 hip=vec2(hips[i].x-.58*pelvisHeight,ground+.11*pelvisHeight);
          shade=max(shade,.42*shadeLine(p,hip,hip+vec2(-58.,11.),6.));
          for (int j=0;j<2;j++) {
            vec3 shoe=shoes[2*i+j];
            shade=max(shade,.42*shadeLine(p,shoe.xy,hip,3.1));
            shade=max(shade,shoe.z*.72*shadeLine(p,shoe.xy-vec2(9.,0.),shoe.xy+vec2(4.,0.),3.4));
          }
        }
        texel.rgb*=1.-shade;
      }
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
  const actors = ["Green", "Yellow", "Black"];
  const shoes = actors.flatMap((name) => [
    get(name + "_shoe0"),
    get(name + "_shoe1"),
  ]);
  const board = get("Surfboard");
  const hips = actors.map((name) => get(name + "_torso"));
  const feet = [get("Wader_shoe0"), get("Wader_shoe1")];
  const uniforms = {
    foamMap: { value: foamTexture() },
    shoreTime: { value: 0 },
    shoes: { value: shoes.map(() => new T.Vector3()) },
    hips: { value: hips.map(() => new T.Vector2()) },
    board: { value: new T.Vector2() },
    splash: { value: feet.map(() => new T.Vector2()) },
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
      feet.forEach((m, i) => pixel(m, uniforms.splash.value[i]));
      hips.forEach((m, i) => pixel(m, uniforms.hips.value[i]));
      shoes.forEach((m, i) => {
        const v = uniforms.shoes.value[i];
        pixel(m, v);
        const ground =
          [367, 367, 371][Math.floor(i / 2)] +
          0.026 * (v.x - [198, 313, 366][Math.floor(i / 2)]);
        const air = Math.max(0, ground - v.y - 8);
        v.x -= 0.6 * air;
        v.y = ground + 0.13 * air;
        v.z = Math.max(0, 1 - air / 9);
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
