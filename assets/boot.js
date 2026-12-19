(()=>{window.top===window&&window.addEventListener("DOMContentLoaded",()=>{if(!document.getElementById("render")||window.rivLoad)return;document.documentElement.lang="en",document.title="Rivendell   ·   Astra6.3 × Atlantis";const v=document.createElement("div");v.id="riv-cinema",v.innerHTML=`
    <style>
    body{background:#070f10}
    body>:not(#render,#riv-cinema,script,style){display:none!important}
    #riv-cinema{--gold:#efd399;--edge:6vw;position:fixed;inset:0;z-index:2147483600;pointer-events:none;color:#fff9eb;font:15px/1.5 "Segoe UI",sans-serif;isolation:isolate;user-select:none}
    #riv-cinema *{box-sizing:border-box}
    #riv-cinema .caps{font-size:clamp(10px,.76vw,16px);font-weight:500;text-transform:uppercase;letter-spacing:.25em;line-height:1.6}
    .r-gold{color:var(--gold)}
    #riv-veil{position:absolute;inset:0;overflow:hidden;background:#091112;transition:opacity .9s;pointer-events:auto}
    #riv-veil.out{opacity:0;pointer-events:none}
    #riv-veil img{position:absolute;width:100%;height:100%;object-fit:cover;opacity:0;inset:0}
    #riv-veil img.lit,#riv-veil img.poster{opacity:1}
    #riv-veil .shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,14,15,.52),rgba(7,17,17,.39) 30%,rgba(4,13,14,.03) 72%),linear-gradient(0deg,#061010 1%,transparent 37%,transparent 71%,#08101188)}
    #riv-veil .brand{position:absolute;left:var(--edge);top:6.8%;display:flex;gap:18px;align-items:center}
    #riv-veil .crest{width:clamp(35px,3.35vw,68px);height:auto;color:var(--gold)}
    #riv-veil .hero{position:absolute;top:30%;left:var(--edge);text-shadow:0 1px 5px #041010,0 0 12px #041010}
    #riv-veil h1{font:normal clamp(36px,6.05vw,180px)/1.16 Georgia,serif;letter-spacing:.105em;margin:.15em 0;text-shadow:0 2px 5px #041010,0 0 28px #041010}
    #riv-veil .tag{font:italic clamp(15px,1.54vw,36px)/1.6 Georgia,serif;color:#f3ecda}
    #riv-veil pre{margin:5.7vh 0 0;padding:0 0 0 1.5vw;border-left:1px solid #cdb47b85;font:clamp(11px,.9vw,20px)/1.65 Consolas,monospace;color:#c2d5c9;max-width:48vw;overflow:hidden;mask-image:linear-gradient(to right,black 80%,transparent)}
    #riv-veil pre b{color:var(--gold);font-weight:400}
    #riv-veil .foot{position:absolute;bottom:7.2%;left:var(--edge);right:var(--edge)}
    #riv-veil .line{display:flex;align-items:baseline;justify-content:space-between;gap:1vw}
    #riv-veil .stage{font:clamp(17px,1.46vw,34px) Georgia,serif;margin-top:.34em}
    #riv-veil .percent{font:clamp(23px,2.4vw,54px) Georgia,serif;font-variant-numeric:tabular-nums}
    #riv-veil .track{height:2px;background:#ffeabe35;margin-top:1.85vh}
    #riv-veil .progress{height:100%;width:1%;background:var(--gold);transition:width .65s;box-shadow:0 0 12px #ffc76980}
    #riv-veil .study span{grid-area:1/1;opacity:0}#riv-veil .study{display:grid;text-align:right;position:absolute;right:var(--edge);top:8%;text-shadow:0 1px 6px black}
    @media(max-height:540px){#riv-veil pre{display:none}}
    @media(prefers-reduced-motion:reduce){#riv-veil img,#riv-veil .progress{transition:none}}
    </style>
    <section id="riv-veil">
      <div class="shade"></div>
      <div class="brand caps">
        <svg class="crest" viewBox="0 0 56 66" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">
          <path d="M4 51Q4 19 28 2Q52 19 52 51L28 63Z M10 51Q10 23 28 9Q46 23 46 51M4 51L19 36L32 50L40 42L52 51M19 56L35 32L49 48M28 14L30 23L37 25L30 27L28 37L26 27L19 25L26 23Z"/>
        </svg>
        Astra6.3 &nbsp; × &nbsp; Atlantis
      </div>
      <div class="study caps"></div>
      <div class="hero">
        <div class="caps r-gold">An imagined valley &nbsp; / &nbsp; Real-time WebGPU</div>
        <h1>RIVENDELL</h1>
        <div class="tag">One Spell, a World Summoned in Atlantis</div>
        <pre></pre>
        <div id="riv-start"></div>
      </div>
      <div class="foot">
        <div class="line"><div><div class="caps r-gold">Overall build progress</div><div class="stage">Starting Atlantis</div></div>
        <span class="percent">1%</span></div>
        <div class="track" role="progressbar" aria-label="Scene build" aria-valuemin="0" aria-valuemax="100"><div class="progress"></div></div>
      </div>
    </section>`,document.body.append(v);const s=n=>v.querySelector(n),E=s("#riv-veil"),j=[["43hmain","West Hall"],["01htwin","The twin bridges"],["02hwindow","From the hall window"],["04harcade","The golden arcade"],["06hgrass","Summer grass"],["03hjournal","The journal"],["18hverge","The verge"],["23harete","The falls"]];function q(n,f,m){const o=matchMedia("(prefers-reduced-motion: reduce)"),h=n.querySelector(".study"),d=n.querySelector(".shade"),y=[];let L=null,u=!1,k=!1;const A=f.map(([l,a],r)=>{const t=new Image,e=document.createElement("span");t.alt="",t.decoding="async",r||(t.fetchPriority="high"),e.textContent=String(r+1).padStart(2,"0")+" / "+String(f.length).padStart(2,"0")+"    ·    "+a,h.append(e),n.insertBefore(t,d);const p={image:t,label:e,ready:!1};return t.src="./assets/z"+l+".webp?v="+m[l],t.decode().then(()=>{p.ready=!0,S()}).catch(()=>{t.remove(),e.remove()}),p});function S(){u||k||(k=!0,requestAnimationFrame(z))}function C(){for(const l of y)l.cancel();y.length=0}function z(l){if(k=!1,u)return;const a=A.filter(i=>i.ready);if(!a.length)return;L===null&&(L=l),C();const r=a.length,t=r*5e3,e=o.matches?0:900/t;function p(i,b){const w=i.animate(b.map(([g,c])=>({offset:g,opacity:c})),{duration:t,iterations:1/0});w.startTime=L,y.push(w)}for(const[i,{image:b,label:w}]of a.entries()){const g=i/r,c=(i+1)/r;b.classList.toggle("lit",i===0),i>0&&p(b,[[0,0],[g-e,0],[g,1],[i===r-1?c-e:c,1],[c,0],[1,0]]);const M=i===0?0:g-e/2,T=c-e/2,G=[[0,0],[M,0],[M,1],[T,1],[T,0],[1,0]];i===0&&e&&G.splice(-1,1,[1-e/2,0],[1-e/2,1],[1,1]),p(w,G)}}return o.addEventListener("change",S),function(){if(u)return;u=!0,o.removeEventListener("change",S),C();const a=A.find(r=>r.ready);a&&(a.image.classList.add("lit","poster"),a.label.style.opacity="1")}}const I=q(E,j,{"01htwin":"9721fb2e8f9c","02hwindow":"2ae1149a02c8","03hjournal":"1a6b037e9908","04harcade":"dd3a4df8ddad","06hgrass":"3f758d3c5412","18hverge":"46399ac77ecf","23harete":"6b4e706964db","43hmain":"805e2a2db4ff"});window.rivLoad={root:v,cover:E,el:s,stop:I,stage({percent:n,name:f,code:m}){if(s(".stage").textContent=f,s(".percent").textContent=n+"%",s(".track").setAttribute("aria-valuenow",n),s(".progress").style.width=n+"%",!m)return;const x=s("pre");x.replaceChildren();for(let o of m){const h=document.createElement("b"),d=o.indexOf("(");h.textContent=d>0?o.slice(0,d):o,x.append(h,(d>0?o.slice(d):"")+`
`)}}}},{once:!0});})();
