import{B as Ke,C as et,D as tt,E as ot,F as at,G as ke,J as st,K as J,M as rt,N as Se,O as nt,P as it,Q as ct,R as lt,a as We,b as ie,d as qe,e as _e,f as Ge,g as Re,h as fe,i as je,j as Oe,k as de,l as Ne,m as ue,n as Ye,o as Xe,p as he,q as Q,r as me,s as Me,t as ge,u as ae,v as Ze,w as $e,x as Te,y as Qe,z as Je}from"./chunk-C37M7RVK.js";async function pt(t,A,v,r){let o=await fetch(A("beach-dance.bin"));if(!o.ok)throw new Error(`Dance: HTTP ${o.status}`);let n=await o.arrayBuffer(),[l,w,V,D]=new Uint32Array(n,0,4),M=w*3,U=16+V*2,f=new Int16Array(n,U+M);if(!D||!l||f.length!==M*l)throw new Error("Invalid dance clip");let s=new ge;s.setIndex(new me(new Uint16Array(n,16,V),1));let g=new Uint8Array(n,U,M),z=new Float32Array(M),P=new he;for(let b=0;b<M;b+=3)P.setRGB(g[b]/255,g[b+1]/255,g[b+2]/255,fe).toArray(z,b);s.setAttribute("color",new me(z,3));let B=new me(new Float32Array(M),3);B.setUsage(de),s.setAttribute("position",B);let X={model:new J({vertexColors:!0,roughness:.76}),clay:new J({color:13948375,roughness:.92}),wire:new Q({color:16756069,wireframe:!0})},F=new ae(s,X.model);F.name="Beach dancer",F.frustumCulled=!1,F.scale.setScalar(16.8),F.position.set(15.1,-30.3,27),F.updateMatrix();let a=new ae(s,new Q({color:1578019,opacity:.53,transparent:!0,depthWrite:!1,side:ie,stencilWrite:!0,stencilFunc:Oe,stencilRef:0,stencilZPass:je}));a.material.forceSinglePass=!0,a.matrixAutoUpdate=!1,a.frustumCulled=!1,a.matrix.copy(F.matrix).multiply(new Xe().set(1,.31,0,0,0,-.085,-.16,0,0,.08,.46,-.06,0,0,0,1)),t.add(F,a);let h=document.querySelector("#motion"),c=document.querySelector("#clip-time"),C=document.querySelector("#slow"),m=l/D,E=!v,k=1,T=0,d=-1;function x(){h.textContent=E?"\u6682\u505C\u821E\u8E48":"\u64AD\u653E\u821E\u8E48",h.setAttribute("aria-pressed",String(E)),C.setAttribute("aria-pressed",String(k===.5)),r()}return h.onclick=()=>{E=!E,x()},C.onclick=()=>{k=k===1?.5:1,x()},c.oninput=()=>{E=!1,T=Number(c.value)/1e3*m,x()},x(),{tick(b,p,L){if(F.visible=p!=="cloud",a.visible=p==="model"&&!L,!F.visible||(F.material=X[p],E&&(T=(T+Math.min(b,.1)*k)%m),T===d))return;d=T;let S=T*D,W=Math.floor(S)%l,j=S-Math.floor(S),_=W*M,O=(W+1)%l*M;for(let u=0;u<M;u++)B.array[u]=((1-j)*f[_+u]+j*f[O+u])/4096;B.needsUpdate=!0,s.computeVertexNormals(),c.value=Math.round(1e3*T/m),r()}}}function wt(){let t=new Uint8Array(65536),A=7648;for(let r=0;r<t.length;r++)A=Math.imul(A,1664525)+1013904223>>>0,t[r]=A>>>24;let v=new Je(t,256,256,Ge);return v.minFilter=v.magFilter=_e,v.wrapS=v.wrapT=qe,v.needsUpdate=!0,v}function bt(t,A){let v=t.material.clone();t.material=v,v.onBeforeCompile=r=>{Object.assign(r.uniforms,A),r.fragmentShader=`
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
    `+r.fragmentShader.replace("#include <map_fragment>",`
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
    `)}}function ft(t,A,v){let r=t.scene,o=new it(r),n=t.animations[0];if(!n)throw new Error("Shore walk animation unavailable");let l=o.clipAction(n);l.setLoop(Re,1),l.clampWhenFinished=!0,l.play();let w=k=>r.getObjectByName(k),V=["Green","Yellow","Black"],D=V.flatMap(k=>[w(k+"_shoe0"),w(k+"_shoe1")]),M=w("Surfboard"),U=V.map(k=>w(k+"_torso")),f=[w("Wader_shoe0"),w("Wader_shoe1")],s={foamMap:{value:wt()},shoreTime:{value:0},shoes:{value:D.map(()=>new Ye)},hips:{value:U.map(()=>new ue)},board:{value:new ue},splash:{value:f.map(()=>new ue)}},g=w("Ocean");for(let k of[g,w("Foreshore")])bt(k,s);let z=g.geometry.attributes.position,P=z.array.slice();z.setUsage(de);let B=document.querySelector("#motion"),X=document.querySelector("#clip-time"),F=document.querySelector("#slow"),a=!A,h=1,c=0,C=-1;function m(){B.textContent=a?"\u6682\u505C\u52A8\u6001":"\u64AD\u653E\u52A8\u6001",B.setAttribute("aria-pressed",String(a)),F.setAttribute("aria-pressed",String(h===.5)),v()}B.onclick=()=>{a=!a,m()},F.onclick=()=>{h=h===1?.5:1,m()},X.oninput=()=>{a=!1,c=Number(X.value)/1e3*n.duration,m()},m();function E(k,T){let{x:d,y:x,z:b}=k.position,p=10/(1-b/268);T.set(384+d*p,288-x*p)}return{target:w("Yellow_torso").position,tick(k,T){if(T!=="cloud"&&(a&&(c=(c+Math.min(k,.1)*h)%n.duration),c!==C)){C=c,l.paused=!1,o.setTime(Math.min(n.duration-1e-4,c)),s.shoreTime.value=c,E(M,s.board.value),f.forEach((d,x)=>E(d,s.splash.value[x])),U.forEach((d,x)=>E(d,s.hips.value[x])),D.forEach((d,x)=>{let b=s.shoes.value[x];E(d,b);let p=[367,367,371][Math.floor(x/2)]+.026*(b.x-[198,313,366][Math.floor(x/2)]),L=Math.max(0,p-b.y-8);b.x-=.6*L,b.y=p+.13*L,b.z=Math.max(0,1-L/9)});for(let d=0;d<P.length;d+=3){let x=P[d],b=P[d+1],p=Math.sin(b*.71+c*3.927+.45*Math.sin(.12*x+c)),L=Math.min(1,Math.max(0,(13-b)*.35),Math.max(0,(b+4)*.25));z.array[d+2]=P[d+2]+.35*L*p,z.array[d+1]=b+.12*L*p}z.needsUpdate=!0,T==="clay"&&g.geometry.computeVertexNormals(),X.value=Math.round(1e3*c/n.duration),v()}}}}var ze="#0a0d14";function we(t,A,v,r,o){let n=document.createElement("canvas");n.width=n.height=512;let l=n.getContext("2d");l.translate(256,256),l.scale(256/v,256/r),l.translate(-t,-A),l.lineCap="round",l.lineJoin="round",l.lineWidth=2.25,l.strokeStyle=ze,l.fillStyle="#fff",o(l);let w=new at(n);return w.colorSpace=fe,w}function yt(t,A){let v=new Path2D("M96 49 C62 46 42 57 42 82 C42 108 67 124 96 124 C125 124 150 108 150 82 C150 57 130 46 96 49Z");t.fill(v),t.stroke(v),t.save(),t.strokeStyle="white",t.lineWidth=3.2,t.stroke(new Path2D("M62 24 Q65 20 69 19")),t.restore(),t.stroke(new Path2D("M96 70 V109 M60 91 C75 115 117 115 132 91"));for(let r of[-1,1])t.save(),t.translate(96,0),t.scale(r,1),t.stroke(new Path2D("M26 72 L45 66 M26 79 L48 79 M26 86 L45 90")),t.beginPath(),t.ellipse(12,49,12.4,18,-.055,0,2*Math.PI),t.fill(),t.stroke(),A==="blink"?t.stroke(new Path2D("M5 52 Q11 57 17 52")):(t.fillStyle=ze,t.beginPath(),t.ellipse(8,51,4.6,6.7,0,0,2*Math.PI),t.fill(),t.fillStyle="#fff",t.beginPath(),t.arc(7,49,1.65,0,2*Math.PI),t.fill()),t.restore()}function dt(){let t={};for(let o of["smile","blink"])t[o]=we(96,66,62,60,n=>yt(n,o));let A=we(96,66,8,8,o=>{o.beginPath(),o.arc(93.6,63,2.5,0,2*Math.PI),o.fill()}),v=we(96,150,42,38,o=>{o.beginPath(),o.ellipse(96,152,32,27,0,0,2*Math.PI),o.fill(),o.stroke(),o.stroke(new Path2D("M75 149 H117 C117 176 75 176 75 149Z"))}),r=we(96,134,9,9,o=>{o.lineWidth=1.6,o.stroke(new Path2D("M86 131 H106 M86 134 H106 M96 137 V143")),o.fillStyle=ze,o.beginPath(),o.ellipse(96,137,3.1,1.8,0,0,2*Math.PI),o.fill()});return{faces:t,nose:A,pocket:v,bell:r}}var{sin:K,cos:ee,PI:xt}=Math;function Mt(){let{faces:t,pocket:A,nose:v,bell:r}=dt(),o=625891,n=16777215,l=15408148,w=16764690,V=new Q({color:658708,side:We}),D=new Map,M=[];function U(a,h,c,C){let m=new Te;return a.add(m),m.position.set(h,c,C),m}function f(a,h,c,C,m,E,k,T,d,x=1,b=0){let p=new st(1,40,24),{position:L,uv:S}=p.attributes,W=u=>Math.sign(u)*Math.abs(u)**x;for(let u=0;u<L.count;u++){let Z=W(L.getX(u)),q=W(L.getY(u)),be=W(L.getZ(u));S.setXY(u,Z*.5+.5,q*.5+.5),L.setXYZ(u,Z*m,q*E+b*Z*Z,be*k)}p.computeVertexNormals();let j=new Ze({uniforms:{base:{value:new he(T)},paint:{value:d??null}},defines:d?{PAINTED:1}:{},vertexShader:`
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
        }`}),_=new ae(p,j);a.add(_),_.position.set(h,c,C),D.set(_,j);let O=new ae(p,V);return O.scale.set(1+2/m,1+2/E,1+2/k),_.add(O),M.push(O),_}let s=new Te,g=U(s,0,-23,0);f(s,0,-46,0,42,38,36,o,A,.72),f(s,0,-17,0,33,13,32,o),f(s,0,-63,-35,2,2,6,658708),f(s,0,-63,-43,7,7,7,l),f(s,0,-23,0,39,5.7,38,l,null,.65,5);let z=f(g,0,59,0,62,60,59,o,t.smile,.94);f(g,0,59,64,8,8,8,l,v),f(s,0,-30,43,9,9,9,w,r);let P=[];for(let a of[-1,1]){let h=U(s,a*36,-26,0);f(h,0,-20,0,9.5,24,10,o,null,.76),f(h,0,-43,0,10,10,10,n);let c=U(s,a*21,-65,0);f(c,0,-12,0,14,15,15,o,null,.7),f(c,a*4,-24,5,17.5,7.5,22,n,null,.58),P.push({side:a,arm:h,leg:c})}f(g,0,119,0,13,5,13,w),f(g,0,132,0,2.7,14,2.7,w,null,.45);let B=U(g,0,146,0);f(B,0,0,0,6,5,6,w);for(let a of[-1,1])f(B,a*30,0,0,30,2.5,9,w,null,.72).rotation.x=.23;let X=new J({color:14738406}),F=new Q({color:16761990,wireframe:!0});return{body:s,setMode(a){s.visible=a!=="cloud";for(let h of M)h.visible=a==="model";for(let[h,c]of D)h.material=a==="wire"?F:a==="clay"?X:c},pose(a){let h=Math.tanh(1.8*ee(a));s.rotation.set(.32+.13*ee(3*a),h*.86,-.25*h+.11*K(4*a),"ZXY"),g.rotation.set(-.17,-.38*h,.09*K(5*a)),B.rotation.y=42*a,D.get(z).uniforms.paint.value=ee(3*a+1.2)>.992?t.blink:t.smile;for(let{side:c,arm:C,leg:m}of P){let E=c===-1?Math.max(0,ee(2*a))**4:0;C.rotation.z=c*(1.32+.16*K(4*a)+E*(.76+.34*K(16*a))),C.rotation.x=-.36,m.rotation.x=.48+c*.31*K(6*a),m.rotation.z=c*.13}}}}function ut(t,A,v,r){let o=Mt();t.add(o.body);let n=document.querySelector("#motion"),l=document.querySelector("#clip-time"),w=document.querySelector("#slow"),V=!v,D=1,M=0,U;function f(){let g=2*xt*M-.52,z=14+9*ee(g),P=1-z/A;o.body.position.set(25*K(g)*P,(14.5+2.3*K(3*g)-1.6*ee(g))*P,z),o.body.scale.setScalar(.037+.009*ee(g)),o.pose(g),l.value=Math.round(M*1e3),r()}function s(){n.setAttribute("aria-pressed",String(V)),n.textContent=V?"\u6682\u505C\u98DE\u884C":"\u7EE7\u7EED\u98DE\u884C",w.setAttribute("aria-pressed",String(D<1))}return n.onclick=()=>{V=!V,s()},w.onclick=()=>{D=D===1?.5:1,s()},l.oninput=()=>{V=!1,M=l.valueAsNumber/1e3,s(),f()},s(),f(),{target:o.body.position,tick(g,z){U!==z&&(U=z,o.setMode(U),r()),!(!V||!o.body.visible)&&(M=(M+Math.min(g,.1)*D/12)%1,f())}}}var Tt={lighthouse:{size:[1024,1024*2010/2666],dist:527,focus:[1.55,21,-1],arc:4.4},boat:{size:[1024,768],dist:230,focus:[3.85,-9.5,-2.9]},beach:{size:[1024,768],dist:354,focus:[1,0,-1]},warning:{size:[768,1024],dist:358,focus:[1.35,10,-13],arc:2.7},walkers:{size:[768,576],dist:268,focus:[1.7,-2,1]},"walkers-photo":{size:[768,576],dist:268,focus:[1.7,-9,2]},bend:{size:[576,768],dist:107.2,focus:[1.35,1,-7],estimated:!0},outbound:{size:[768,576],dist:268,focus:[4.2,1.5,-8.5]},inlet:{size:[576,768],dist:268.5,focus:[1.28,0,9],estimated:!0},street:{size:[576,768],dist:107,focus:[1.52,0,-9],estimated:!0,arc:2.3},skyline:{size:[768,576],dist:107,focus:[1.2,0,-12],arc:2.3},tram:{size:[576,768],dist:470,focus:[1.56,-5,-2],estimated:!0,arc:2.3},wind:{size:[768,576],dist:267,focus:[2.4,0,-4],estimated:!0,arc:2.3},shops:{size:[768,576],dist:107,focus:[1.12,-2,0],estimated:!0,arc:2.3}},kt=new Set(["Backdrop","Promenade","Sky","Ocean","Gull","Foreshore","Coastal_road","Grassy_bank","Breakwater","Rocks","Hills","Headland"]);async function Ut(t,A,v){let r=i=>document.querySelector(i),o=r("main"),n=r("canvas"),l=r("#play"),w=r("#focus"),V=r("#status"),D=document.body.dataset.scene,M=D==="boat",U=D==="warning",f=D==="walkers",s=D==="skyline-flight",g=matchMedia("(prefers-reduced-motion: reduce)").matches,{size:[z,P],dist:B,focus:X,arc:F=3.4,estimated:a}=Tt[s?"skyline":D],h=Math.PI/180,c=Ne.clamp,C=new Qe,m=new $e(20,1,1,1200),E=new nt,k=[],T,d,x,b,p="model",L=!1,S=!1,W=0,j=0,_=0,O=0,u=1,Z=0,q=!0,be=new J({color:13948375,roughness:.92,side:ie}),ht=new Ke({color:16761990,transparent:!0,opacity:.56}),mt=new Q({color:1450283,side:ie,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:1});function Ae(){let i=o.clientWidth,I=o.clientHeight;T.setSize(i,I,!1),T.setPixelRatio(Math.min(2,devicePixelRatio)),m.aspect=i/I,m.fov=2*Math.atan(P*.05/B*Math.max(1,z/P/m.aspect)*1.055)/h,q=!0}function De(){m.zoom=u,m.updateProjectionMatrix();let i=W*h,I=j*h,e=S?x?.target:null,H=_+(e?.x??0),G=O+(e?.y??0),$=e?.z??(M&&S?8.4:0);m.position.set(H+B*Math.sin(i)*Math.cos(I),G+B*Math.sin(I),$+B*Math.cos(i)*Math.cos(I)),m.lookAt(H,G,$),d.material.size=o.clientHeight/b*u*1.4*Math.min(1,m.aspect*P/z);let R=L&&p==="model"&&!S&&u===1;if(R){let N=o.clientWidth,Y=o.clientHeight,te=Math.min(N/z,Y/P)/1.055,re=z*te*.94,pe=P*te*.955;T.clear(),T.setScissor((N-re)/2,(Y-pe)/2,re,pe),T.setScissorTest(!0)}T.render(C,m),R&&T.setScissorTest(!1),r("#angle").textContent=`${W.toFixed(1)}\xB0  /  ${Math.round(u*100)}%`,q=!1}function Pe(){let i=E.getDelta();x?.tick(i,p,S),L&&(Z+=Math.min(i,.08)*.42,W=Math.sin(Z)*(S?12:F),j=1.15*Math.sin(2*Z),q=!0),q&&De(),requestAnimationFrame(Pe)}function se(){L=!1,l.setAttribute("aria-pressed","false"),l.lastChild.textContent="\u81EA\u52A8\u73AF\u7ED5"}function ce(){se(),_=O=W=j=Z=0,u=1,q=!0}function le(){if(d.visible=p==="cloud",w.disabled=d.visible,U||f||s)for(let i of["#motion","#clip-time","#slow"])r(i).disabled=d.visible||!x;w.setAttribute("aria-pressed",String(S));for(let{m:i,tex:I,line:e,env:H}of k)i.visible=!d.visible&&(!H||!S&&(p==="model"||i.name!=="Sky")),e.visible=i.visible&&p==="wire",i.material=p==="wire"?mt:p==="clay"?be:I;r("#info").textContent=f&&p==="model"?"\u7167\u7247\u52A8\u753B \xB7 4.8 \u79D2\u5FAA\u73AF":U&&!d.visible&&p==="model"?x?"SMPL \u821E\u8E48 \xB7 8 \u79D2\u5FAA\u73AF":"\u821E\u8E48\u52A0\u8F7D\u5931\u8D25 \xB7 \u53EF\u89C2\u770B\u89C6\u9891":d.visible?M||a?"\u4F30\u7B97\u70B9\u4E91 \xB7 \u76F8\u5BF9\u6DF1\u5EA6":"HEIC \u89C6\u5DEE \xB7 \u76F8\u5BF9\u6DF1\u5EA6":S?"\u4E3B\u4F53\u7ED3\u6784":p==="model"?M?"\u7167\u7247 \xB7 \u4F30\u7B97\u6DF1\u5EA6":a?"HEIC \u9759\u5E27 \xB7 \u4F30\u7B97\u6DF1\u5EA6":"HEIC \u9759\u5E27 \xB7 \u5355\u89C6\u89D2\u91CD\u5EFA":p==="clay"?"\u767D\u6A21 \xB7 \u7ACB\u4F53\u5149\u7167":"\u7ED3\u6784\u7EBF\u6846",s&&p==="model"&&(r("#info").textContent="\u54C6\u5566\u98DE\u8D8A\u7EF4\u6E2F \xB7 12 \u79D2\u5FAA\u73AF"),document.querySelectorAll("[data-mode]").forEach(i=>i.setAttribute("aria-pressed",String(i.dataset.mode===p))),q=!0}function Ce(i,I){let e=S?56:22;W=c(W+i,-e,e),j=c(j+I,-18,S?39:21),q=!0}function ye(i,I){let e=2*B*Math.tan(m.fov*h/2)/o.clientHeight/u;_=c(_-i*e,-51,51),O=c(O+I*e,-P*.05,P*.05),q=!0}function Be(i,I,e){let H=u;u=c(u*i,.57,10);let G=n.getBoundingClientRect();ye((I-G.x-G.width/2)*(1-u/H),(e-G.y-G.height/2)*(1-u/H))}function gt(){let i=new Map,I=()=>{let[e,H]=i.values();return Math.hypot(e.x-H.x,e.y-H.y)};n.onpointerdown=e=>{n.setPointerCapture(e.pointerId),se(),i.set(e.pointerId,e)},n.onpointermove=e=>{let H=i.get(e.pointerId);if(!H)return;let G=i.size===2?I():0;i.set(e.pointerId,e);let $=e.x-H.x,R=e.y-H.y;if(G>0){let[N,Y]=i.values();ye($/2,R/2),Be(I()/G,(N.x+Y.x)/2,(N.y+Y.y)/2)}else e.buttons===2||e.shiftKey?ye($,R):Ce(-$*.085/Math.sqrt(u),R*.073/Math.sqrt(u))},n.onpointercancel=n.onpointerup=n.onlostpointercapture=e=>i.delete(e.pointerId),n.oncontextmenu=e=>e.preventDefault(),n.onwheel=e=>{e.preventDefault(),se(),Be(Math.exp(-.0018*e.deltaY),e.clientX,e.clientY)},n.ondblclick=ce,r("#home").onclick=()=>{S=!1,ce(),le()},l.onclick=()=>{if(L){se();return}Z=Math.asin(c(W/(S?12:F),-1,1)),L=!0,l.setAttribute("aria-pressed","true"),l.lastChild.textContent="\u6682\u505C\u73AF\u7ED5"},w.onclick=()=>{S=!S,ce(),S&&([u,_,O]=s?[4.5,0,0]:X),le()},window.onkeydown=e=>{e.key==="Escape"&&r("#home").click(),e.key.startsWith("Arrow")&&e.target.type!=="range"&&(e.preventDefault(),se(),Ce((+(e.key==="ArrowRight")-+(e.key==="ArrowLeft"))*2,(+(e.key==="ArrowUp")-+(e.key==="ArrowDown"))*2))},document.querySelectorAll("[data-mode]").forEach(e=>e.onclick=()=>{e.dataset.mode==="cloud"&&S&&(S=!1,ce()),p=e.dataset.mode,le()})}async function vt(){T=new ct({canvas:n,stencil:U,antialias:!0,alpha:!0,preserveDrawingBuffer:!0});let i=await new lt().parseAsync(t,""),I=i.scene;C.add(I);let e,H=[];if(I.traverse(y=>{y.isMesh&&(H.push(y),y.material.name==="Photo"&&(e=y.material.map))}),s&&(x=ut(C,B,g,()=>{q=!0})),f&&(x=ft(i,g,()=>{q=!0})),U)try{x=await pt(C,v,g,()=>{q=!0})}catch(y){console.warn("Dance unavailable",y),r("#motion").textContent="\u821E\u8E48\u4E0D\u53EF\u7528"}for(let y of H){y.material.map.anisotropy=Math.min(8,T.capabilities.getMaxAnisotropy()),y.geometry.computeVertexNormals();let oe=y.name==="Ocean"?new ke(y.geometry,12):new ke(y.geometry,3),ne=new et(oe,ht);y.add(ne),k.push({m:y,line:ne,tex:y.material,env:s||(M?!y.name.startsWith("Vessel"):kt.has(y.name))})}C.add(new rt(15070463,9144724,1.3));let G=new Se(16771021,2.6);G.position.set(-1,1,.62),C.add(G);let $=new Se(10799866,1.25);$.position.set(.8,0,-1),C.add($);let R=new Image;R.src=A,await R.decode();let N=R.width,Y=R.height,te=document.createElement("canvas");b=Y,te.width=N,te.height=Y;let re=te.getContext("2d");re.drawImage(R,0,0);let pe=re.getImageData(0,0,N,Y).data,Le=[],Ie=[];for(let y=0;y<Y;y++)for(let oe=0;oe<N;oe++){let ne=(oe+.5)/N,Fe=(y+.5)/Y,Ee=pe[4*(y*N+oe)],He=a?(125-Ee)/3.8:(110-Ee)*.2,Ve=1+He/B;Le.push((ne-.5)*z*.1*Ve,(.5-Fe)*P*.1*Ve,-He),Ie.push(ne,Fe)}let xe=new ge;xe.setAttribute("position",new Me(Le,3)),xe.setAttribute("uv",new Me(Ie,2));let Ue=new tt({size:1.4,map:e,sizeAttenuation:!1});Ue.onBeforeCompile=y=>{y.vertexShader=`varying vec2 vPhoto;
`+y.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vPhoto=uv;`),y.fragmentShader=`varying vec2 vPhoto;
`+y.fragmentShader.replace("#include <map_particle_fragment>","diffuseColor *= texture2D(map,vPhoto);")},d=new ot(xe,Ue),C.add(d),Ae(),window.addEventListener("resize",Ae),gt(),le(),g||l.onclick(),De(),V.hidden=!0,document.body.classList.add("ready"),requestAnimationFrame(Pe)}await vt()}export{Ut as start};
