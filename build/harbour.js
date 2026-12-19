import{B as et,C as tt,D as ot,E as at,F as st,G as rt,H as Se,I as it,J as nt,K,M as ct,N as Ae,O as lt,P as we,Q as pt,R as ut,a as He,b as ce,d as We,e as Ge,f as _e,g as Oe,h as se,i as Ye,j as je,k as fe,l as Ne,m as me,n as Xe,o as Ze,p as he,q as $,r as ge,s as Te,t as ve,u as J,v as $e,w as Qe,x as ke,y as Je,z as Ke}from"./chunk-TEAU5K26.js";async function dt(e,B,T,n){let s=e.scene.getObjectByName("Speedboat"),l=new we(e.scene),u=e.animations[0];l.clipAction(u).play();let o=document.createElement("video");o.muted=!0,o.playsInline=!0,o.loop=!0,o.preload="auto";let F=document.querySelector("#motion"),D=document.querySelector("#clip-time"),x=document.querySelector("#slow"),P=u.duration,p=0,c=-1,m=!1,w=!T,A;function L(){F.textContent=w?"\u6682\u505C\u52A8\u6001":"\u64AD\u653E\u52A8\u6001",F.setAttribute("aria-pressed",String(w)),x.setAttribute("aria-pressed",String(o.playbackRate===.5)),n()}function R(t){p=Math.min(t,P-.001),n()}function I(t,h){R(h.mediaTime),o.requestVideoFrameCallback(I)}async function i(t){if(w=t,!m)if(!w)o.pause();else try{await o.play()}catch{w=!1}L()}function b(t,h,d){let C=t.geometry.attributes.uv;for(let g=0;g<C.count;g++){let k=C.getX(g)*1536,r=C.getY(g)*1152;C.setXY(g,h?k/1536:(k-360)/1536,h?Math.max(193,r-432)/720:(r-504)/720)}C.needsUpdate=!0,t.material=t.material.clone(),t.material.map=d}try{let t=B("speedboat-motion.mp4");if(!t.startsWith("blob:")){let r=await fetch(t,{signal:AbortSignal.timeout(2e4)});if(!r.ok)throw new Error(`Motion clip: HTTP ${r.status}`);t=URL.createObjectURL(await r.blob()),window.addEventListener("pagehide",v=>{v.persisted||URL.revokeObjectURL(t)})}await new Promise((r,v)=>{let S=setTimeout(()=>v(new Error("Video timeout")),15e3);o.onloadeddata=()=>{clearTimeout(S),r()},o.onerror=()=>{clearTimeout(S),v(new Error("Video unavailable"))},o.src=t,o.load()});let h=new st(o);h.flipY=!1,h.colorSpace=se,s.traverse(r=>{r.isMesh&&b(r,!1,h)}),b(e.scene.getObjectByName("Ocean"),!0,h);let d=.1*(1-59/2300),C=new it(320*d,128*d),g=C.attributes.uv;for(let r=0;r<g.count;r++)g.setXY(r,g.getX(r)*480/1536,(1-g.getY(r))*192/720);let k=new $({map:h,transparent:!0,depthWrite:!1});k.onBeforeCompile=r=>{r.fragmentShader=r.fragmentShader.replace("#include <alphamap_fragment>","diffuseColor.a *= texture2D(map, vMapUv + vec2(480.0/1536.0,0.0)).r;")},A=new J(C,k),A.position.set(-112*d,-16*d,5.9),s.add(A),o.requestVideoFrameCallback&&o.requestVideoFrameCallback(I),o.onseeked=()=>R(o.currentTime)}catch(t){console.warn("Using the tracked GLB motion without video",t),m=!0,o.onerror=o.onloadeddata=null,o.removeAttribute("src"),o.load()}return F.onclick=()=>i(!w),x.onclick=()=>{o.playbackRate=o.playbackRate===1?.5:1,L()},D.oninput=()=>{i(!1),R(Number(D.value)*P/1e3),m||(o.currentTime=p)},await i(w),{boat:s,fallback:m,tick(t,h,d){A&&(A.visible=h==="model"&&!d),w&&m&&R((p+t*o.playbackRate)%P),w&&!m&&!o.requestVideoFrameCallback&&R(o.currentTime),c!==p&&(l.setTime(p),D.value=Math.round(1e3*p/P),c=p,n())}}}async function ft(e,B,T,n){let s=await fetch(B("beach-dance.bin"));if(!s.ok)throw new Error(`Dance: HTTP ${s.status}`);let l=await s.arrayBuffer(),[u,o,F,D]=new Uint32Array(l,0,4),x=o*3,P=16+F*2,p=new Int16Array(l,P+x);if(!D||!u||p.length!==x*u)throw new Error("Invalid dance clip");let c=new ve;c.setIndex(new ge(new Uint16Array(l,16,F),1));let m=new Uint8Array(l,P,x),w=new Float32Array(x),A=new he;for(let S=0;S<x;S+=3)A.setRGB(m[S]/255,m[S+1]/255,m[S+2]/255,se).toArray(w,S);c.setAttribute("color",new ge(w,3));let L=new ge(new Float32Array(x),3);L.setUsage(fe),c.setAttribute("position",L);let R={model:new K({vertexColors:!0,roughness:.76}),clay:new K({color:13948375,roughness:.92}),wire:new $({color:16756069,wireframe:!0})},I=new J(c,R.model);I.name="Beach dancer",I.frustumCulled=!1,I.scale.setScalar(16.8),I.position.set(15.1,-30.3,27),I.updateMatrix();let i=new J(c,new $({color:1578019,opacity:.53,transparent:!0,depthWrite:!1,side:ce,stencilWrite:!0,stencilFunc:je,stencilRef:0,stencilZPass:Ye}));i.material.forceSinglePass=!0,i.matrixAutoUpdate=!1,i.frustumCulled=!1,i.matrix.copy(I.matrix).multiply(new Ze().set(1,.31,0,0,0,-.085,-.16,0,0,.08,.46,-.06,0,0,0,1)),e.add(I,i);let b=document.querySelector("#motion"),t=document.querySelector("#clip-time"),h=document.querySelector("#slow"),d=u/D,C=!T,g=1,k=0,r=-1;function v(){b.textContent=C?"\u6682\u505C\u821E\u8E48":"\u64AD\u653E\u821E\u8E48",b.setAttribute("aria-pressed",String(C)),h.setAttribute("aria-pressed",String(g===.5)),n()}return b.onclick=()=>{C=!C,v()},h.onclick=()=>{g=g===1?.5:1,v()},t.oninput=()=>{C=!1,k=Number(t.value)/1e3*d,v()},v(),{tick(S,y,E){if(I.visible=y!=="cloud",i.visible=y==="model"&&!E,!I.visible||(I.material=R[y],C&&(k=(k+Math.min(S,.1)*g)%d),k===r))return;r=k;let U=k*D,W=Math.floor(U)%u,Y=U-Math.floor(U),G=W*x,j=(W+1)%u*x;for(let M=0;M<x;M++)L.array[M]=((1-Y)*p[G+M]+Y*p[j+M])/4096;L.needsUpdate=!0,c.computeVertexNormals(),t.value=Math.round(1e3*k/d),n()}}}function xt(){let e=new Uint8Array(65536),B=7648;for(let n=0;n<e.length;n++)B=Math.imul(B,1664525)+1013904223>>>0,e[n]=B>>>24;let T=new Ke(e,256,256,_e);return T.minFilter=T.magFilter=Ge,T.wrapS=T.wrapT=We,T.needsUpdate=!0,T}function Mt(e,B){let T=e.material.clone();e.material=T,T.onBeforeCompile=n=>{Object.assign(n.uniforms,B),n.fragmentShader=`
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
    `+n.fragmentShader.replace("#include <map_fragment>",`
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
    `)}}function mt(e,B,T){let n=e.scene,s=new we(n),l=e.animations[0];if(!l)throw new Error("Shore walk animation unavailable");let u=s.clipAction(l);u.setLoop(Oe,1),u.clampWhenFinished=!0,u.play();let o=g=>n.getObjectByName(g),F=["Green","Yellow","Black"],D=F.flatMap(g=>[o(g+"_shoe0"),o(g+"_shoe1")]),x=o("Surfboard"),P=F.map(g=>o(g+"_torso")),p=[o("Wader_shoe0"),o("Wader_shoe1")],c={foamMap:{value:xt()},shoreTime:{value:0},shoes:{value:D.map(()=>new Xe)},hips:{value:P.map(()=>new me)},board:{value:new me},splash:{value:p.map(()=>new me)}},m=o("Ocean");for(let g of[m,o("Foreshore")])Mt(g,c);let w=m.geometry.attributes.position,A=w.array.slice();w.setUsage(fe);let L=document.querySelector("#motion"),R=document.querySelector("#clip-time"),I=document.querySelector("#slow"),i=!B,b=1,t=0,h=-1;function d(){L.textContent=i?"\u6682\u505C\u52A8\u6001":"\u64AD\u653E\u52A8\u6001",L.setAttribute("aria-pressed",String(i)),I.setAttribute("aria-pressed",String(b===.5)),T()}L.onclick=()=>{i=!i,d()},I.onclick=()=>{b=b===1?.5:1,d()},R.oninput=()=>{i=!1,t=Number(R.value)/1e3*l.duration,d()},d();function C(g,k){let{x:r,y:v,z:S}=g.position,y=10/(1-S/268);k.set(384+r*y,288-v*y)}return{target:o("Yellow_torso").position,tick(g,k){if(k!=="cloud"&&(i&&(t=(t+Math.min(g,.1)*b)%l.duration),t!==h)){h=t,u.paused=!1,s.setTime(Math.min(l.duration-1e-4,t)),c.shoreTime.value=t,C(x,c.board.value),p.forEach((r,v)=>C(r,c.splash.value[v])),P.forEach((r,v)=>C(r,c.hips.value[v])),D.forEach((r,v)=>{let S=c.shoes.value[v];C(r,S);let y=[367,367,371][Math.floor(v/2)]+.026*(S.x-[198,313,366][Math.floor(v/2)]),E=Math.max(0,y-S.y-8);S.x-=.6*E,S.y=y+.13*E,S.z=Math.max(0,1-E/9)});for(let r=0;r<A.length;r+=3){let v=A[r],S=A[r+1],y=Math.sin(S*.71+t*3.927+.45*Math.sin(.12*v+t)),E=Math.min(1,Math.max(0,(13-S)*.35),Math.max(0,(S+4)*.25));w.array[r+2]=A[r+2]+.35*E*y,w.array[r+1]=S+.12*E*y}w.needsUpdate=!0,k==="clay"&&m.geometry.computeVertexNormals(),R.value=Math.round(1e3*t/l.duration),T()}}}}var Ce="#0a0d14";function be(e,B,T,n,s){let l=document.createElement("canvas");l.width=l.height=512;let u=l.getContext("2d");u.translate(256,256),u.scale(256/T,256/n),u.translate(-e,-B),u.lineCap="round",u.lineJoin="round",u.lineWidth=2.25,u.strokeStyle=Ce,u.fillStyle="#fff",s(u);let o=new rt(l);return o.colorSpace=se,o}function Tt(e,B){let T=new Path2D("M96 49 C62 46 42 57 42 82 C42 108 67 124 96 124 C125 124 150 108 150 82 C150 57 130 46 96 49Z");e.fill(T),e.stroke(T),e.save(),e.strokeStyle="white",e.lineWidth=3.2,e.stroke(new Path2D("M62 24 Q65 20 69 19")),e.restore(),e.stroke(new Path2D("M96 70 V109 M60 91 C75 115 117 115 132 91"));for(let n of[-1,1])e.save(),e.translate(96,0),e.scale(n,1),e.stroke(new Path2D("M26 72 L45 66 M26 79 L48 79 M26 86 L45 90")),e.beginPath(),e.ellipse(12,49,12.4,18,-.055,0,2*Math.PI),e.fill(),e.stroke(),B==="blink"?e.stroke(new Path2D("M5 52 Q11 57 17 52")):(e.fillStyle=Ce,e.beginPath(),e.ellipse(8,51,4.6,6.7,0,0,2*Math.PI),e.fill(),e.fillStyle="#fff",e.beginPath(),e.arc(7,49,1.65,0,2*Math.PI),e.fill()),e.restore()}function ht(){let e={};for(let s of["smile","blink"])e[s]=be(96,66,62,60,l=>Tt(l,s));let B=be(96,66,8,8,s=>{s.beginPath(),s.arc(93.6,63,2.5,0,2*Math.PI),s.fill()}),T=be(96,150,42,38,s=>{s.beginPath(),s.ellipse(96,152,32,27,0,0,2*Math.PI),s.fill(),s.stroke(),s.stroke(new Path2D("M75 149 H117 C117 176 75 176 75 149Z"))}),n=be(96,134,9,9,s=>{s.lineWidth=1.6,s.stroke(new Path2D("M86 131 H106 M86 134 H106 M96 137 V143")),s.fillStyle=Ce,s.beginPath(),s.ellipse(96,137,3.1,1.8,0,0,2*Math.PI),s.fill()});return{faces:e,nose:B,pocket:T,bell:n}}var{sin:ee,cos:te,PI:kt}=Math;function St(){let{faces:e,pocket:B,nose:T,bell:n}=ht(),s=625891,l=16777215,u=15408148,o=16764690,F=new $({color:658708,side:He}),D=new Map,x=[];function P(i,b,t,h){let d=new ke;return i.add(d),d.position.set(b,t,h),d}function p(i,b,t,h,d,C,g,k,r,v=1,S=0){let y=new nt(1,40,24),{position:E,uv:U}=y.attributes,W=M=>Math.sign(M)*Math.abs(M)**v;for(let M=0;M<E.count;M++){let Z=W(E.getX(M)),H=W(E.getY(M)),ye=W(E.getZ(M));U.setXY(M,Z*.5+.5,H*.5+.5),E.setXYZ(M,Z*d,H*C+S*Z*Z,ye*g)}y.computeVertexNormals();let Y=new $e({uniforms:{base:{value:new he(k)},paint:{value:r??null}},defines:r?{PAINTED:1}:{},vertexShader:`
        varying vec3 n;
        varying vec3 decal;
        void main() {
          n = normalMatrix * normal;
          decal = vec3(uv, position.z);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,fragmentShader:`
        varying vec3 n;
        varying vec3 decal;
        uniform vec3 base;
        uniform sampler2D paint;
        void main() {
          vec3 rgb = base;
          #ifdef PAINTED
            vec4 mark = texture2D(paint, decal.xy, -.75);
            rgb = mix(rgb, mark.rgb, mark.a * smoothstep(0., 2., decal.z));
          #endif
          float light = dot(normalize(n), normalize(vec3(-.52,.82,.94)));
          vec3 shade = mix(vec3(.56,.64,.81), vec3(1.), smoothstep(-.18,-.03,light));
          gl_FragColor = vec4(rgb * shade * (1. + .11 * light), 1.);
          #include <colorspace_fragment>
        }`}),G=new J(y,Y);i.add(G),G.position.set(b,t,h),D.set(G,Y);let j=new J(y,F);return j.scale.set(1+2/d,1+2/C,1+2/g),G.add(j),x.push(j),G}let c=new ke,m=P(c,0,-23,0);p(c,0,-46,0,42,38,36,s,B,.72),p(c,0,-17,0,33,13,32,s),p(c,0,-63,-35,2,2,6,658708),p(c,0,-63,-43,7,7,7,u),p(c,0,-23,0,39,5.7,38,u,null,.65,5);let w=p(m,0,59,0,62,60,59,s,e.smile,.94);p(m,0,59,64,8,8,8,u,T),p(c,0,-30,43,9,9,9,o,n);let A=[];for(let i of[-1,1]){let b=P(c,i*36,-26,0);p(b,0,-20,0,9.5,24,10,s,null,.76),p(b,0,-43,0,10,10,10,l);let t=P(c,i*21,-65,0);p(t,0,-12,0,14,15,15,s,null,.7),p(t,i*4,-24,5,17.5,7.5,22,l,null,.58),A.push({side:i,arm:b,leg:t})}p(m,0,119,0,13,5,13,o),p(m,0,132,0,2.7,14,2.7,o,null,.45);let L=P(m,0,146,0);p(L,0,0,0,6,5,6,o);for(let i of[-1,1])p(L,i*30,0,0,30,2.5,9,o,null,.72).rotation.x=.23;let R=new K({color:14738406}),I=new $({color:16761990,wireframe:!0});return{body:c,setMode(i){c.visible=i!=="cloud";for(let b of x)b.visible=i==="model";for(let[b,t]of D)b.material=i==="wire"?I:i==="clay"?R:t},pose(i){let b=Math.tanh(1.8*te(i));c.rotation.set(.32+.13*te(3*i),b*.86,-.25*b+.11*ee(4*i),"ZXY"),m.rotation.set(-.17,-.38*b,.09*ee(5*i)),L.rotation.y=42*i,D.get(w).uniforms.paint.value=te(3*i+1.2)>.992?e.blink:e.smile;for(let{side:t,arm:h,leg:d}of A){let C=t===-1?Math.max(0,te(2*i))**4:0;h.rotation.z=t*(1.32+.16*ee(4*i)+C*(.76+.34*ee(16*i))),h.rotation.x=-.36,d.rotation.x=.48+t*.31*ee(6*i),d.rotation.z=t*.13}}}}function gt(e,B,T,n){let s=St();e.add(s.body);let l=document.querySelector("#motion"),u=document.querySelector("#clip-time"),o=document.querySelector("#slow"),F=!T,D=1,x=0,P;function p(){let m=2*kt*x-.52,w=14+9*te(m),A=1-w/B;s.body.position.set(25*ee(m)*A,(14.5+2.3*ee(3*m)-1.6*te(m))*A,w),s.body.scale.setScalar(.037+.009*te(m)),s.pose(m),u.value=Math.round(x*1e3),n()}function c(){l.setAttribute("aria-pressed",String(F)),l.textContent=F?"\u6682\u505C\u98DE\u884C":"\u7EE7\u7EED\u98DE\u884C",o.setAttribute("aria-pressed",String(D<1))}return l.onclick=()=>{F=!F,c()},o.onclick=()=>{D=D===1?.5:1,c()},u.oninput=()=>{F=!1,x=u.valueAsNumber/1e3,c(),p()},c(),p(),{target:s.body.position,tick(m,w){P!==w&&(P=w,s.setMode(P),n()),!(!F||!s.body.visible)&&(x=(x+Math.min(m,.1)*D/12)%1,p())}}}var At={lighthouse:{size:[1024,1024*2010/2666],dist:527,focus:[1.55,21,-1],arc:4.4},boat:{size:[1024,768],dist:230,focus:[3.85,-9.5,-2.9]},beach:{size:[1024,768],dist:354,focus:[1,0,-1]},warning:{size:[768,1024],dist:358,focus:[1.35,10,-13],arc:2.7},walkers:{size:[768,576],dist:268,focus:[1.7,-2,1]},"walkers-photo":{size:[768,576],dist:268,focus:[1.7,-9,2]},bend:{size:[576,768],dist:107.2,focus:[1.35,1,-7],estimated:!0},outbound:{size:[768,576],dist:268,focus:[4.2,1.5,-8.5]},inlet:{size:[576,768],dist:268.5,focus:[1.28,0,9],estimated:!0},street:{size:[576,768],dist:107,focus:[1.52,0,-9],estimated:!0,arc:2.3},skyline:{size:[768,576],dist:107,focus:[1.2,0,-12],arc:2.3},tram:{size:[576,768],dist:470,focus:[1.56,-5,-2],estimated:!0,arc:2.3},wind:{size:[768,576],dist:267,focus:[2.4,0,-4],estimated:!0,arc:2.3},shops:{size:[768,576],dist:107,focus:[1.12,-2,0],estimated:!0,arc:2.3}},Ct=new Set(["Backdrop","Promenade","Sky","Ocean","Gull","Foreshore","Coastal_road","Grassy_bank","Breakwater","Rocks","Hills","Headland"]);async function Rt(e,B,T){let n=f=>document.querySelector(f),s=n("main"),l=n("canvas"),u=n("#play"),o=n("#focus"),F=n("#status"),D=document.body.dataset.scene,x=D==="boat",P=D==="warning",p=D==="walkers",c=D==="skyline-flight",m=matchMedia("(prefers-reduced-motion: reduce)").matches,{size:[w,A],dist:L,focus:R,arc:I=3.4,estimated:i}=At[c?"skyline":D],b=Math.PI/180,t=Ne.clamp,h=new Je,d=new Qe(20,1,1,1200),C=new lt,g=[],k,r,v,S,y="model",E=!1,U=!1,W=0,Y=0,G=0,j=0,M=1,Z=0,H=!0,ye=new K({color:13948375,roughness:.92,side:ce}),vt=new et({color:16761990,transparent:!0,opacity:.56}),wt=new $({color:1450283,side:ce,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1});function ze(){let f=s.clientWidth,V=s.clientHeight;k.setSize(f,V,!1),k.setPixelRatio(Math.min(2,devicePixelRatio)),d.aspect=f/V,d.fov=2*Math.atan(A*.05/L*Math.max(1,w/A/d.aspect)*1.055)/b,H=!0}function De(){d.zoom=M,d.updateProjectionMatrix();let f=W*b,V=Y*b,a=U?x?v.boat.position:v?.target:null,q=G+(a?.x??0),_=j+(a?.y??0),Q=a?(x?8.4:0)+a.z:0;d.position.set(q+L*Math.sin(f)*Math.cos(V),_+L*Math.sin(V),Q+L*Math.cos(f)*Math.cos(V)),d.lookAt(q,_,Q),r.material.size=s.clientHeight/S*M*1.4*Math.min(1,d.aspect*A/w);let O=E&&y==="model"&&!U&&M===1;if(O){let N=s.clientWidth,X=s.clientHeight,oe=Math.min(N/w,X/A)/1.055,ie=w*oe*.94,de=A*oe*.955;k.clear(),k.setScissor((N-ie)/2,(X-de)/2,ie,de),k.setScissorTest(!0)}k.render(h,d),O&&k.setScissorTest(!1),n("#angle").textContent=`${W.toFixed(1)}\xB0  /  ${Math.round(M*100)}%`,H=!1}function Pe(){let f=C.getDelta();v?.tick(f,y,U),E&&(Z+=Math.min(f,.08)*.42,W=Math.sin(Z)*(U?12:I),Y=1.15*Math.sin(2*Z),H=!0),H&&De(),requestAnimationFrame(Pe)}function re(){E=!1,u.setAttribute("aria-pressed","false"),u.lastChild.textContent="\u81EA\u52A8\u73AF\u7ED5"}function pe(){re(),G=j=W=Y=Z=0,M=1,H=!0}function ue(){if(r.visible=y==="cloud",o.disabled=r.visible,x||P||p||c)for(let f of["#motion","#clip-time","#slow"])n(f).disabled=r.visible||!v;o.setAttribute("aria-pressed",String(U));for(let{m:f,tex:V,line:a,env:q}of g)f.visible=!r.visible&&(!q||!U&&(y==="model"||f.name!=="Sky")),a.visible=f.visible&&y==="wire",f.material=y==="wire"?wt:y==="clay"?ye:V;n("#info").textContent=p&&y==="model"?"\u7167\u7247\u52A8\u753B \xB7 4.8 \u79D2\u5FAA\u73AF":P&&!r.visible&&y==="model"?v?"SMPL \u821E\u8E48 \xB7 8 \u79D2\u5FAA\u73AF":"\u821E\u8E48\u52A0\u8F7D\u5931\u8D25 \xB7 \u53EF\u89C2\u770B\u89C6\u9891":r.visible?x?"\u89C6\u9891\u53C2\u8003\u5E27 \xB7 \u4F30\u7B97\u6DF1\u5EA6":i?"\u4F30\u7B97\u70B9\u4E91 \xB7 \u76F8\u5BF9\u6DF1\u5EA6":"HEIC \u89C6\u5DEE \xB7 \u76F8\u5BF9\u6DF1\u5EA6":U?"\u4E3B\u4F53\u7ED3\u6784":y==="model"?x?v.fallback?"\u8F68\u8FF9\u52A8\u753B \xB7 \u89C6\u9891\u8D34\u56FE\u4E0D\u53EF\u7528":"\u5B9E\u62CD\u52A8\u6001 \xB7 1.77 \u79D2\u5FAA\u73AF":i?"HEIC \u9759\u5E27 \xB7 \u4F30\u7B97\u6DF1\u5EA6":"HEIC \u9759\u5E27 \xB7 \u5355\u89C6\u89D2\u91CD\u5EFA":y==="clay"?"\u767D\u6A21 \xB7 \u7ACB\u4F53\u5149\u7167":"\u7ED3\u6784\u7EBF\u6846",c&&y==="model"&&(n("#info").textContent="\u54C6\u5566\u98DE\u8D8A\u7EF4\u6E2F \xB7 12 \u79D2\u5FAA\u73AF"),document.querySelectorAll("[data-mode]").forEach(f=>f.setAttribute("aria-pressed",String(f.dataset.mode===y))),H=!0}function Be(f,V){let a=U?56:22;W=t(W+f,-a,a),Y=t(Y+V,-18,U?39:21),H=!0}function xe(f,V){let a=2*L*Math.tan(d.fov*b/2)/s.clientHeight/M;G=t(G-f*a,-51,51),j=t(j+V*a,-A*.05,A*.05),H=!0}function Le(f,V,a){let q=M;M=t(M*f,.57,10);let _=l.getBoundingClientRect();xe((V-_.x-_.width/2)*(1-M/q),(a-_.y-_.height/2)*(1-M/q))}function bt(){let f=new Map,V=()=>{let[a,q]=f.values();return Math.hypot(a.x-q.x,a.y-q.y)};l.onpointerdown=a=>{l.setPointerCapture(a.pointerId),re(),f.set(a.pointerId,a)},l.onpointermove=a=>{let q=f.get(a.pointerId);if(!q)return;let _=f.size===2?V():0;f.set(a.pointerId,a);let Q=a.x-q.x,O=a.y-q.y;if(_>0){let[N,X]=f.values();xe(Q/2,O/2),Le(V()/_,(N.x+X.x)/2,(N.y+X.y)/2)}else a.buttons===2||a.shiftKey?xe(Q,O):Be(-Q*.085/Math.sqrt(M),O*.073/Math.sqrt(M))},l.onpointercancel=l.onpointerup=l.onlostpointercapture=a=>f.delete(a.pointerId),l.oncontextmenu=a=>a.preventDefault(),l.onwheel=a=>{a.preventDefault(),re(),Le(Math.exp(-.0018*a.deltaY),a.clientX,a.clientY)},l.ondblclick=pe,n("#home").onclick=()=>{U=!1,pe(),ue()},u.onclick=()=>{if(E){re();return}Z=Math.asin(t(W/(U?12:I),-1,1)),E=!0,u.setAttribute("aria-pressed","true"),u.lastChild.textContent="\u6682\u505C\u73AF\u7ED5"},o.onclick=()=>{U=!U,pe(),U&&([M,G,j]=c?[4.5,0,0]:R),ue()},window.onkeydown=a=>{a.key==="Escape"&&n("#home").click(),a.key.startsWith("Arrow")&&a.target.type!=="range"&&(a.preventDefault(),re(),Be((+(a.key==="ArrowRight")-+(a.key==="ArrowLeft"))*2,(+(a.key==="ArrowUp")-+(a.key==="ArrowDown"))*2))},document.querySelectorAll("[data-mode]").forEach(a=>a.onclick=()=>{a.dataset.mode==="cloud"&&U&&(U=!1,pe()),y=a.dataset.mode,ue()})}async function yt(){k=new pt({canvas:l,stencil:P,antialias:!0,alpha:!0,preserveDrawingBuffer:!0});let f=await new ut().parseAsync(e,""),V=f.scene;h.add(V);let a,q=[];if(V.traverse(z=>{z.isMesh&&(q.push(z),z.material.name==="Photo"&&(a=z.material.map))}),c&&(v=gt(h,L,m,()=>{H=!0})),x&&(v=await dt(f,T,m,()=>{H=!0})),p&&(v=mt(f,m,()=>{H=!0})),P)try{v=await ft(h,T,m,()=>{H=!0})}catch(z){console.warn("Dance unavailable",z),n("#motion").textContent="\u821E\u8E48\u4E0D\u53EF\u7528"}for(let z of q){z.material.map.anisotropy=Math.min(8,k.capabilities.getMaxAnisotropy()),z.geometry.computeVertexNormals();let ae=z.name==="Ocean"?new Se(z.geometry,12):new Se(z.geometry,3),ne=new tt(ae,vt);z.add(ne),g.push({m:z,line:ne,tex:z.material,env:c||(x?!z.name.startsWith("Vessel"):Ct.has(z.name))})}h.add(new ct(15070463,9144724,1.3));let _=new Ae(16771021,2.6);_.position.set(-1,1,.62),h.add(_);let Q=new Ae(10799866,1.25);Q.position.set(.8,0,-1),h.add(Q);let O=new Image;O.src=B,await O.decode();let N=O.width,X=O.height,oe=document.createElement("canvas");S=X,oe.width=N,oe.height=X;let ie=oe.getContext("2d");ie.drawImage(O,0,0);let de=ie.getImageData(0,0,N,X).data,Ue=[],Ie=[];for(let z=0;z<X;z++)for(let ae=0;ae<N;ae++){let ne=(ae+.5)/N,Ee=(z+.5)/X,Ve=de[4*(z*N+ae)],qe=i?(125-Ve)/3.8:(110-Ve)*.2,Re=1+qe/L;Ue.push((ne-.5)*w*.1*Re,(.5-Ee)*A*.1*Re,-qe),Ie.push(ne,Ee)}let Me=new ve;Me.setAttribute("position",new Te(Ue,3)),Me.setAttribute("uv",new Te(Ie,2));let Fe=new ot({size:1.4,map:a,sizeAttenuation:!1});Fe.onBeforeCompile=z=>{z.vertexShader=`varying vec2 vPhoto;
`+z.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vPhoto=uv;`),z.fragmentShader=`varying vec2 vPhoto;
`+z.fragmentShader.replace("#include <map_particle_fragment>","diffuseColor *= texture2D(map,vPhoto);")},r=new at(Me,Fe),h.add(r),ze(),window.addEventListener("resize",ze),bt(),ue(),m||u.onclick(),De(),F.hidden=!0,document.body.classList.add("ready"),requestAnimationFrame(Pe)}await yt()}export{Rt as start};
