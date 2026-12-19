import{A as Ye,B as Ne,C as Xe,D as $e,F as ve,G as Ke,I as se,K as Ze,L as ge,M as Je,N as fe,O as Qe,P as et,a as ae,c as Ue,d as Fe,e as Pe,f as Ee,g as ce,h as qe,i as Re,j as le,k as Ve,l as pe,m as Ie,n as He,o as We,p as K,q as ue,r as we,s as de,t as oe,u as Oe,w as _e,x as Ge,z as je}from"./chunk-EMLSSTMC.js";async function tt(A,q,M,n){let B=A.scene.getObjectByName("Speedboat"),d=new fe(A.scene),b=A.animations[0];d.clipAction(b).play();let a=document.createElement("video");a.muted=!0,a.playsInline=!0,a.loop=!0,a.preload="auto";let H=document.querySelector("#motion"),F=document.querySelector("#clip-time"),w=document.querySelector("#slow"),P=b.duration,z=0,g=-1,y=!1,p=!M,k;function R(){H.textContent=p?"\u6682\u505C\u52A8\u6001":"\u64AD\u653E\u52A8\u6001",H.setAttribute("aria-pressed",String(p)),w.setAttribute("aria-pressed",String(a.playbackRate===.5)),n()}function E(o){z=Math.min(o,P-.001),n()}function x(o,c){E(c.mediaTime),a.requestVideoFrameCallback(x)}async function v(o){if(p=o,!y)if(!p)a.pause();else try{await a.play()}catch{p=!1}R()}function C(o,c,S){let h=o.geometry.attributes.uv;for(let r=0;r<h.count;r++){let l=h.getX(r)*1536,t=h.getY(r)*1152;h.setXY(r,c?l/1536:(l-360)/1536,c?Math.max(193,t-432)/720:(t-504)/720)}h.needsUpdate=!0,o.material=o.material.clone(),o.material.map=S}try{let o=q("speedboat-motion.mp4");if(!o.startsWith("blob:")){let t=await fetch(o,{signal:AbortSignal.timeout(2e4)});if(!t.ok)throw new Error(`Motion clip: HTTP ${t.status}`);o=URL.createObjectURL(await t.blob()),window.addEventListener("pagehide",m=>{m.persisted||URL.revokeObjectURL(o)})}await new Promise((t,m)=>{let s=setTimeout(()=>m(new Error("Video timeout")),15e3);a.onloadeddata=()=>{clearTimeout(s),t()},a.onerror=()=>{clearTimeout(s),m(new Error("Video unavailable"))},a.src=o,a.load()});let c=new $e(a);c.flipY=!1,c.colorSpace=ce,B.traverse(t=>{t.isMesh&&C(t,!1,c)}),C(A.scene.getObjectByName("Ocean"),!0,c);let S=.1*(1-59/2300),h=new Ke(320*S,128*S),r=h.attributes.uv;for(let t=0;t<r.count;t++)r.setXY(t,r.getX(t)*480/1536,(1-r.getY(t))*192/720);let l=new K({map:c,transparent:!0,depthWrite:!1});l.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("#include <alphamap_fragment>","diffuseColor.a *= texture2D(map, vMapUv + vec2(480.0/1536.0,0.0)).r;")},k=new oe(h,l),k.position.set(-112*S,-16*S,5.9),B.add(k),a.requestVideoFrameCallback&&a.requestVideoFrameCallback(x),a.onseeked=()=>E(a.currentTime)}catch(o){console.warn("Using the tracked GLB motion without video",o),y=!0,a.onerror=a.onloadeddata=null,a.removeAttribute("src"),a.load()}return H.onclick=()=>v(!p),w.onclick=()=>{a.playbackRate=a.playbackRate===1?.5:1,R()},F.oninput=()=>{v(!1),E(Number(F.value)*P/1e3),y||(a.currentTime=z)},await v(p),{boat:B,fallback:y,tick(o,c,S){k&&(k.visible=c==="model"&&!S),p&&y&&E((z+o*a.playbackRate)%P),p&&!y&&!a.requestVideoFrameCallback&&E(a.currentTime),g!==z&&(d.setTime(z),F.value=Math.round(1e3*z/P),g=z,n())}}}async function at(A,q,M,n){let B=await fetch(q("beach-dance.bin"));if(!B.ok)throw new Error(`Dance: HTTP ${B.status}`);let d=await B.arrayBuffer(),[b,a,H,F]=new Uint32Array(d,0,4),w=a*3,P=16+H*2,z=new Int16Array(d,P+w);if(!F||!b||z.length!==w*b)throw new Error("Invalid dance clip");let g=new de;g.setIndex(new ue(new Uint16Array(d,16,H),1));let y=new Uint8Array(d,P,w),p=new Float32Array(w),k=new We;for(let s=0;s<w;s+=3)k.setRGB(y[s]/255,y[s+1]/255,y[s+2]/255,ce).toArray(p,s);g.setAttribute("color",new ue(p,3));let R=new ue(new Float32Array(w),3);R.setUsage(le),g.setAttribute("position",R);let E={model:new se({vertexColors:!0,roughness:.76}),clay:new se({color:13948375,roughness:.92}),wire:new K({color:16756069,wireframe:!0})},x=new oe(g,E.model);x.name="Beach dancer",x.frustumCulled=!1,x.scale.setScalar(16.8),x.position.set(15.1,-30.3,27),x.updateMatrix();let v=new oe(g,new K({color:1578019,opacity:.53,transparent:!0,depthWrite:!1,side:ae,stencilWrite:!0,stencilFunc:Re,stencilRef:0,stencilZPass:qe}));v.material.forceSinglePass=!0,v.matrixAutoUpdate=!1,v.frustumCulled=!1,v.matrix.copy(x.matrix).multiply(new He().set(1,.31,0,0,0,-.085,-.16,0,0,.08,.46,-.06,0,0,0,1)),A.add(x,v);let C=document.querySelector("#motion"),o=document.querySelector("#clip-time"),c=document.querySelector("#slow"),S=b/F,h=!M,r=1,l=0,t=-1;function m(){C.textContent=h?"\u6682\u505C\u821E\u8E48":"\u64AD\u653E\u821E\u8E48",C.setAttribute("aria-pressed",String(h)),c.setAttribute("aria-pressed",String(r===.5)),n()}return C.onclick=()=>{h=!h,m()},c.onclick=()=>{r=r===1?.5:1,m()},o.oninput=()=>{h=!1,l=Number(o.value)/1e3*S,m()},m(),{tick(s,D,f){if(x.visible=D!=="cloud",v.visible=D==="model"&&!f,!x.visible||(x.material=E[D],h&&(l=(l+Math.min(s,.1)*r)%S),l===t))return;t=l;let W=l*F,N=Math.floor(W)%b,X=W-Math.floor(W),$=N*w,U=(N+1)%b*w;for(let O=0;O<w;O++)R.array[O]=((1-X)*z[$+O]+X*z[U+O])/4096;R.needsUpdate=!0,g.computeVertexNormals(),o.value=Math.round(1e3*l/S),n()}}}function lt(){let A=new Uint8Array(65536),q=7648;for(let n=0;n<A.length;n++)q=Math.imul(q,1664525)+1013904223>>>0,A[n]=q>>>24;let M=new Ge(A,256,256,Pe);return M.minFilter=M.magFilter=Fe,M.wrapS=M.wrapT=Ue,M.needsUpdate=!0,M}function pt(A,q){let M=A.material.clone();A.material=M,M.onBeforeCompile=n=>{Object.assign(n.uniforms,q),n.fragmentShader=`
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
    `)}}function ot(A,q,M){let n=A.scene,B=new fe(n),d=A.animations[0];if(!d)throw new Error("Shore walk animation unavailable");let b=B.clipAction(d);b.setLoop(Ee,1),b.clampWhenFinished=!0,b.play();let a=r=>n.getObjectByName(r),H=["Green","Yellow","Black"],F=H.flatMap(r=>[a(r+"_shoe0"),a(r+"_shoe1")]),w=a("Surfboard"),P=H.map(r=>a(r+"_torso")),z=[a("Wader_shoe0"),a("Wader_shoe1")],g={foamMap:{value:lt()},shoreTime:{value:0},shoes:{value:F.map(()=>new Ie)},hips:{value:P.map(()=>new pe)},board:{value:new pe},splash:{value:z.map(()=>new pe)}},y=a("Ocean");for(let r of[y,a("Foreshore")])pt(r,g);let p=y.geometry.attributes.position,k=p.array.slice();p.setUsage(le);let R=document.querySelector("#motion"),E=document.querySelector("#clip-time"),x=document.querySelector("#slow"),v=!q,C=1,o=0,c=-1;function S(){R.textContent=v?"\u6682\u505C\u52A8\u6001":"\u64AD\u653E\u52A8\u6001",R.setAttribute("aria-pressed",String(v)),x.setAttribute("aria-pressed",String(C===.5)),M()}R.onclick=()=>{v=!v,S()},x.onclick=()=>{C=C===1?.5:1,S()},E.oninput=()=>{v=!1,o=Number(E.value)/1e3*d.duration,S()},S();function h(r,l){let{x:t,y:m,z:s}=r.position,D=10/(1-s/268);l.set(384+t*D,288-m*D)}return{target:a("Yellow_torso").position,tick(r,l){if(l!=="cloud"&&(v&&(o=(o+Math.min(r,.1)*C)%d.duration),o!==c)){c=o,b.paused=!1,B.setTime(Math.min(d.duration-1e-4,o)),g.shoreTime.value=o,h(w,g.board.value),z.forEach((t,m)=>h(t,g.splash.value[m])),P.forEach((t,m)=>h(t,g.hips.value[m])),F.forEach((t,m)=>{let s=g.shoes.value[m];h(t,s);let D=[367,367,371][Math.floor(m/2)]+.026*(s.x-[198,313,366][Math.floor(m/2)]),f=Math.max(0,D-s.y-8);s.x-=.6*f,s.y=D+.13*f,s.z=Math.max(0,1-f/9)});for(let t=0;t<k.length;t+=3){let m=k[t],s=k[t+1],D=Math.sin(s*.71+o*3.927+.45*Math.sin(.12*m+o)),f=Math.min(1,Math.max(0,(13-s)*.35),Math.max(0,(s+4)*.25));p.array[t+2]=k[t+2]+.35*f*D,p.array[t+1]=s+.12*f*D}p.needsUpdate=!0,l==="clay"&&y.geometry.computeVertexNormals(),E.value=Math.round(1e3*o/d.duration),M()}}}}var ut={lighthouse:{size:[1024,1024*2010/2666],dist:527,focus:[1.55,21,-1],arc:4.4},boat:{size:[1024,768],dist:230,focus:[3.85,-9.5,-2.9]},beach:{size:[1024,768],dist:354,focus:[1,0,-1]},warning:{size:[768,1024],dist:358,focus:[1.35,10,-13],arc:2.7},walkers:{size:[768,576],dist:268,focus:[1.7,-2,1]},"walkers-photo":{size:[768,576],dist:268,focus:[1.7,-9,2]},bend:{size:[576,768],dist:107.2,focus:[1.35,1,-7],estimated:!0},outbound:{size:[768,576],dist:268,focus:[4.2,1.5,-8.5]},inlet:{size:[576,768],dist:268.5,focus:[1.28,0,9],estimated:!0},street:{size:[576,768],dist:107,focus:[1.52,0,-9],estimated:!0,arc:2.3},twilight:{size:[576,768],dist:211,focus:[2,0,-15],arc:2.3},skyline:{size:[768,576],dist:107,focus:[1.2,0,-12],arc:2.3},sunset:{size:[768,576],dist:267,focus:[1,0,0],arc:2.3},tram:{size:[576,768],dist:470,focus:[1.56,-5,-2],estimated:!0,arc:2.3},wind:{size:[768,576],dist:267,focus:[2.4,0,-4],estimated:!0,arc:2.3},shops:{size:[768,576],dist:107,focus:[1.12,-2,0],estimated:!0,arc:2.3}},dt=new Set(["Backdrop","Promenade","Sky","Ocean","Gull","Foreshore","Coastal_road","Grassy_bank","Breakwater","Rocks","Hills","Headland"]);async function yt(A,q,M){let n=i=>document.querySelector(i),B=n("main"),d=n("canvas"),b=n("#play"),a=n("#focus"),H=n("#status"),F=document.body.dataset.scene,w=F==="boat",P=F==="warning",z=F==="walkers",g=matchMedia("(prefers-reduced-motion: reduce)").matches,{size:[y,p],dist:k,focus:R,arc:E=3.4,estimated:x}=ut[F],v=Math.PI/180,C=Ve.clamp,o=new _e,c=new Oe(20,1,1,1200),S=new Je,h=[],r,l,t,m,s="model",D=!1,f=!1,W=0,N=0,X=0,$=0,U=1,O=0,_=!0,st=new se({color:13948375,roughness:.92,side:ae}),rt=new je({color:16761990,transparent:!0,opacity:.56}),it=new K({color:1450283,side:ae,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1});function ye(){let i=B.clientWidth,T=B.clientHeight;r.setSize(i,T,!1),r.setPixelRatio(Math.min(2,devicePixelRatio)),c.aspect=i/T,c.fov=2*Math.atan(p*.05/k*Math.max(1,y/p/c.aspect)*1.055)/v,_=!0}function xe(){c.zoom=U,c.updateProjectionMatrix();let i=W*v,T=N*v,e=f?w?t.boat.position:t?.target:null,L=X+(e?.x??0),V=$+(e?.y??0),Y=e?(w?8.4:0)+e.z:0;c.position.set(L+k*Math.sin(i)*Math.cos(T),V+k*Math.sin(T),Y+k*Math.cos(i)*Math.cos(T)),c.lookAt(L,V,Y),l.material.size=B.clientHeight/m*U*1.4*Math.min(1,c.aspect*p/y);let I=D&&s==="model"&&!f&&U===1;if(I){let G=B.clientWidth,j=B.clientHeight,Z=Math.min(G/y,j/p)/1.055,ee=y*Z*.94,ne=p*Z*.955;r.clear(),r.setScissor((G-ee)/2,(j-ne)/2,ee,ne),r.setScissorTest(!0)}r.render(o,c),I&&r.setScissorTest(!1),n("#angle").textContent=`${W.toFixed(1)}\xB0  /  ${Math.round(U*100)}%`,_=!1}function Te(){let i=S.getDelta();t?.tick(i,s,f),D&&(O+=Math.min(i,.08)*.42,W=Math.sin(O)*(f?12:E),N=1.15*Math.sin(2*O),_=!0),_&&xe(),requestAnimationFrame(Te)}function Q(){D=!1,b.setAttribute("aria-pressed","false"),b.lastChild.textContent="\u81EA\u52A8\u73AF\u7ED5"}function re(){Q(),X=$=W=N=O=0,U=1,_=!0}function ie(){if(l.visible=s==="cloud",a.disabled=l.visible,w||P||z)for(let i of["#motion","#clip-time","#slow"])n(i).disabled=l.visible||!t;a.setAttribute("aria-pressed",String(f));for(let{m:i,tex:T,line:e,env:L}of h)i.visible=!l.visible&&(!L||!f&&(s==="model"||i.name!=="Sky")),e.visible=i.visible&&s==="wire",i.material=s==="wire"?it:s==="clay"?st:T;n("#info").textContent=z&&s==="model"?"\u7167\u7247\u52A8\u753B \xB7 4.8 \u79D2\u5FAA\u73AF":P&&!l.visible&&s==="model"?t?"SMPL \u821E\u8E48 \xB7 8 \u79D2\u5FAA\u73AF":"\u821E\u8E48\u52A0\u8F7D\u5931\u8D25 \xB7 \u53EF\u89C2\u770B\u89C6\u9891":l.visible?w?"\u89C6\u9891\u53C2\u8003\u5E27 \xB7 \u4F30\u7B97\u6DF1\u5EA6":x?"\u4F30\u7B97\u70B9\u4E91 \xB7 \u76F8\u5BF9\u6DF1\u5EA6":"HEIC \u89C6\u5DEE \xB7 \u76F8\u5BF9\u6DF1\u5EA6":f?"\u4E3B\u4F53\u7ED3\u6784":s==="model"?w?t.fallback?"\u8F68\u8FF9\u52A8\u753B \xB7 \u89C6\u9891\u8D34\u56FE\u4E0D\u53EF\u7528":"\u5B9E\u62CD\u52A8\u6001 \xB7 1.77 \u79D2\u5FAA\u73AF":x?"HEIC \u9759\u5E27 \xB7 \u4F30\u7B97\u6DF1\u5EA6":"HEIC \u9759\u5E27 \xB7 \u5355\u89C6\u89D2\u91CD\u5EFA":s==="clay"?"\u767D\u6A21 \xB7 \u7ACB\u4F53\u5149\u7167":"\u7ED3\u6784\u7EBF\u6846",document.querySelectorAll("[data-mode]").forEach(i=>i.setAttribute("aria-pressed",String(i.dataset.mode===s))),_=!0}function Me(i,T){let e=f?56:22;W=C(W+i,-e,e),N=C(N+T,-18,f?39:21),_=!0}function me(i,T){let e=2*k*Math.tan(c.fov*v/2)/B.clientHeight/U;X=C(X-i*e,-51,51),$=C($+T*e,-p*.05,p*.05),_=!0}function ke(i,T,e){let L=U;U=C(U*i,.57,10);let V=d.getBoundingClientRect();me((T-V.x-V.width/2)*(1-U/L),(e-V.y-V.height/2)*(1-U/L))}function nt(){let i=new Map,T=()=>{let[e,L]=i.values();return Math.hypot(e.x-L.x,e.y-L.y)};d.onpointerdown=e=>{d.setPointerCapture(e.pointerId),Q(),i.set(e.pointerId,e)},d.onpointermove=e=>{let L=i.get(e.pointerId);if(!L)return;let V=i.size===2?T():0;i.set(e.pointerId,e);let Y=e.x-L.x,I=e.y-L.y;if(V>0){let[G,j]=i.values();me(Y/2,I/2),ke(T()/V,(G.x+j.x)/2,(G.y+j.y)/2)}else e.buttons===2||e.shiftKey?me(Y,I):Me(-Y*.085/Math.sqrt(U),I*.073/Math.sqrt(U))},d.onpointercancel=d.onpointerup=d.onlostpointercapture=e=>i.delete(e.pointerId),d.oncontextmenu=e=>e.preventDefault(),d.onwheel=e=>{e.preventDefault(),Q(),ke(Math.exp(-.0018*e.deltaY),e.clientX,e.clientY)},d.ondblclick=re,n("#home").onclick=()=>{f=!1,re(),ie()},b.onclick=()=>{if(D){Q();return}O=Math.asin(C(W/(f?12:E),-1,1)),D=!0,b.setAttribute("aria-pressed","true"),b.lastChild.textContent="\u6682\u505C\u73AF\u7ED5"},a.onclick=()=>{f=!f,re(),f&&([U,X,$]=R),ie()},window.onkeydown=e=>{e.key==="Escape"&&n("#home").click(),e.key.startsWith("Arrow")&&e.target.type!=="range"&&(e.preventDefault(),Q(),Me((+(e.key==="ArrowRight")-+(e.key==="ArrowLeft"))*2,(+(e.key==="ArrowUp")-+(e.key==="ArrowDown"))*2))},document.querySelectorAll("[data-mode]").forEach(e=>e.onclick=()=>{e.dataset.mode==="cloud"&&f&&(f=!1,re()),s=e.dataset.mode,ie()})}async function ct(){r=new Qe({canvas:d,stencil:P,antialias:!0,alpha:!0,preserveDrawingBuffer:!0});let i=await new et().parseAsync(A,""),T=i.scene;o.add(T);let e,L=[];if(T.traverse(u=>{u.isMesh&&(L.push(u),u.material.name==="Photo"&&(e=u.material.map))}),w&&(t=await tt(i,M,g,()=>{_=!0})),z&&(t=ot(i,g,()=>{_=!0})),P)try{t=await at(o,M,g,()=>{_=!0})}catch(u){console.warn("Dance unavailable",u),n("#motion").textContent="\u821E\u8E48\u4E0D\u53EF\u7528"}for(let u of L){u.material.map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy()),u.geometry.computeVertexNormals();let J=u.name==="Ocean"?new ve(u.geometry,12):new ve(u.geometry,3),te=new Ye(J,rt);u.add(te),h.push({m:u,line:te,tex:u.material,env:w?!u.name.startsWith("Vessel"):dt.has(u.name)})}o.add(new Ze(15070463,9144724,1.3));let V=new ge(16771021,2.6);V.position.set(-1,1,.62),o.add(V);let Y=new ge(10799866,1.25);Y.position.set(.8,0,-1),o.add(Y);let I=new Image;I.src=q,await I.decode();let G=I.width,j=I.height,Z=document.createElement("canvas");m=j,Z.width=G,Z.height=j;let ee=Z.getContext("2d");ee.drawImage(I,0,0);let ne=ee.getImageData(0,0,G,j).data,Se=[],Ae=[];for(let u=0;u<j;u++)for(let J=0;J<G;J++){let te=(J+.5)/G,Ce=(u+.5)/j,De=ne[4*(u*G+J)],Be=x?(125-De)/3.8:(110-De)*.2,Le=1+Be/k;Se.push((te-.5)*y*.1*Le,(.5-Ce)*p*.1*Le,-Be),Ae.push(te,Ce)}let he=new de;he.setAttribute("position",new we(Se,3)),he.setAttribute("uv",new we(Ae,2));let ze=new Ne({size:1.4,map:e,sizeAttenuation:!1});ze.onBeforeCompile=u=>{u.vertexShader=`varying vec2 vPhoto;
`+u.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vPhoto=uv;`),u.fragmentShader=`varying vec2 vPhoto;
`+u.fragmentShader.replace("#include <map_particle_fragment>","diffuseColor *= texture2D(map,vPhoto);")},l=new Xe(he,ze),o.add(l),ye(),window.addEventListener("resize",ye),nt(),ie(),g||b.onclick(),xe(),H.hidden=!0,document.body.classList.add("ready"),requestAnimationFrame(Te)}await ct()}export{yt as start};
