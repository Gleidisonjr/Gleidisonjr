// Carta exclusiva do dono do app: moldura, fundo e selo de coroa próprios, uma arte por versão da skin (a coroa negra, b manto real, c ouro em brasa).
// Vale nos três estilos de carta (o estilo é dos outros pilotos). As notas, a geral e o emblema do elo são os de verdade, iguais aos que sairiam na carta comum.
// Desenhada em 1000 × 1400, como as outras; `d.retrato` = img/kitdono<v>g.webp (gera_dono.py). Quem é o dono e qual a versão: src/cena/dono.js.
import{skinDe,SKINS}from'./../cena/dono.js'; // './../' de propósito: o empacotador só deixa '../' para as pontes da casca
export{skinDe};
const W=1000,H=1400;
export const TEMAD={
  a:{ouro:['#fff6d2','#ffcf57','#b87a17','#ffe08a','#8a5a10'],letra:['#fff8dc','#ffd05a','#c8871c','#ffe9a6'],fundo:'#070605',barra:['#1b1713','#060505'],el:['#c8922a','#ffe7a6','#1a1206'],txt:'#f6e7bf',luz:'255,196,72'},
  b:{ouro:['#fff6d2','#ffd05c','#bd7f1c','#ffe493','#8c5a14'],letra:['#fff8dc','#ffd564','#cf9026','#ffeeb4'],fundo:'#1b0436',barra:['#4d1390','#22053f'],el:['#7a2bc8','#f3d9ff','#22053f'],txt:'#f5ecff',luz:'214,150,255'},
  c:{ouro:['#fff3b8','#ffb52c','#c5560c','#ffd668','#7c2a05'],letra:['#fff7cc','#ffc13c','#f4620e','#ffd873'],fundo:'#0b0504',barra:['#2a0f07','#0a0403'],el:['#d9620f','#ffd27a','#260b03'],txt:'#ffe9c8',luz:'255,110,20'}};
const nomeV=v=>(SKINS.find(s=>s[0]===v)||SKINS[0])[1];
const I=n=>`italic 900 ${n}px b-ec`,F=(n,w=600)=>`${w} ${n}px b-s`;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(x,X,Y,w,h,r)=>{x.beginPath();x.roundRect(X,Y,w,h,r)};
const grad=(x,x0,y0,x1,y1,L)=>{const g=x.createLinearGradient(x0,y0,x1,y1);L.forEach((c,i)=>g.addColorStop(i/(L.length-1),c));return g};
const cabe=(x,s,n,max)=>{x.font=I(n);const m=x.measureText(s).width;return m>max?n*max/m:n};
// coroa de cinco pontas centrada em (cx, cy), w = meia largura
const coroa=(x,cx,cy,w,cor,fio)=>{x.save();x.translate(cx,cy);x.scale(w,w);x.beginPath();x.moveTo(-.8,.36);x.lineTo(-1,-.42);x.lineTo(-.5,.06);x.lineTo(0,-.64);x.lineTo(.5,.06);x.lineTo(1,-.42);x.lineTo(.8,.36);x.closePath();for(const[a,b,r]of[[0,-.78,.13],[-1,-.54,.11],[1,-.54,.11]]){x.moveTo(a+r,b);x.arc(a,b,r,0,7)}x.rect(-.8,.45,1.6,.24);
  if(fio){x.lineWidth=.14;x.lineJoin='round';x.strokeStyle=fio;x.stroke()}x.fillStyle=cor;x.fill();x.restore()};
const losango=(x,cx,cy,a,b,cor)=>{x.fillStyle=cor;x.beginPath();x.moveTo(cx-a,cy);x.lineTo(cx,cy-b);x.lineTo(cx+a,cy);x.lineTo(cx,cy+b);x.fill()};
const brilho=(x,cx,cy,r,c,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
const rabinho=(x,X,Y,s)=>{x.beginPath();x.moveTo(X,Y-9*s);x.bezierCurveTo(X+9*s,Y+5*s,X+7*s,Y+19*s,X,Y+22*s);x.bezierCurveTo(X-7*s,Y+19*s,X-9*s,Y+5*s,X,Y-9*s);x.fill();for(const[a,b]of[[0,-20],[-7,-13],[7,-13]]){x.beginPath();x.arc(X+a*s,Y+b*s,2.9*s,0,7);x.fill()}};

// pedra rachada em brasa: placas sorteadas (Voronoi), a cor vem da distância até a fresta. Pintada uma vez e reaproveitada
let BR=null;
const brasa=()=>{if(BR)return BR;const w=500,h=460,c=66,q=(a,b,k)=>{const s=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return s-Math.floor(s)},n=document.createElement('canvas');n.width=w;n.height=h;const y=n.getContext('2d'),I=y.createImageData(w,h),D=I.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=(i+5*Math.sin(j*.11)+3*Math.sin(j*.29+i*.05))/c,Y=(j+5*Math.sin(i*.09+1)+3*Math.sin(i*.27))/c,a=Math.floor(X),b=Math.floor(Y);let f=9,g=9;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const dx=a+u+q(a+u,b+v,1)-X,dy=b+v+q(a+u,b+v,2)-Y,d=dx*dx+dy*dy;if(d<f){g=f;f=d}else if(d<g)g=d}
    const e=Math.sqrt(g)-Math.sqrt(f),k=Math.max(0,1-e/.055),ha=Math.exp(-e*7),t=q(i>>1,j>>1,3)*.35+.65,o=(j*w+i)*4;D[o]=Math.min(255,18*t+150*ha+255*k);D[o+1]=Math.min(255,11*t+30*ha+165*k*k);D[o+2]=Math.min(255,10*t+4*ha+60*k*k*k);D[o+3]=255}
  y.putImageData(I,0,0);return BR=n};

// ───── fundos
const FUNDO={
  a(x,T,m){let g=x.createRadialGradient(500,440,40,500,470,900);g.addColorStop(0,'#5a3f12');g.addColorStop(.32,'#23180a');g.addColorStop(.75,'#080605');g.addColorStop(1,'#040303');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.save();x.translate(500,440);const n=36;for(let i=0;i<n;i++){x.rotate(Math.PI*2/n);const g=x.createLinearGradient(0,-120,0,-820);g.addColorStop(0,'rgba(255,206,96,0)');g.addColorStop(.3,i%2?'rgba(255,206,96,.30)':'rgba(255,206,96,.13)');g.addColorStop(1,'rgba(255,206,96,.02)');x.fillStyle=g;const l=i%2?.030:.052;x.beginPath();x.moveTo(0,-100);x.lineTo(-900*l,-900);x.lineTo(900*l,-900);x.fill()}x.restore();
    x.strokeStyle='rgba(255,214,120,.5)';for(const[r,l]of[[352,3],[366,1.5]]){x.lineWidth=l;x.beginPath();x.arc(500,440,r,0,7);x.stroke()}
    const r=rng(5);for(let i=m?60:220;i--;){x.fillStyle=`rgba(255,226,150,${.15+r()*.6})`;const s=1+r()*2.4;x.fillRect(r()*W,r()*900,s,s)}},
  b(x,T,m){let g=x.createRadialGradient(500,420,40,500,470,900);g.addColorStop(0,'#8a35dc');g.addColorStop(.45,'#4a1090');g.addColorStop(1,'#16032c');x.fillStyle=g;x.fillRect(0,0,W,H);
    // adamascado
    const c=125;x.save();x.lineWidth=7;x.strokeStyle='rgba(222,170,255,.17)';for(let i=-1;i<W/c+1;i++){for(const s of[-1,1]){x.beginPath();for(let y=-20;y<=960;y+=10){const X=(i+.5)*c+s*c*.5*Math.abs(Math.sin(y/c*Math.PI/1.25));y<-10?x.moveTo(X,y):x.lineTo(X,y)}x.stroke()}}
    for(let j=0;j<7;j++)for(let i=-1;i<W/c+1;i++)coroa(x,(i+(.5))*c,(j+.5)*c*1.25+6,22,'rgba(226,178,255,.20)');x.restore();
    brilho(x,500,430,460,'255,214,150',.34);
    // pavilhão: o manto de arminho aberto dos dois lados, com galão de ouro
    for(const s of[1,-1]){x.save();x.translate(500,0);x.scale(s,1);const p=()=>{x.beginPath();x.moveTo(-20,0);x.bezierCurveTo(130,110,330,170,392,360);x.bezierCurveTo(440,520,360,690,430,905);x.lineTo(520,905);x.lineTo(520,0);x.closePath()};p();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=34;x.fillStyle=grad(x,250,0,520,0,['#fffdf6','#e6dfd0','#cfc6b6']);x.fill();x.shadowBlur=0;x.save();x.clip();x.fillStyle='#120d14';for(let j=0;j<16;j++)for(let i=0;i<9;i++)rabinho(x,30+i*62+(j%2)*31,30+j*58,.92);
      for(const[a,b]of[[470,.16],[424,.10]]){const g=x.createLinearGradient(a-26,0,a+26,0);g.addColorStop(0,'rgba(60,40,70,0)');g.addColorStop(.5,`rgba(60,40,70,${b*2})`);g.addColorStop(1,'rgba(60,40,70,0)');x.fillStyle=g;x.fillRect(a-26,0,52,910)}x.restore();
      p();x.lineWidth=22;x.strokeStyle='#5b3608';x.stroke();x.lineWidth=17;x.strokeStyle=grad(x,0,0,430,900,T.ouro);x.stroke();x.lineWidth=5;x.setLineDash([1,15]);x.lineCap='round';x.strokeStyle='#fffbe2';x.stroke();x.restore()}},
  c(x,T,m){let g=x.createRadialGradient(500,560,40,500,520,900);g.addColorStop(0,'#5c1c06');g.addColorStop(.45,'#230a05');g.addColorStop(1,'#070302');x.fillStyle=g;x.fillRect(0,0,W,H);
    // placas de pedra com as frestas acesas (malha de tijolos sorteada)
    x.drawImage(brasa(),0,0,W,920);
    g=x.createLinearGradient(0,0,0,900);g.addColorStop(0,'rgba(8,3,2,.86)');g.addColorStop(.45,'rgba(8,3,2,.52)');g.addColorStop(1,'rgba(8,3,2,.05)');x.fillStyle=g;x.fillRect(0,0,W,900);brilho(x,500,520,430,'255,120,24',.42);
    // fagulhas
    const r=rng(23);for(let i=m?26:90;i--;){const X=r()*W,Y=r()*880,s=1.5+r()*4;brilho(x,X,Y,s*4,'255,120,20',.5);x.fillStyle='#ffe2a0';x.beginPath();x.arc(X,Y,s*.6,0,7);x.fill()}
    // ouro escorrendo do alto
    x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,86);let X=W;const q=rng(9);while(X>0){const w=30+q()*38,h=30+q()*q()*190,v=16+q()*26;x.lineTo(X,82);x.quadraticCurveTo(X-3,96,X-6,120);x.lineTo(X-6,86+h);x.arc(X-6-w/2,86+h,w/2,0,Math.PI);x.lineTo(X-6-w,120);x.quadraticCurveTo(X-w-10,88,X-w-v,86);X-=w+v}x.lineTo(0,86);x.closePath();x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=18;x.shadowOffsetY=6;x.fillStyle=grad(x,0,0,0,300,['#8a3a08','#ffc545','#e08414','#ffe28a']);x.fill();x.restore();x.lineWidth=4;x.strokeStyle='rgba(255,246,200,.65)';x.stroke()}};

// ───── peças
// moldura de ouro: faixa larga, dois fios, cantos com losango e a coroa rompendo em cima
function moldura(x,T,v){const o=grad(x,0,0,W,H,[...T.ouro,...T.ouro]);x.save();x.lineWidth=34;x.strokeStyle='#000';rr(x,17,17,W-34,H-34,46);x.stroke();x.lineWidth=26;x.strokeStyle=o;rr(x,16,16,W-32,H-32,46);x.stroke();x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.7)';rr(x,7,7,W-14,H-14,52);x.stroke();x.strokeStyle='rgba(60,28,0,.8)';rr(x,29,29,W-58,H-58,36);x.stroke();
  x.lineWidth=3;x.strokeStyle=o;rr(x,42,42,W-84,H-84,26);x.stroke();
  for(const[a,b]of[[42,42],[W-42,42],[42,H-42],[W-42,H-42]]){losango(x,a,b,25,25,'#000');losango(x,a,b,21,21,o);losango(x,a,b,9,9,v==='b'?'#7a1fc4':v==='c'?'#ff5a10':'#0a0908')}
  for(const b of[H*.36,H*.64])for(const a of[16,W-16]){losango(x,a,b,11,20,'#1a0d02');losango(x,a,b,7,14,'#fff3c6')}x.restore()}
function selo(x,cx,cy,r,T,v){x.save();x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=22;x.shadowOffsetY=8;x.beginPath();for(let i=0;i<56;i++){const a=i*Math.PI/28,q=i%2?r*.93:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fillStyle=grad(x,cx-r,cy-r,cx+r,cy+r,T.ouro);x.fill();x.restore();
  x.beginPath();x.arc(cx,cy,r*.80,0,7);x.fillStyle=grad(x,cx,cy-r,cx,cy+r,T.barra);x.fill();x.lineWidth=3;x.strokeStyle='rgba(60,28,0,.9)';x.stroke();x.beginPath();x.arc(cx,cy,r*.74,0,7);x.lineWidth=2.5;x.strokeStyle=T.ouro[1];x.stroke();
  coroa(x,cx,cy,r*.62,grad(x,0,-.9,0,.7,T.letra))}
// brasão com a geral
function brasao(x,cx,Y,w,h,T,g){const p=k=>{const a=w/2-k;x.beginPath();x.moveTo(cx-a,Y+k);x.lineTo(cx+a,Y+k);x.lineTo(cx+a,Y+h*.56);x.quadraticCurveTo(cx+a,Y+h*.84,cx,Y+h-k*1.2);x.quadraticCurveTo(cx-a,Y+h*.84,cx-a,Y+h*.56);x.closePath()};x.save();x.shadowColor='rgba(0,0,0,.7)';x.shadowBlur=24;x.shadowOffsetY=8;p(0);x.fillStyle=grad(x,cx-w/2,Y,cx+w/2,Y+h,T.ouro);x.fill();x.restore();p(10);x.fillStyle=grad(x,0,Y,0,Y+h,T.barra);x.fill();p(17);x.lineWidth=2.5;x.strokeStyle=T.ouro[1];x.stroke();
  const s=String(g),n=cabe(x,s,h*.64,w-46);x.font=I(n);x.textAlign='center';x.fillStyle=grad(x,0,Y+h*.12,0,Y+h*.62,T.letra);x.fillText(s,cx-n*.03,Y+h*.36+n*.33);x.font=F(h*.125,800);x.fillStyle=T.txt;x.fillText('geral',cx,Y+h*.77)}

// ajuda = {emblema, cobre, chip} de desenho.js (o emblema de verdade do elo e o recorte da foto)
export function cartaDono(x,d,{emblema,cobre,chip}){const v=d.dono,T=TEMAD[v],n=d.notas.length;x.save();rr(x,0,0,W,H,54);x.clip();x.fillStyle=T.fundo;x.fillRect(0,0,W,H);
  x.save();x.beginPath();x.rect(0,0,W,900);x.clip();FUNDO[v](x,T,d.mini);
  if(d.fotoImg){ // com foto: janela em arco, com a coroa em cima
    const p=()=>{x.beginPath();x.moveTo(262,900);x.lineTo(262,440);x.arc(500,440,238,Math.PI,0);x.lineTo(738,900);x.closePath()};x.save();p();x.clip();cobre(x,d.fotoImg,262,202,476,698);x.restore();p();x.lineWidth=20;x.strokeStyle='#1a0d02';x.stroke();x.lineWidth=14;x.strokeStyle=grad(x,262,200,738,900,T.ouro);x.stroke();coroa(x,500,166,92,grad(x,0,-.9,0,.7,T.letra),'#1a0d02')}
  else if(d.retrato){x.save();x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=40;x.drawImage(d.retrato,95,74,830,830);x.restore()}
  let g=x.createLinearGradient(0,700,0,900);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=g;x.fillRect(0,700,W,200);x.restore();
  brasao(x,178,76,d.mini?232:214,d.mini?262:244,T,d.geral);
  // o emblema do elo de verdade, no outro canto
  brilho(x,822,176,150,'0,0,0',.55);emblema(x,d.emb,d.elo.i,822,170,226,178);x.font=I(d.mini?56:44);x.textAlign='center';x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.85)';x.strokeText(d.elo.nome,820,d.mini?306:302);x.fillStyle='#fff';x.fillText(d.elo.nome,820,d.mini?306:302);
  // painel de baixo e faixa do nome
  x.fillStyle=grad(x,0,900,0,H,[T.barra[1],T.fundo]);x.fillRect(0,890,W,H-890);if(v!=='a')brilho(x,500,1150,560,T.luz,.13);
  const Y=828,h=172,fx=()=>{x.beginPath();x.moveTo(0,Y+16);x.lineTo(440,Y+16);x.lineTo(500,Y-6);x.lineTo(560,Y+16);x.lineTo(W,Y+16);x.lineTo(W,Y+h);x.lineTo(0,Y+h);x.closePath()};x.save();x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=26;fx();x.fillStyle=grad(x,0,Y,0,Y+h,T.barra);x.fill();x.restore();x.lineWidth=7;x.strokeStyle=grad(x,0,0,W,0,[...T.ouro,...T.ouro]);fx();x.stroke();
  const nm=String(d.nome).toUpperCase(),tn=cabe(x,nm,176,600);x.font=I(tn);x.textAlign='center';const ny=Y+16+(h-16)/2+tn*.335;x.lineWidth=12;x.strokeStyle='rgba(0,0,0,.6)';x.strokeText(nm,440,ny+4);x.fillStyle=grad(x,0,ny-tn*.68,0,ny,T.letra);x.fillText(nm,440,ny);
  selo(x,846,Y+58,d.mini?132:124,T,v);
  // notas: valor em ouro, nome embaixo
  const col=n>4?3:n,lin=Math.ceil(n/col),y0=1026,al=lin>1?258:220,ch=al/lin,cw=880/col,vt=lin>1?108:150;
  d.notas.forEach((q,i)=>{const c=i%col,l=Math.floor(i/col),cx=60+cw*c+cw/2,cy=y0+ch*l;x.font=I(vt);x.textAlign='center';x.fillStyle=grad(x,0,cy+6,0,cy+vt*.72,T.letra);x.fillText(String(q.v),cx-4,cy+vt*.74);
    const rt=d.mini?(q.curto||q.rotulo.slice(0,3).toUpperCase()):q.rotulo;let t=d.mini?46:33;const f=z=>d.mini?I(z):F(z,650);x.font=f(t);const m=x.measureText(rt).width;if(m>cw-22){t*=(cw-22)/m;x.font=f(t)}x.fillStyle=T.txt;x.fillText(rt,cx,cy+vt*.74+(d.mini?42:36));
    if(c){x.fillStyle=grad(x,0,cy+8,0,cy+ch-14,['rgba(255,214,120,0)','rgba(255,214,120,.75)','rgba(255,214,120,0)']);x.fillRect(60+cw*c-1.5,cy+8,3,ch-18)}});
  // rodapé
  x.fillStyle=grad(x,80,0,920,0,['rgba(255,214,120,0)','rgba(255,214,120,.8)','rgba(255,214,120,0)']);x.fillRect(80,1296,840,3);losango(x,500,1297,12,9,T.ouro[1]);
  if(!d.mini){x.font=F(28,700);x.fillStyle=T.txt;x.textAlign='left';x.fillText(d.temp,78,1340);x.textAlign='right';x.fillText(`Skin exclusiva: ${nomeV(v)}`,922,1340)}
  else{x.font=I(50);x.textAlign='center';x.fillStyle=T.letra[1];x.fillText(nomeV(v),500,1352)}
  if(d.ex)chip(x,'exemplo',66,d.mini?760:768,d.mini?56:46);
  moldura(x,T,v);x.restore()}
