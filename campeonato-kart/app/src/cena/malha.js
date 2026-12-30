// Malhas das cenas. ESTE é o único módulo que lê window.KART3D2 (pista/kart3d.js: kart, piloto e capacete da pista; MakeHuman CC0, macacão e kart CC BY):
// se a equipe da pista trocar os modelos, é aqui (e em codec.js, o decodificador) que se mexe.
// - piloto(): o piloto de pé (macacão, luvas, botas, gola e capacete) com esqueleto próprio de 16 ossos (pódio e garagem);
// - kart(): o kart sem o piloto, parado, com as rodas da frente esterçadas (garagem);
// - adesivos(): a casca dos adesivos do kart (placas de número e faixas), com uv para a folha do elokit.js (1024 x 512);
// - prepara(): decodifica a malha completa fora da linha principal quando o aparelho deixa (a tela não engasga enquanto o 3D chega).
// Na pista as pernas são presas ao chassi; aqui o peso do chassi é repartido entre bacia, coxa e perna para o piloto poder ficar de pé.
import{le,b64,FONTE}from'./codec.js';

// ossos do piloto de pé (pai) e de onde vêm na malha da pista
export const OSSOS=['bacia','coluna','peito','cabeca','bracoE','antE','maoE','bracoD','antD','maoD','coxaE','pernaE','peE','coxaD','pernaD','peD'];
export const PAI=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14];
export const NB=OSSOS.length;
const DE={7:1,8:2,9:3,10:4,11:5,12:6,13:7,14:8,15:9,16:12,17:15}; // osso da pista → osso daqui (o 0, chassi, é repartido)
export const DE_MAT=[9,10,11,12,17,18,19,20,21]; // o caminho de volta (é o número que o sombreador do kit espera); 7 e 8 daqui = metal e pedras da coroa do dono
const MAT={9:0,10:1,11:2,12:3,17:4,18:5,19:6}; // material da pista → 0 macacão, 1 luva, 2 bota, 3 gola, 4 casco, 5 viseira, 6 forro e borrachas
// materiais do kart na malha da pista: 0 carenagem (cor do piloto), 1 detalhe (segunda cor), 2 plástico granulado, 3 banco e volante, 4 e 5 metal, 6 pneu, 7 alumínio do motor, 8 metal escuro, 13 eixo e disco, 14 preto
const KART=[0,1,2,3,4,5,6,7,8,13,14];
// juntas da perna na pose sentada (m, espaço do kart: x para a esquerda do piloto, y para cima, z para a frente), medidas na malha
const QUADRIL=[.095,.21,-.19],JOELHO=[.165,.375,.19];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nor=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},sua=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// normal octaédrica (÷511) → vetor
const octa=(x,y)=>{let z=1-Math.abs(x)-Math.abs(y);const q=Math.max(-z,0);x+=x>=0?-q:q;y+=y>=0?-q:q;return nor([x,y,z])};

const fonte=()=>{const D=window.KART3D2;if(!D||!D.l0||!D.l0.z)throw new Error('sem malha do piloto');return D};
let crua=null,pede=null;
// aba solta no alto da nuca, marcada como friso preto: vira casco, pintada pelo elo (o mesmo acerto que a pista faz)
const aba=d=>{for(let i=0,n=d.p.length/4;i<n;i++)if(d.s[i*4]===19&&d.p[i*4+1]>7600&&d.p[i*4+2]<-3600)d.s[i*4]=17;return d};
// malha completa (kart + piloto, 30 mil triângulos) decodificada; na linha principal leva de 50 a 100 ms
const bruta=()=>crua||(crua=aba(le(b64(fonte().l0.z),1,0)));
// a mesma decodificação num ajudante fora da linha principal; se o aparelho não deixar (ou demorar), faz aqui mesmo. Nunca rejeita: quem usa descobre a falta em piloto()/kart().
export const como={modo:'',ms:0}; // para medir: 'ajudante' (fora da linha principal) ou 'aqui', e quanto levou
export const prepara=()=>pede??=new Promise(ok0=>{if(crua)return ok0();let fim=false,w=null,url='',t=0;const t0=performance.now(),ok=()=>{como.ms=Math.round(performance.now()-t0);ok0()};
  const fecha=()=>{clearTimeout(t);try{w?.terminate()}catch(_){}try{url&&URL.revokeObjectURL(url)}catch(_){}},aqui=()=>{if(fim)return;fim=true;fecha();try{bruta();como.modo='aqui'}catch(_){pede=null}ok()};
  try{const u=b64(fonte().l0.z);url=URL.createObjectURL(new Blob([`const le=${FONTE};onmessage=e=>{const d=le(e.data,1,0);postMessage(d,[d.p.buffer,d.s.buffer,d.n.buffer,d.u.buffer,d.j.buffer,d.w.buffer,d.i.buffer])}`],{type:'text/javascript'}));w=new Worker(url);
    w.onmessage=e=>{if(fim)return;const d=e.data;if(!d||!d.p||!d.i)return aqui();fim=true;fecha();crua=crua||aba(d);como.modo='ajudante';ok()};w.onerror=ev=>{ev.preventDefault?.();aqui()};t=setTimeout(aqui,5000);w.postMessage(u)}
  catch(_){aqui()}});

let pronto=null;
// → {pos Float32×3, nor Float32×3, uv Float32×2, mat Float32×2 (material, oclusão), j Uint8×4, w Uint8×4 (soma 255), ind Uint16, piv[NB] (pivôs em repouso), cap (pivô do capacete), hs, mask, alt, tris}
export function piloto(){if(pronto)return pronto;const D=fonte();
  // corpo e capacete da malha completa (é onde a câmera chega perto)
  const fontes=[[bruta(),()=>true]];
  const PV=D.piv,pe=[PV.peE,PV.peD],piv=[[0,QUADRIL[1],QUADRIL[2]],PV.coluna,PV.peito,PV.cabeca,PV.bracoE,PV.antE,PV.maoE,PV.bracoD,PV.antD,PV.maoD,QUADRIL,JOELHO,PV.peE,[-QUADRIL[0],QUADRIL[1],QUADRIL[2]],[-JOELHO[0],JOELHO[1],JOELHO[2]],PV.peD].map(p=>[p[0],p[1],p[2]]);
  const P=[],N=[],U=[],M=[],J=[],W=[],I=[];let nv=0;
  for(const[d,quer]of fontes){const n=d.p.length/4,novo=new Int32Array(n).fill(-1);
    for(let t=0;t<d.i.length;t+=3){const s=d.s[d.i[t]*4];if(MAT[s]==null||!quer(s))continue;
      for(let k=0;k<3;k++){const v=d.i[t+k];if(novo[v]<0){novo[v]=nv++;const p=[d.p[v*4]/8000,d.p[v*4+1]/8000,d.p[v*4+2]/8000];P.push(p[0],p[1],p[2]);
          const nn=octa(d.n[v*2]/511,d.n[v*2+1]/511);N.push(nn[0],nn[1],nn[2]);
          U.push(d.u[v*2]/2048,d.u[v*2+1]/2048);M.push(MAT[d.s[v*4]],d.s[v*4+1]/255);
          // pesos: os da pista, com o do chassi repartido entre bacia, coxa e perna do lado do vértice
          const w=new Float32Array(NB);for(let c=0;c<4;c++){const pw=d.w[v*4+c];if(!pw)continue;const b=d.j[v*4+c];if(b!==0){if(DE[b]!=null)w[d.s[v*4]===9&&b>15?DE[b]-1:DE[b]]+=pw;continue} // a barra da calça acompanha a canela, não o pé
            const L=p[0]>=0?0:1,H=piv[10+L*3],Kn=piv[11+L*3],A=pe[L],eixo=nor(sub(Kn,H)),canela=nor(sub(A,Kn)),bis=nor([eixo[0]+canela[0],eixo[1]+canela[1],eixo[2]+canela[2]]);
            const sk=sua(-.075,.075,dot(sub(p,Kn),bis)),sh=sua(-.07,.15,dot(sub(p,H),eixo));w[11+L*3]+=pw*sk;w[10+L*3]+=pw*(1-sk)*sh;w[0]+=pw*(1-sk)*(1-sh)}
          // os 4 maiores, somando 255
          const o=[...w.keys()].sort((a,b)=>w[b]-w[a]).slice(0,4);let tot=0;o.forEach(b=>tot+=w[b]);let soma=0;o.forEach(b=>{const q=Math.round(w[b]/(tot||1)*255);soma+=q;J.push(q?b:o[0]);W.push(q)});W[W.length-4]+=255-soma}
        I.push(novo[v])}}}
  pronto={pos:new Float32Array(P),nor:new Float32Array(N),uv:new Float32Array(U),mat:new Float32Array(M),j:new Uint8Array(J),w:new Uint8Array(W),ind:nv>65535?new Uint32Array(I):new Uint16Array(I),piv,cap:[...PV.capacete],hs:D.hs,mask:D.mask,alt:D.alt,tris:I.length/3,nv};
  return pronto}

// ───── kart sem o piloto. giro = esterço das rodas da frente (rad; positivo vira para a esquerda do piloto); o volante acompanha.
// → {pos, nor, uv, mat Float32×2 (material da pista, oclusão), ind, tris}; metros, espaço do kart (x esquerda, y cima, z frente), chão em y = 0
let kartP=null;
export function kart(giro=0){if(kartP&&kartP.giro===giro)return kartP;const D=fonte(),d=bruta(),PV=D.piv,quer=new Set(KART),n=d.p.length/4,novo=new Int32Array(n).fill(-1);
  // ossos da pista que mexem aqui: 2 e 3 (manga e roda esquerda), 4 e 5 (direita), 6 (volante); cada um gira em torno de um eixo que passa pelo seu pino
  const gira=(eixo,ang,c)=>{const[x,y,z]=nor(eixo),co=Math.cos(ang),si=Math.sin(ang),t=1-co;return{m:[t*x*x+co,t*x*y-si*z,t*x*z+si*y,t*x*y+si*z,t*y*y+co,t*y*z-si*x,t*x*z-si*y,t*y*z+si*x,t*z*z+co],c}},
    B=[],Y=[0,1,0];B[2]=B[3]=gira(Y,giro,PV.mangaE);B[4]=B[5]=gira(Y,giro,PV.mangaD);B[6]=gira(D.nW||[0,.67,-.74],giro*2.2,PV.volante);
  const P=[],N=[],U=[],M=[],I=[];let nv=0;
  for(let t=0;t<d.i.length;t+=3){if(!quer.has(d.s[d.i[t]*4]))continue;
    for(let k=0;k<3;k++){const v=d.i[t+k];if(novo[v]<0){novo[v]=nv++;const p=[d.p[v*4]/8000,d.p[v*4+1]/8000,d.p[v*4+2]/8000],nn=octa(d.n[v*2]/511,d.n[v*2+1]/511);let q=[0,0,0],r=[0,0,0],livre=1;
        if(giro)for(let c=0;c<4;c++){const pw=d.w[v*4+c]/32,b=B[d.j[v*4+c]];if(!pw||!b)continue;livre-=pw;const m=b.m,a=sub(p,b.c);
          q[0]+=pw*(m[0]*a[0]+m[1]*a[1]+m[2]*a[2]+b.c[0]);q[1]+=pw*(m[3]*a[0]+m[4]*a[1]+m[5]*a[2]+b.c[1]);q[2]+=pw*(m[6]*a[0]+m[7]*a[1]+m[8]*a[2]+b.c[2]);
          r[0]+=pw*(m[0]*nn[0]+m[1]*nn[1]+m[2]*nn[2]);r[1]+=pw*(m[3]*nn[0]+m[4]*nn[1]+m[5]*nn[2]);r[2]+=pw*(m[6]*nn[0]+m[7]*nn[1]+m[8]*nn[2])}
        if(livre>.999){q=p;r=nn}else if(livre>.001){for(let c=0;c<3;c++){q[c]+=livre*p[c];r[c]+=livre*nn[c]}r=nor(r)}
        P.push(q[0],q[1],q[2]);N.push(r[0],r[1],r[2]);U.push(d.u[v*2]/2048,d.u[v*2+1]/2048);M.push(d.s[v*4],d.s[v*4+1]/255)}
      I.push(novo[v])}}
  return kartP={giro,pos:new Float32Array(P),nor:new Float32Array(N),uv:new Float32Array(U),mat:new Float32Array(M),ind:nv>65535?new Uint32Array(I):new Uint16Array(I),tris:I.length/3,nv}}

// ───── adesivos do kart: casca fina sobre a carenagem, com uv de 0 a 1 na folha de adesivos do elokit.js
let adeP=null;
export function adesivos(){if(adeP)return adeP;const D=fonte();if(!D.d0||!D.d0.z)return null;const d=le(b64(D.d0.z),D.d0.rig?1:0,0),n=d.p.length/4,P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);
  for(let v=0;v<n;v++){P[v*3]=d.p[v*4]/8000;P[v*3+1]=d.p[v*4+1]/8000;P[v*3+2]=d.p[v*4+2]/8000;N.set(octa(d.n[v*2]/511,d.n[v*2+1]/511),v*3)}
  window.ELOKIT.uvAdesivos(n,i=>[P[i*3],P[i*3+2]],i=>[d.u[i*2]/2,d.u[i*2+1]/2],(i,u,v)=>{U[i*2]=u;U[i*2+1]=v});
  return adeP={pos:P,nor:N,uv:U,ind:d.i,tris:d.i.length/3}}

export const solta=()=>{pronto=kartP=adeP=null};
