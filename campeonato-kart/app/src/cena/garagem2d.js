// Garagem em 2D: a mesma vitrine (piloto ao lado do kart, com o kit do elo, o nome do elo na parede e o número do kart nas placas) montada com imagens leves.
// É o que aparece primeiro no perfil (antes de o 3D subir) e o que fica quando o aparelho não tem WebGL.
// Tudo sai da própria cena 3D (gera2d.py): o fundo do box vai embutido em garagem2d_img.js; o piloto com o kart é img/kit0..9.webp, um arquivo por elo,
// recortado no mesmo lugar do quadro. O kit branco de quem ainda não tem elo vai embutido e serve de reserva se o arquivo do elo faltar.
import{e}from'../base.js';
import{IMG}from'./garagem2d_img.js';
import{NOMES,tomDe,imgDe}from'./kit.js';
import{skinDe}from'./dono.js';

const pc=v=>(v*100).toFixed(3)+'%',cq=v=>(v*100).toFixed(3)+'cqh',ret=L=>`left:${pc(L.x)};top:${pc(L.y)};width:${pc(L.w)};height:${pc(L.h)}`;
export const semElo=()=>IMG.kit.sem;
export const KIT=IMG.kit; // {w, h: tamanho no quadro; asp: largura / altura; pil: [x0, y0, x1, y1] do piloto em frações da imagem}
// a imagem da skin do dono (img/kitdono<v>.webp, gera_dono.py) é o mesmo quadro com EXTRA px a mais no alto, para a coroa caber
export const EXTRA=24;
export const KITD=(()=>{const k=IMG.kit,e=EXTRA/IMG.h,h=k.h+e;return{x:k.x,y:k.y-e,w:k.w,h,px:[k.px[0],Math.round(k.px[0]*h*IMG.h/(k.w*IMG.w))],pil:[k.pil[0],.004,k.pil[2],(k.pil[3]*k.h+e)/h]}})();
export const kitDe=nome=>skinDe(nome)?KITD:KIT;
// imagem do kit com reserva: se o arquivo do elo faltar, fica o kit branco
// i = elo; nome = piloto (o dono do app sai com a skin dele)
export const kitImg=(i,cl='',alt='',nome='')=>`<img class="${cl}" src="${imgDe(nome,i)||semElo()}" width="${kitDe(nome).px[0]}" height="${kitDe(nome).px[1]}" alt="${e(alt)}" decoding="async" data-kit>`;
addEventListener('error',ev=>{const t=ev.target;if(t&&t.tagName==='IMG'&&t.hasAttribute('data-kit')){t.removeAttribute('data-kit');t.src=semElo()}},true);
// o fundo entra no documento uma vez só, numa folha de estilo própria (o HTML de cada vitrine fica pequeno)
let posto=false;
const garante=()=>{if(posto&&document.getElementById('ce-g2s'))return;posto=true;try{document.getElementById('ce-g2s')?.remove();const s=document.createElement('style');s.id='ce-g2s';s.textContent=`.v-b .ce-g2f{background-image:url("${IMG.fundo.box}")}.v-b .t-estudio .ce-g2f{background-image:url("${IMG.fundo.estudio}")}`;document.head.append(s)}catch(er){console.error(er)}};
// nome do elo na parede: cabe na vaga livre do quadro, com a mesma conta da cena 3D (garagem3d.js: vagaNum, cabeNum e escritoElo).
// I.num = {x0,x1,y0,y1: a vaga em frações do quadro; max, min: maior e menor altura do escrito (frações da altura); alg: altura da maiúscula em corpos; bl: linha de base; larg: largura de cada nome em corpos}
// → {em: corpo do nome (frações da altura do quadro), x: esquerda, yb: linha de base, alto: topo do escrito, p: altura do "ELO" pequeno}; null = sem elo ou não cabe
// cheio = quadro em pé, cortado rente ao conjunto: o nome acaba onde o kart acaba
export const nomeDe=(i,cheio)=>{let N=IMG.num;if(!N||i==null)return null;if(cheio)N={...N,x1:Math.min(N.x1,IMG.gente.x1)};const w=N.larg[i],K=N.alg*(1+.3*1.62),em=Math.min((N.x1-N.x0)*IMG.w/IMG.h/w,(N.y1-N.y0)/K,N.max/K),alt=em*K;if(alt<N.min)return null;const h=em*N.alg,yc=(N.y0+N.y1)/2;return{em,x:(N.x0+N.x1)/2-em*w/2*IMG.h/IMG.w,yb:yc+alt/2,alto:yc-alt/2,p:h*.3,h}};
// número do kart escrito por cima da placa (retângulo em perspectiva)
// na skin do dono a placa tem fundo e algarismo próprios (v = versão)
const PLD={a:['#0b0b0d','#f6c04a'],b:['#f3eee2','#3a0a70'],c:['#120c0b','#ff8a1c']};
const sobre=(Q,cl,n,v)=>Q?`<b class="T ce-g2q ${cl}" style="${v?`background:${PLD[v][0]};color:${PLD[v][1]};`:''}left:${pc(Q.x)};top:${pc(Q.y)};width:${cq(Q.w)};height:${cq(Q.h)};font-size:${cq(Q.h)};transform:matrix(${Q.m.join(',')},0,0)"><span>${e(n)}</span></b>`:'';
// cheio = tela cheia: leva também o emblema do elo, que aparece no foco "Capacete".
// Variáveis (números; frações do quadro): --gl largura do quadro em tela em pé para o conjunto ocupar a largura toda, --gk o mesmo pela altura da faixa livre, --gx/--gy centro do conjunto, --px/--py piloto, --kx/--ky kart
export const g2=(G,cheio)=>{garante();const I=IMG,emb=cheio&&G.elo!=null?`<img class="ce-g2e" src="img/h${G.elo}.webp" width="432" height="416" alt="" decoding="async">`:'',n=G.kart?G.kart.kart:null,vd=skinDe(G.nome),q=nomeDe(G.elo,cheio),F=I.foco,f3=v=>(+v).toFixed(4),lin=(t,x,yb,em,cl)=>`<b class="T ce-g2n ${cl}" style="left:${pc(x)};top:calc(${pc(yb)} - ${cq(em*I.num.bl)});font-size:${cq(em)};--tom:${tomDe(G.elo)}">${e(t)}</b>`;
  return`<div class="ce-g2${emb?'':' sm'}" aria-hidden="true" style="--gl:${f3(1/(I.gente.x1-I.gente.x0+.04))};--gk:${f3(2/(I.gente.y1-I.gente.y0+.06))};--gx:${f3((I.gente.x0+I.gente.x1)/2)};--gy:${f3((I.gente.y0+I.gente.y1)/2)};--px:${f3(F.piloto[0])};--py:${f3(F.piloto[1])};--kx:${f3(F.kart[0])};--ky:${f3(F.kart[1])}"><div class="ce-g2i"><i class="ce-g2f"></i>
  ${q?lin('ELO',q.x+(q.h*.21+q.p*.1)*I.h/I.w,q.alto+q.p,q.p/I.num.alg,'pe')+lin(NOMES[G.elo],q.x,q.yb,q.em,''):''}
  <i class="ce-g2k" style="${ret(kitDe(G.nome))}">${kitImg(G.elo,'','',G.nome)}</i>${n!=null?sobre(I.placa,'pl',n,vd)+sobre(I.lado,'pl ld',n,vd):''}</div>${emb}</div>`};

// ───── imagens para os cartões salvos (canvas)
const carga=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
// imagem do kit que pode ir para um canvas exportável: aberto como arquivo solto, foto de arquivo trava a exportação; aí (e se faltar) vale a reserva embutida
export async function kitCanvas(i,nome=''){const s=imgDe(nome,i);if(s){const m=await carga(s);if(m)try{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(m,0,0,1,1);x.getImageData(0,0,1,1);m.quadro=kitDe(nome);return m}catch(_){}}return carga(semElo())}
// a mesma montagem num canvas, para a imagem salva quando não há 3D (x = contexto de W x H; o quadro ocupa a faixa do meio)
export async function fotoG2(x,W,H,G,tema){const est=tema==='estudio';x.fillStyle=est?'#1b1a14':'#07080a';x.fillRect(0,0,W,H);const I=IMG;try{await document.fonts.load('italic 900 80px b-ec')}catch(_){}
  // o quadro (2:1) cresce até o conjunto ocupar a largura do cartão, mas o que tem de aparecer inteiro (do alto do escrito da parede e do capacete até o pé do kart)
  // fica entre o nome, em cima, e a ficha, embaixo
  const q=nomeDe(G.elo,true),alto=Math.min(I.gente.y0,q?q.alto:1),gl=I.gente.x1-I.gente.x0+.06,Y0=H*.262,Y1=H*.745,qh=Math.min(W/gl*I.h/I.w,(Y1-Y0)/(I.gente.y1-alto)),qw=qh*I.w/I.h,qx=W/2-(I.gente.x0+I.gente.x1)/2*qw,qy=Y0-alto*qh,R=L=>[qx+L.x*qw,qy+L.y*qh,L.w*qw,L.h*qh];
  const[f,k]=await Promise.all([carga(I.fundo[tema]||I.fundo.box),kitCanvas(G.elo,G.nome)]),vd=skinDe(G.nome);
  if(f){x.drawImage(f,qx,qy,qw,qh);const g=x.createLinearGradient(0,qy,0,qy+qh);const c=est?'27,26,20':'7,8,10';g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.1,`rgba(${c},0)`);g.addColorStop(.9,`rgba(${c},0)`);g.addColorStop(1,`rgba(${c},1)`);x.fillStyle=g;x.fillRect(0,qy-1,W,qh+2)}
  const I9=n=>`italic 900 ${n}px "b-ec","Arial Narrow",sans-serif`;x.textBaseline='alphabetic';
  if(q){x.textAlign='left';x.fillStyle=est?'rgba(0,0,0,.75)':'#fff';x.font=I9(q.p/I.num.alg*qh);x.fillText('ELO',qx+q.x*qw+(q.h*.21+q.p*.1)*qh,qy+(q.alto+q.p)*qh);x.fillStyle=est?'rgba(0,0,0,.9)':tomDe(G.elo);x.font=I9(q.em*qh);x.fillText(NOMES[G.elo].toUpperCase(),qx+q.x*qw,qy+q.yb*qh)}
  if(k)x.drawImage(k,...R(k.quadro||I.kit));
  if(G.kart){const n=String(G.kart.kart);for(const Q of[I.placa,I.lado]){if(!Q)continue;const w=Q.w*qh,hh=Q.h*qh;x.save();x.translate(qx+Q.x*qw,qy+Q.y*qh);x.transform(Q.m[0],Q.m[1],Q.m[2],Q.m[3],0,0);x.fillStyle=vd?PLD[vd][0]:'#ffd500';x.beginPath();x.roundRect(0,0,w,hh,hh*.1);x.fill();
      let fs=hh*.98;x.font=I9(fs);const m=x.measureText(n).width,lim=w*.82;if(m>lim){fs*=lim/m;x.font=I9(fs)}x.fillStyle=vd?PLD[vd][1]:'#0b0b0d';x.textAlign='center';x.fillText(n,w/2,hh/2+fs*.35);x.restore()}}}
