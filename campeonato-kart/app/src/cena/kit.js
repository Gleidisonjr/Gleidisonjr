// Kit de cada elo (kart, macacão, capacete, luva). ESTE é o único módulo que lê window.ELOKIT (pista/elokit.js, da equipe da pista: cores, sombreador e folha de
// adesivos usados também na pista 3D, para os dois pintarem IGUAL). Sem o arquivo não há 3D: as telas ficam nas imagens img/kit0..9.webp, que saem desta mesma pintura.
import{S}from'../base.js';
import{skinDe,imgSkin}from'./dono.js';
export const NOMES=['Ferro','Bronze','Prata','Ouro','Platina','Esmeralda','Diamante','Mestre','Grão-Mestre','Desafiante'];
const TOM=['#a3a9b2','#dd9a62','#e3e7ec','#ffd24a','#5fd0d3','#38d591','#5b93ff','#b678ff','#ff5a66','#ffd374']; // cor do elo legível em fundo escuro (escada, nome na parede, clarão)
export const tomDe=i=>i==null?'#c9cdd2':TOM[i];
export const imgKit=i=>`img/kit${i}.webp`;
// imagem do kit que o piloto veste: a do elo ou, no dono do app, a da skin dele
export const imgDe=(nome,elo)=>{const v=skinDe(nome);return v?imgSkin(v):elo==null?null:imgKit(elo)};
// linha da tabela de cores que o piloto veste (é o `elo` do sombreador): 0 a 9, 10 a 12 na skin do dono, null = sem elo (kit branco)
export const linhaDe=d=>d.dono&&window.ELOKIT?.dono?window.ELOKIT.dono(d.dono).i:d.elo;
export const temKit=()=>{const E=window.ELOKIT;return!!(E&&E.GLSL&&E.tabela&&E.folha&&E.uvAdesivos)};
// uma linha do que aquele elo tem de diferente (o núcleo entrega a do ELOKIT quando ele está na página e a cópia dele quando não está)
export const fraseDe=i=>{try{return S.N?.kitDoElo?.(i)?.frase||''}catch(_){return''}};

// ───── cores: tabela de 9 colunas x 14 linhas (os 10 elos, as 3 versões da skin do dono e, na última, o kit branco e liso de quem ainda não tem elo)
export const SEM=13;
export function tabela(T3){const K=window.ELOKIT.tabela,d=new Float32Array(K.w*(SEM+1)*4);d.set(K.dados.subarray(0,K.w*Math.min(SEM,K.h)*4));
  d.set(K.dados.subarray(0,K.w*4),K.w*SEM*4);const p=(k,r,g,b,a)=>d.set([r,g,b,a],(K.w*SEM+k)*4);p(0,.72,.74,.77,0);p(1,.1,.105,.115,0);p(2,.6,.62,.65,.3);p(3,.09,.095,.1,0);
  const t=new T3.DataTexture(d,K.w,SEM+1,T3.RGBAFormat,T3.FloatType);t.minFilter=t.magFilter=T3.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
// de pé, o alto das coxas (que na malha sentada tem a mesma altura do cinto) não pode ganhar cinto: ekTronco vale 0 onde o vértice é da perna.
// Se o elokit.js já trouxer a variável, é só usar; se não, entra aqui por troca de texto nas máscaras do cinto
const comTronco=g=>/float ekTronco/.test(g)?g:'float ekTronco=1.;\n'+g.split('\n').map(l=>/^ if\((cor&&e>=3|e==9&&cor)/.test(l)?l.replace(/ekF\(T,[^()]*\)|ek[IF]\(d,[^()]*\)/g,'($&*ekTronco)'):l).join('\n');
// o sombreador do kit, com a folha de adesivos ligada: antes de chamar ekPinta(material, posição de repouso, elo, costura), diga em ekLinha a linha da folha do piloto
// em ekTronco quanto o ponto é do tronco (1) ou da perna (0) e em ekSem se é o kit branco (lisura de Ferro, cores da última linha)
export const GLSL_KIT=()=>`uniform highp sampler2D uFolha;uniform float uNF;float ekLinha=0.;bool ekSem=false;
vec4 ekAdesivo(vec2 u,vec2 dx,vec2 dy){u.y=(u.y+ekLinha)/uNF;dx.y/=uNF;dy.y/=uNF;vec4 t=textureGrad(uFolha,u,dx,dy);vec3 c=t.rgb/max(t.a,.004);return vec4(c*c*(c*.305306011+.682171111)+c*.012522878,t.a);}
#define EK_AD ekAdesivo
`+comTronco(window.ELOKIT.GLSL).replace('texelFetch(uKit,ivec2(c,e),0)',`texelFetch(uKit,ivec2(c,ekSem&&e==0?${SEM}:e),0)`);

// ───── folha de adesivos: um quadro de 1024 x 512 por piloto, um embaixo do outro numa textura só (placas com o número do KART, nome, patrocínio, emblema)
// patrocinadores do grupo por cota: 1º na lateral e no peito, 2º no bico e nas mangas; nenhum = só o nome do campeonato
const ORDEM=['ouro','prata','bronze'];
const patros=()=>{try{const N=S.N,L=[...(N.anunciosExemplo?.()||[])];if(!L.length)L.push(...(N.anuncios?.()||[]));return L.filter(a=>a&&a.texto).sort((a,b)=>(ORDEM.indexOf(a.cota)+9)%9-(ORDEM.indexOf(b.cota)+9)%9).slice(0,2)}catch(_){return[]}};
const imgs={};const imagem=src=>{if(!src)return null;const q=imgs[src]??=(()=>{const i=new Image(),o={i,ok:false};o.p=new Promise(f=>{i.onload=()=>{o.ok=true;f()};i.onerror=()=>f()});i.src=src;return o})();return q};
export function folhas(T3,n){const K=window.ELOKIT,W=K.FW,H=K.FH,c=document.createElement('canvas');c.width=W;c.height=H*n;const x=c.getContext('2d'),t=new T3.CanvasTexture(c);t.colorSpace=T3.NoColorSpace;t.premultiplyAlpha=true;t.flipY=false;t.anisotropy=4;
  // as letras saem na fonte do app (a folha pede a da pista, que aqui não está carregada)
  const f0=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');Object.defineProperty(x,'font',{configurable:true,get(){return f0.get.call(x)},set(v){f0.set.call(x,String(v).replace(/"Saira Condensed"/g,'"b-ec"'))}});
  // d = {nome, kart (número do kart ou null), elo (0 a 9 ou null), dono (versão da skin do dono ou nada), liso (true = sem patrocinador: as imagens gerais dos kits)}
  const pinta=(k,d)=>{const P=d.liso?[]:patros(),I=P.map(p=>imagem(p.img)),desenha=()=>{x.save();x.setTransform(1,0,0,1,0,H*k);x.clearRect(0,0,W,H);x.beginPath();x.rect(0,0,W,H);x.clip();
      K.folha(x,{nome:d.nome||'',nv:d.kart,elo:d.elo??2,dono:d.dono},{p1:P[0]||null,p2:P[1]||null,i1:I[0]?.ok?I[0].i:null,i2:I[1]?.ok?I[1].i:null,campeonato:'Várzea Grande'});
      if(d.kart==null)for(const[X,Y,w,h]of[K.LAD.fr,K.LAD.tr,[K.LAD.le[0]+K.LAD.le[2]-184,K.LAD.le[1]+6,178,164],[K.LAD.ld[0]+6,K.LAD.ld[1]+6,178,164]]){const q=Math.round(h*(d.dono?.11:.13));x.fillStyle=d.dono?{a:'#f3b73a',b:'#3a0a70',c:'#ff8a1c'}[d.dono]:'#0d0d0e';for(let i=0;i<15;i+=2)x.fillRect(X+w/2+(i%5-2.5)*q,Y+h*(d.dono?.61:.5)+((i/5|0)-1.5)*q,q,q)} // sem número: bandeira quadriculada
      if(d.elo==null&&d.nome&&!d.dono){const L=K.LAD.no;x.clearRect(...L);K.cabe(x,d.nome.toUpperCase(),L[0]+L[2]/2,L[1]+L[3]/2,L[2]-28,L[3]*.66,{cor:'#141414'})}
      x.restore();t.needsUpdate=true};
    desenha();const falta=I.filter(q=>q&&!q.ok);return falta.length?Promise.all(falta.map(q=>q.p)).then(()=>{if(!t.userData.morta)desenha()}):null};
  t.addEventListener('dispose',()=>{t.userData.morta=1});return{t,n,pinta}}
