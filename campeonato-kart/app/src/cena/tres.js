// Palco 3D comum do pódio, da sala de troféus, da garagem e da troca de elo.
// - pista/three.js (e pista/kart3d.js com pista/elokit.js, em tudo menos na sala de troféus) entram por <script> na primeira vez que uma cena abre;
// - um contexto WebGL por vez: quem abre toma o lugar de quem estava (o anterior é avisado e solta tudo);
// - o laço para com a página escondida ou com o canvas fora da tela; proporção de pixels até 2, e cai sozinha se o aparelho não der conta;
// - contexto perdido: avisa a tela, que troca para a versão 2D.
const carga={};
const script=src=>carga[src]??=new Promise((ok,er)=>{const s=document.createElement('script');s.src=src;s.onload=()=>ok();s.onerror=()=>{s.remove();delete carga[src];er(new Error('não carregou '+src))};document.head.append(s)});
export const carrega3=async kart=>{if(!window.THREE)await script('pista/three.js');if(kart&&!window.KART3D2)await script('pista/kart3d.js');if(kart&&!window.ELOKIT?.GLSL)await script('pista/elokit.js');if(!window.THREE||(kart&&!(window.KART3D2&&window.ELOKIT?.GLSL)))throw new Error('3D indisponível');try{await Promise.all(['italic 900 80px b-ec','800 80px b-ec'].map(f=>document.fonts.load(f)))}catch(_){}return window.THREE};

let dono=null; // palco com o contexto no momento
export const livre=()=>!dono;

// cria o palco num <canvas>. o = {perdeu(motivo)}: chamado quando o contexto some (perda ou outra cena tomou); a tela deve cair para o 2D.
export function palco(T3,canvas,o={}){
  if(dono)dono.cede();
  // o contexto é pedido aqui (WebGL2), antes do three: sem ele a tela cai para o 2D em silêncio, sem erro no console
  const at={alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance',premultipliedAlpha:true,preserveDrawingBuffer:false};let gl=null,R;
  try{gl=canvas.getContext('webgl2',at)}catch(_){}if(!gl||(gl.isContextLost&&gl.isContextLost()))throw new Error('sem WebGL');
  try{R=new T3.WebGLRenderer({canvas,context:gl,...at})}catch(er){throw new Error('sem WebGL')}
  R.setClearColor(0x050608,1);R.info.autoReset=false;
  const P={T3,R,canvas,vivo:true,w:0,h:0,dpr:1,medida:{tris:0,calls:0,ms:0,fps:0}};let raf=0,fn=null,ult=0,visto=true,cenas=[],escala=1,lento=0,nq=0,soma=0,pior=0,parado=false;
  const teto=()=>Math.min(window.devicePixelRatio||1,2)*escala;
  P.mede=()=>{const el=canvas.parentElement||canvas,w=Math.max(2,el.clientWidth),h=Math.max(2,el.clientHeight),d=teto();if(w===P.w&&h===P.h&&d===P.dpr)return false;P.w=w;P.h=h;P.dpr=d;R.setPixelRatio(d);R.setSize(w,h,false);return true};
  const quadro=t=>{raf=0;if(!P.vivo||!fn)return;raf=requestAnimationFrame(quadro);const dt=Math.min(.1,ult?(t-ult)/1000:.016),bruto=ult?t-ult:16;ult=t;if(P.mede())P.aoMedir?.();
    R.info.reset();const t0=performance.now();fn(dt,t/1000);const ms=performance.now()-t0;if(R.info.render.calls){P.medida.tris=R.info.render.triangles;P.medida.calls=R.info.render.calls}
    // governador: 40 quadros seguidos acima de 24 ms em média → baixa a resolução um degrau (até 0,6 do teto)
    nq++;soma+=bruto;pior=Math.max(pior,bruto);if(nq>=40){const m=soma/nq;P.medida.ms=m;P.medida.fps=1000/m;P.medida.pior=pior;P.medida.js=ms;if(m>24&&escala>.6){if(++lento>=2){escala=Math.max(.6,escala-.2);lento=0}}else lento=0;nq=0;soma=0;pior=0}};
  const liga=()=>{if(!raf&&P.vivo&&fn&&visto&&!parado&&!document.hidden){ult=0;raf=requestAnimationFrame(quadro)}},desliga=()=>{if(raf){cancelAnimationFrame(raf);raf=0}};
  P.laco=f=>{fn=f;liga()};P.pausa=v=>{parado=!!v;v?desliga():liga()};P.um=()=>{if(P.vivo&&fn){P.mede()&&P.aoMedir?.();R.info.reset();fn(0,performance.now()/1000);if(R.info.render.calls){P.medida.tris=R.info.render.triangles;P.medida.calls=R.info.render.calls}}};
  const vis=()=>document.hidden?desliga():liga();document.addEventListener('visibilitychange',vis);
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(l=>{visto=l[l.length-1].isIntersecting;visto?liga():desliga()}):null;io?.observe(canvas);
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(P.vivo&&P.mede()){P.aoMedir?.();if(!raf)P.um()}}):null;ro?.observe(canvas.parentElement||canvas);
  const perdeu=ev=>{ev.preventDefault();P.mata();o.perdeu?.('perdido')};canvas.addEventListener('webglcontextlost',perdeu);
  P.cena=s=>{cenas.push(s);return s};
  // memória de vídeo estimada (MB): texturas (com mipmaps) + buffers das geometrias + a tela (cor com 4 amostras + profundidade)
  P.memoria=()=>{const tx=new Set(),ge=new Set();let mt=0,mg=0;const tex=t=>{if(!t||!t.isTexture||tx.has(t))return;tx.add(t);const i=t.image;if(!i)return;const w=i.width||i.videoWidth||0,h=i.height||0,b=t.type===T3.FloatType?16:4;mt+=w*h*b*(t.generateMipmaps&&t.minFilter!==T3.LinearFilter&&t.minFilter!==T3.NearestFilter?1.333:1)};
    for(const s of cenas)s.traverse(ob=>{const g=ob.geometry;if(g&&!ge.has(g)){ge.add(g);for(const k in g.attributes){const a=g.attributes[k];mg+=(a.data?a.data.array:a.array).byteLength}if(g.index)mg+=g.index.array.byteLength}
      for(const m of[].concat(ob.material||[])){for(const k in m){const v=m[k];if(v&&v.isTexture)tex(v)}if(m.uniforms)for(const k in m.uniforms)tex(m.uniforms[k].value);for(const v of m.userData?.outras||[])tex(v)}});
    const px=Math.round(P.w*P.dpr)*Math.round(P.h*P.dpr),tela=px*4*(1+4)+px*4*4;return{texturas:+(mt/1048576).toFixed(2),geometrias:+(mg/1048576).toFixed(2),tela:+(tela/1048576).toFixed(2),total:+((mt+mg+tela)/1048576).toFixed(2),nTex:R.info.memory.textures,nGeo:R.info.memory.geometries,programas:R.info.programs?.length||0}};
  // solta tudo: geometrias, materiais, texturas e o próprio contexto
  P.mata=()=>{if(!P.vivo)return;P.vivo=false;desliga();document.removeEventListener('visibilitychange',vis);io?.disconnect();ro?.disconnect();canvas.removeEventListener('webglcontextlost',perdeu);if(dono===P)dono=null;
    const tx=new Set();for(const s of cenas)s.traverse(ob=>{ob.geometry?.dispose();for(const m of[].concat(ob.material||[])){for(const k in m){const v=m[k];if(v&&v.isTexture)tx.add(v)}if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k].value;if(v&&v.isTexture)tx.add(v)}for(const v of m.userData?.outras||[])if(v&&v.isTexture)tx.add(v);m.dispose()}});tx.forEach(t=>t.dispose());cenas=[];
    try{R.renderLists?.dispose();R.dispose();R.forceContextLoss()}catch(_){}try{canvas.width=canvas.height=1}catch(_){}fn=null};
  P.cede=()=>{if(!P.vivo)return;P.mata();o.perdeu?.('cedido')};
  dono=P;P.mede();return P}

// um <canvas> que já teve contexto WebGL (e o perdeu) não serve para outro: troca por uma cópia limpa no mesmo lugar
export const limpo=cv=>{if(!cv.dataset.gl){cv.dataset.gl=1;return cv}const n=cv.cloneNode(false);cv.replaceWith(n);return n};
// textura a partir de um desenho em canvas
export const telaTex=(T3,w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.colorSpace=o.dados?T3.NoColorSpace:T3.SRGBColorSpace;t.anisotropy=o.aniso||1;if(o.semMip){t.generateMipmaps=false;t.minFilter=T3.LinearFilter}return t};
export const sua=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export const lerp=(a,b,k)=>a+(b-a)*k;
// espera o próximo quadro (ou 30 ms com a página escondida): serve para repartir a subida de uma cena em passos curtos, sem segurar a tela
export const folga=()=>new Promise(ok=>{let f=false;const vai=()=>{if(!f){f=true;ok()}};try{requestAnimationFrame(vai)}catch(_){}setTimeout(vai,document.hidden?30:120)});
// manda as texturas para a placa uma por quadro e compila os programas antes do primeiro desenho (sem isso, o primeiro quadro de uma cena grande dá um tranco).
// NÃO usa o compileAsync do three: ele segue consultando, de 10 em 10 ms, materiais que a cena já soltou se a tela fecha no meio, e estoura
// "Cannot read properties of undefined (reading 'isReady')" fora de qualquer try. Aqui a espera é nossa: confere cada programa com cuidado, uma vez por quadro,
// e para na hora em que o palco morre (ou depois de 2,5 s). Sem a extensão de compilação paralela os programas já nascem "prontos" e a espera é de um quadro.
export async function aquece(P,cena,camera,texturas=[],vivo=()=>true){const R=P.R,segue=()=>P.vivo&&vivo();for(const t of texturas){if(!segue())return false;try{if(t&&t.image)R.initTexture(t)}catch(_){}await folga()}
  if(!segue())return false;let mats=null;try{mats=R.compile(cena,camera)}catch(_){}
  const pr=R.properties,t0=performance.now(),falta=()=>{if(!mats||!pr||typeof mats.forEach!=='function')return false;let f=false;try{mats.forEach(m=>{const g=pr.get(m)?.currentProgram;if(g&&typeof g.isReady==='function'&&!g.isReady())f=true})}catch(_){return false}return f};
  do{await folga()}while(segue()&&falta()&&performance.now()-t0<2500);
  return segue()}
// há WebGL2 neste aparelho? Pergunta barata, feita antes de carregar o three (sem WebGL nem vale a pena baixá-lo). Só o "sim" fica guardado.
let gl2=false;
export const temGL=()=>{if(gl2)return true;try{const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('webgl2');gl2=!!g&&!(g.isContextLost&&g.isContextLost());try{g?.getExtension('WEBGL_lose_context')?.loseContext()}catch(_){}}catch(_){gl2=false}return gl2};
