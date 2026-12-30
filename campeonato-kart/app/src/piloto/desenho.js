// Desenho em canvas da carta do piloto (três estilos) e da carteirinha. A mesma função desenha a carta grande, a miniatura do álbum e a imagem salva:
// o que aparece na tela é o que vai para a galeria. Unidades de desenho fixas (carta 1000×1400, carteirinha 1600×1009); o tamanho real vem da escala do canvas.
import{S}from'../base.js';
import{cartaDono}from'./dono.js';
export const W=1000,H=1400,CW=1600,CH=1009;
const AM='#ffd500',TAN=Math.tan(12*Math.PI/180);

// ───── imagens e fontes
const IM=new Map();
// decode() abre a imagem fora do quadro de desenho: sem ele, a primeira carta de cada elo engasga
export const img=src=>{let p=IM.get(src);if(!p){p=new Promise(ok=>{const i=new Image(),fim=()=>ok(i);i.onload=()=>{try{i.decode().then(fim,fim)}catch(_){fim()}};i.onerror=()=>ok(null);i.src=src});IM.set(src,p)}return p};
const capacete=n=>img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(S.K.helm(n,512)));
const FONTES=['italic 900 80px b-ec','750 40px b-ec','600 34px b-s','800 34px b-s'];
let fp=null;
export const fontes=()=>fp??=Promise.all(FONTES.map(f=>document.fonts.load(f))).catch(()=>0);
// junta ao modelo as imagens de que o desenho precisa (rosto, emblema e moldura do elo)
export async function prepara(m,semFoto){const[ , rosto,fotoImg,emb,mold,retrato]=await Promise.all([fontes(),capacete(m.nome),m.foto&&!semFoto?img(m.foto):null,img(`img/h${m.elo.i}.webp`),img(`img/f${m.elo.i}.webp`),m.dono?img(`img/kitdono${m.dono}g.webp`):null]);return{...m,rosto,fotoImg,emb,mold,retrato}}

// ───── utilidades de desenho
const I=n=>`italic 900 ${n}px b-ec`,R=(n,w=750)=>`${w} ${n}px b-ec`,F=(n,w=600)=>`${w} ${n}px b-s`;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const al=(h,a)=>`rgba(${rgb(h).join(',')},${a})`;
const lum=h=>{const[r,g,b]=rgb(h);return(.299*r+.587*g+.114*b)/255};
const sobre=h=>lum(h)>.62?'#000000':'#ffffff'; // cor de texto que se lê em cima de h
export const sobreCor=sobre;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const larg=(x,s,font)=>{x.font=font;return x.measureText(s).width};
const cabe=(x,s,f,n,max)=>{const m=larg(x,s,f(n));return m>max?n*max/m:n};
const tx=(x,s,X,Y,font,co,a='left')=>{x.font=font;x.fillStyle=co;x.textAlign=a;x.fillText(s,X,Y)};
// texto centrado nos dois eixos pela caixa real das letras
const txc=(x,s,X,Y,font,co)=>{x.font=font;const m=x.measureText(s),a=m.actualBoundingBoxAscent||0,d=m.actualBoundingBoxDescent||0;x.fillStyle=co;x.textAlign='center';x.fillText(s,X,Y+(a-d)/2)};
const pol=(x,co,p)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();if(co){x.fillStyle=co;x.fill()}};
// paralelogramo a 12°: o lado de cima anda h·tan(12°) para a direita
const par=(x,X,Y,w,h)=>{const d=h*TAN;x.beginPath();x.moveTo(X+d,Y);x.lineTo(X+w+d,Y);x.lineTo(X+w,Y+h);x.lineTo(X,Y+h);x.closePath()};
const rr=(x,X,Y,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
// imagem cobrindo a caixa (como object-fit:cover), puxada para cima para pegar o rosto
const cobre=(x,im,X,Y,w,h)=>{const k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;x.drawImage(im,(im.width-sw)/2,(im.height-sh)*.3,sw,sh,X,Y,w,h)};
const espaco=(x,v)=>{try{x.letterSpacing=v}catch(_){}};
// etiqueta "exemplo": mesma cara do selo do app
function chip(x,t,X,Y,h=46,inv){x.save();x.font=F(h*.56,800);espaco(x,(h*.05).toFixed(1)+'px');const w=x.measureText(t.toUpperCase()).width+h*.9;par(x,X,Y,w,h);x.fillStyle=inv?'#000':'#fff';x.fill();x.lineWidth=3;x.strokeStyle=inv?'#fff':'#000';x.stroke();x.fillStyle=inv?'#fff':'#000';x.textAlign='left';x.fillText(t.toUpperCase(),X+h*.45+h*TAN/2,Y+h*.69);x.restore();return w}
// ───── o elo na carta (rodada 7: ocupa o lugar que era do número do piloto)
// caixa do que está pintado em cada img/h<i>.webp (x, y, largura, altura em 432×416): os emblemas crescem com o elo e sobram margens diferentes
const CX=[[119,52,188,195],[97,52,238,249],[97,52,238,249],[38,52,356,249],[38,52,356,249],[15,52,402,249],[15,52,402,277],[15,6,402,323],[15,6,402,375],[6,6,420,404]];
const encaixe=(w,h,mw,mh)=>{const k=Math.min(mw/w,mh/h);return[w*k,h*k]};
// emblema do elo i centrado em (cx, cy), do maior tamanho que cabe em mw×mh
function emblema(x,im,i,cx,cy,mw,mh){if(!im)return;const b=CX[i]||CX[0],s=im.width/432,[w,h]=encaixe(b[2],b[3],mw,mh);x.drawImage(im,b[0]*s,b[1]*s,b[2]*s,b[3]*s,cx-w/2,cy-h/2,w,h)}
// o mesmo emblema como adesivo recortado: contorno branco grosso em volta da figura
const AD=new WeakMap();
function adesivo(x,im,i,cx,cy,mw,mh){if(!im)return;let c=AD.get(im);if(!c){const b=CX[i]||CX[0],s=im.width/432,g=15,w=b[2]+g*2,h=b[3]+g*2,novo=()=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q},poe=(y,X,Y)=>y.drawImage(im,b[0]*s,b[1]*s,b[2]*s,b[3]*s,X,Y,b[2],b[3]);
    const t=novo(),y=t.getContext('2d');poe(y,g,g);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,w,h);c=novo();const z=c.getContext('2d');for(let k=0;k<24;k++){const a=k*Math.PI/12;z.drawImage(t,Math.cos(a)*(g-2),Math.sin(a)*(g-2))}poe(z,g,g);AD.set(im,c)}
  const[w,h]=encaixe(c.width,c.height,mw,mh);x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=0;const k=x.getTransform().a;x.shadowOffsetX=7*k;x.shadowOffsetY=9*k;x.drawImage(c,cx-w/2,cy-h/2,w,h);x.restore()}
// escada dos dez elos: um degrau aceso para cada elo já subido. Termina na direita em X1, com o pé em Y1
function escada(x,i,X1,Y1,w,h,on,off){const p=w/10,l=p*.66;for(let k=0;k<10;k++){const a=h*(.26+.74*k/9);x.fillStyle=k<=i?on:off;par(x,X1-w+k*p,Y1-a,l,a);x.fill()}}
const NOME=n=>String(n).toUpperCase();
// nome em até duas linhas: devolve [linhas, tamanho] para caber em `max` de largura
function nomeEm(x,n,tam,max,min){const s=NOME(n),t=cabe(x,s,I,tam,max);if(t>=min||!s.includes(' '))return[[s],Math.max(t,min*.6)];const ws=s.split(/\s+/);let b=null;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),c=ws.slice(i).join(' '),w=Math.max(larg(x,a,I(100)),larg(x,c,I(100)));if(!b||w<b.w)b={a,c,w}}return[[b.a,b.c],Math.min(tam*.62,100*max/b.w)]}

// placa do elo na ponta da tarja: metal do elo cortado a 12°, com o emblema um pouco maior que ela
export function placaElo(x,d,lw,Y,h){const[m,l,k]=corElo(d.elo.i),g=x.createLinearGradient(lw,Y,W,Y+h);g.addColorStop(0,mix(m,k,.58));g.addColorStop(1,k);x.fillStyle='#000';par(x,lw-2,Y,60,h);x.fill();x.fillStyle=g;par(x,lw+14,Y,340,h);x.fill();
  x.save();par(x,lw+14,Y,340,h);x.clip();x.fillStyle=al(l,.16);for(let i=0;i<9;i++){par(x,lw+44+i*30,Y,8,h);x.fill()}x.restore();
  emblema(x,d.emb,d.elo.i,(lw+W)/2+(d.rar?-1:5),Y+h/2-4,W-lw-(d.rar?38:26),h+62)}

// ═════ ESTILO 1, TRANSMISSÃO: a arte de apresentação de piloto na TV. Preto, amarelo, tarja branca com o nome e barras de luzes, como conta-giros.
function tv(x,d){const[ca,cb]=d.cor,n=d.notas.length,yb=572,dx=yb*TAN,X0=486,TY=520,TH=164;
  x.fillStyle='#000';x.fillRect(0,0,W,H);
  // campo na cor do piloto, cortado na diagonal
  x.save();pol(x,ca,[[X0,0],[W,0],[W,yb],[X0-dx,yb]]);x.clip();
  for(let i=0;i<34;i++){x.fillStyle=al(sobre(ca),.05);par(x,X0-dx-40+i*34,0,7,yb);x.fill()}
  if(d.fotoImg)cobre(x,d.fotoImg,X0-dx,0,W-X0+dx,yb);x.restore();
  pol(x,cb,[[X0-50,0],[X0,0],[X0-dx,yb],[X0-50-dx,yb]]);
  if(!d.fotoImg&&d.rosto){x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.ellipse(722,508,214,20,0,0,7);x.fill();x.drawImage(d.rosto,470,48,500,470)}
  // geral: o número do tamanho da tela, como a posição na ficha do piloto
  const g=String(d.geral),tg=cabe(x,g,I,520,322);tx(x,g,30,404,I(tg),'#fff');tx(x,'geral',38,470,F(48,700),AM);
  // tarja do nome e, na ponta, a placa do elo com o emblema por cima
  const lw=712;x.fillStyle='#fff';par(x,-60,TY,lw+60,TH);x.fill();
  const[ln,tm]=nomeEm(x,d.nome,160,lw-104,92);if(ln.length>1){tx(x,ln[0],44,TY+74,I(tm),'#000');tx(x,ln[1],44-14,TY+74+tm*.84,I(tm),'#000')}else tx(x,ln[0],44,TY+TH/2+tm*.35,I(tm),'#000');
  placaElo(x,d,lw,TY,TH);
  // notas: cada uma numa fila de luzes
  const top=722,ph=Math.min(112,552/n),vt=Math.min(104,ph*1.1),bx=d.mini?262:372,bw=d.mini?548:446,bh=Math.min(42,ph*.44),ns=d.mini?16:24,sp=bw/ns;
  d.notas.forEach((q,i)=>{const m=top+i*ph+ph/2,ac=Math.max(1,Math.round(q.v/99*ns));
    if(d.mini)tx(x,q.curto||q.rotulo.slice(0,3).toUpperCase(),44,m+vt*.25,I(vt*.72),'#fff');else{const r=q.rotulo;tx(x,r,46,m+16,F(cabe(x,r,k=>F(k,650),46,304),650),'#fff')}
    for(let k=0;k<ns;k++){x.fillStyle=k<ac?AM:'#2b2f36';par(x,bx+k*sp,m-bh/2,sp-(d.mini?7:5),bh);x.fill()}
    tx(x,String(q.v),954,m+vt*.345,I(vt),'#fff','right')});
  // rodapé: elo e temporada na faixa amarela
  x.fillStyle=AM;x.fillRect(0,1292,W,108);
  tx(x,d.elo.nome,40,1370,I(66),'#000');if(!d.mini)tx(x,d.temp,962,1368,I(52),'#000','right');
  if(d.ex)chip(x,'exemplo',34,34,48)}

// ═════ ESTILO 2, METAL DO ELO: a carta é uma placa do metal do elo do piloto, com moldura escovada e notas em plaquetas.
const ELO=[['#737980','#bfc4cb','#25272b'],['#a8643c','#e6b085','#3a1f10'],['#b4bbc4','#f7f9fb','#555c66'],['#e0a41c','#ffe89c','#684600'],['#2f9aa0','#aef0ee','#0b3a40'],['#1f9d5a','#93ecbb','#073a20'],['#3b63e0','#b0c5ff','#0f1c58'],['#8a44d6','#dab8ff','#2c0e58'],['#d32b33','#ffaaae','#55090d'],['#d6aa46','#fff2c2','#141c3a']];
export const corElo=i=>ELO[i]||ELO[0];
const CH_=74; // chanfro dos cantos
const placa=(x,b)=>{const c=CH_+b*.414;x.beginPath();x.moveTo(c,b);x.lineTo(W-b,b);x.lineTo(W-b,H-c);x.lineTo(W-c,H-b);x.lineTo(b,H-b);x.lineTo(b,c);x.closePath()};
const cromado=(x,y0,y1,l,m)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#fff');g.addColorStop(.46,l);g.addColorStop(.54,m);g.addColorStop(1,l);return g};
// fundo da placa (moldura escovada + painel): igual para todo piloto do mesmo elo
function metalBase(x,i,mini){const[m,l,k]=corElo(i),r=rng(11+i*7);
  let g=x.createLinearGradient(0,0,W,H);[[0,l],[.16,m],[.36,k],[.5,m],[.62,l],[.8,m],[1,k]].forEach(q=>g.addColorStop(q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let j=mini?110:300;j--;){x.fillStyle=r()>.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.12)';x.fillRect(0,r()*H,W,1+r()*(mini?5:2.4))}
  x.lineWidth=5;x.strokeStyle=al('#ffffff',.5);placa(x,2.5);x.stroke();
  // painel escuro com o brilho da cor do elo
  placa(x,40);g=x.createRadialGradient(500,400,60,500,470,900);g.addColorStop(0,mix(m,'#000000',.42));g.addColorStop(.55,mix(m,'#000000',.82));g.addColorStop(1,'#08090b');x.fillStyle=g;x.fill();x.save();x.clip();
  for(let j=-10;j<46;j++){x.fillStyle='rgba(255,255,255,.028)';par(x,j*30,0,9,H);x.fill()}x.restore();
  x.lineWidth=4;x.strokeStyle=al('#000000',.7);placa(x,40);x.stroke();x.lineWidth=2;x.strokeStyle=al(l,.55);placa(x,45);x.stroke()}
// na miniatura do álbum o fundo é desenhado uma vez por elo e reaproveitado
const MB={};
function baseMini(i,w){const c=MB[i+'|'+w];if(c)return c;const n=document.createElement('canvas');n.width=w;n.height=Math.round(w*H/W);const y=n.getContext('2d');y.scale(w/W,w/W);metalBase(y,i,true);return MB[i+'|'+w]=n}
function metal(x,d){const[m,l,k]=corElo(d.elo.i),n=d.notas.length;let g;
  x.save();placa(x,0);x.clip();
  if(d.mini&&d.larg)x.drawImage(baseMini(d.elo.i,d.larg),0,0,W,H);else metalBase(x,d.elo.i,d.mini);
  // moldura do elo com o rosto dentro
  const mw=650,mh=mw*551/610,mx=(W-mw)/2,my=188,cx=mx+mw*.4992,cy=my+mh*.441,cr=mw*.4721/2;
  x.save();x.beginPath();x.arc(cx,cy,cr,0,7);x.clip();g=x.createLinearGradient(0,cy-cr,0,cy+cr);g.addColorStop(0,d.cor[0]);g.addColorStop(1,mix(d.cor[0],'#000000',.45));x.fillStyle=d.fotoImg?'#000':g;x.fillRect(cx-cr,cy-cr,cr*2,cr*2);
  if(d.fotoImg)cobre(x,d.fotoImg,cx-cr,cy-cr,cr*2,cr*2);else if(d.rosto){const w=cr*1.56;x.drawImage(d.rosto,cx-w/2,cy-w*.47,w,w*.94)}x.restore();
  if(d.mold)x.drawImage(d.mold,mx,my,mw,mh);
  // geral numa plaqueta do metal, presa no canto
  const pw=224,phh=204,px=72,py=80;x.fillStyle='rgba(0,0,0,.4)';par(x,px+8,py+12,pw,phh);x.fill();x.save();g=x.createLinearGradient(px,py,px+pw,py+phh);g.addColorStop(0,'#fff');g.addColorStop(.3,l);g.addColorStop(1,m);x.fillStyle=g;par(x,px,py,pw,phh);x.fill();x.restore();
  x.lineWidth=3;x.strokeStyle=al('#ffffff',.8);par(x,px+3,py+3,pw-6,phh-6);x.stroke();
  const gs=String(d.geral),ct=px+pw/2+phh*TAN/2;x.font=I(184);x.textAlign='center';x.fillStyle=al('#ffffff',.55);x.fillText(gs,ct+2,py+146+3);x.fillStyle=k;x.fillText(gs,ct,py+146);tx(x,'geral',ct-8,py+186,F(34,800),k,'center');
  // do outro lado, a escada dos elos
  escada(x,d.elo.i,892,d.mini?232:196,262,d.mini?150:112,cromado(x,84,196,l,m),'rgba(255,255,255,.13)');if(!d.mini)tx(x,`degrau ${d.elo.i+1} de 10`,884,240,F(34,700),l,'right');
  // nome cromado e o elo por extenso
  const[ln,tm]=nomeEm(x,d.nome,162,850,96),ny=ln.length>1?826:878;ln.forEach((s,i)=>{const y=ny+i*tm*.86;x.font=I(tm);x.textAlign='center';x.fillStyle='rgba(0,0,0,.6)';x.fillText(s,500+4,y+5);x.fillStyle=cromado(x,y-tm*.7,y,l,m);x.fillText(s,500,y)});
  const ey=ln.length>1?ny+tm*.86+56:938,ew=larg(x,d.elo.nome,I(58));tx(x,d.elo.nome,500,ey,I(58),l,'center');x.fillStyle=al(l,.5);x.fillRect(110,ey-21,390-ew/2-130,3);x.fillRect(500+ew/2+20,ey-21,390-ew/2-130,3);
  // notas em mostradores, como os relógios de um painel
  const col=3,lin=Math.ceil(n/col),top=ey+26,cw=840/col,chh=Math.min(160,(1292-top)/lin),rd=Math.min(56,chh*.35),A0=.75*Math.PI,A1=2.25*Math.PI;
  d.notas.forEach((q,i)=>{const cx=80+cw*(i%col)+cw/2,cy=top+chh*Math.floor(i/col)+rd+12;
    x.lineWidth=rd*.25;x.lineCap='butt';x.strokeStyle='rgba(255,255,255,.14)';x.beginPath();x.arc(cx,cy,rd,A0,A1);x.stroke();
    g=x.createLinearGradient(cx-rd,cy,cx+rd,cy);g.addColorStop(0,m);g.addColorStop(1,l);x.strokeStyle=g;x.beginPath();x.arc(cx,cy,rd,A0,A0+(A1-A0)*Math.max(.02,q.v/99));x.stroke();
    if(!d.mini)for(let t=0;t<=9;t++){const a=A0+(A1-A0)*t/9,c=Math.cos(a),sn=Math.sin(a);x.strokeStyle=al(l,.5);x.lineWidth=3;x.beginPath();x.moveTo(cx+c*rd*1.2,cy+sn*rd*1.2);x.lineTo(cx+c*rd*1.33,cy+sn*rd*1.33);x.stroke()}
    txc(x,String(q.v),cx-3,cy+2,I(rd*1.24),'#fff');
    const rt=d.mini?(q.curto||q.rotulo.slice(0,3).toUpperCase()):q.rotulo;tx(x,rt,cx,cy+rd+(d.mini?32:34),d.mini?I(42):F(cabe(x,rt,z=>F(z,650),35,cw-16),650),d.mini?l:'#fff','center')});
  if(!d.mini)tx(x,d.temp,500,1348,F(31,700),al(l,.85),'center');
  if(d.ex)chip(x,'exemplo',82,1316,40);
  x.restore()}

// ═════ ESTILO 3, CROMO: figurinha de álbum de corrida. Borda branca, retícula de gráfica, selo serrilhado com a geral e ficha técnica embaixo.
const selo=(x,cx,cy,R,r,n)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?r:R;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()};
function cromo(x,d){const[ca,cb]=d.cor,n=d.notas.length,jx=46,jy=46,jw=908,jh=806;
  x.save();rr(x,0,0,W,H,48);x.clip();x.fillStyle='#fbfaf3';x.fillRect(0,0,W,H);
  // janela: amarelo chapado, retícula que cresce para o canto e duas faixas de corrida na cor do piloto
  x.save();rr(x,jx,jy,jw,jh,14);x.clip();x.fillStyle=AM;x.fillRect(jx,jy,jw,jh);
  x.fillStyle='#000';const p=27;for(let j=-2;j<jh/p+2;j++)for(let i=-2;i<jw/p+12;i++){const X=jx+i*p+(j%2?p/2:0)-j*p*TAN,Y=jy+j*p,t=Math.hypot(X-jx,Y-jy-jh)/1100,q=Math.max(0,1-t*1.25)*11.5;if(q>1){x.beginPath();x.arc(X,Y,q,0,7);x.fill()}}
  const sx=618;pol(x,ca,[[sx+jh*TAN,jy],[sx+214+jh*TAN,jy],[sx+214,jy+jh],[sx,jy+jh]]);pol(x,cb,[[sx+242+jh*TAN,jy],[sx+296+jh*TAN,jy],[sx+296,jy+jh],[sx+242,jy+jh]]);
  if(d.fotoImg)cobre(x,d.fotoImg,jx,jy,jw,jh);
  else if(d.rosto){const w=690,h=w*.94,X=118,Y=150;x.save();x.globalAlpha=.9;x.drawImage(sombra(d.rosto),X+18,Y+18,w,h);x.restore();x.drawImage(d.rosto,X,Y,w,h)}
  x.restore();x.lineWidth=6;x.strokeStyle='#000';rr(x,jx,jy,jw,jh,14);x.stroke();
  // emblema do elo, colado como adesivo
  x.save();x.translate(204,190);x.rotate(-.09);adesivo(x,d.emb,d.elo.i,0,0,300,262);x.restore();
  // selo serrilhado com a geral
  x.save();x.translate(796,222);x.rotate(.13);x.fillStyle='rgba(0,0,0,.28)';selo(x,10,12,168,150,22);x.fill();x.fillStyle='#000';selo(x,0,0,168,150,22);x.fill();x.lineWidth=5;x.strokeStyle=AM;x.beginPath();x.arc(0,0,132,0,7);x.stroke();
  txc(x,String(d.geral),-8,-16,I(212),AM);tx(x,'geral',0,92,F(38,800),'#fff','center');x.restore();
  // tarja do nome por cima da borda, com a segunda cor fora de registro
  x.fillStyle='#000';par(x,-40,772,W+40,170);x.fill();const[ln,tm]=nomeEm(x,d.nome,158,860,90);
  ln.forEach((s,i)=>{const y=ln.length>1?772+74+i*tm*.84:772+86+tm*.35,X=64-(ln.length>1?i*14:0);tx(x,s,X+6,y+6,I(tm),AM);tx(x,s,X,y,I(tm),'#fff')});
  // ficha técnica
  const col=n>4?3:n,lin=Math.ceil(n/col),top=966,alt=264,ch=alt/lin,cw=908/col,vt=lin>1?112:d.mini?190:172;
  d.notas.forEach((q,i)=>{const c=i%col,l=Math.floor(i/col),cx=jx+cw*c+cw/2,cy=top+ch*l;txc(x,String(q.v),cx-6,cy+ch*(d.mini?.36:.36),I(vt),'#000');
    const rt=d.mini?(q.curto||q.rotulo.slice(0,3).toUpperCase()):q.rotulo;tx(x,rt,cx,cy+ch-(lin>1?10:26),d.mini?I(lin>1?44:64):F(cabe(x,rt,z=>F(z,700),lin>1?32:36,cw-26),700),'#000','center');
    if(c){x.fillStyle='#000';x.fillRect(jx+cw*c-2,cy+12,4,ch-24)}});
  if(lin>1){x.fillStyle='#000';x.fillRect(jx,top+ch-2,908,4)}
  // xadrez e rodapé
  const q=908/54;x.fillStyle='#000';for(let j=0;j<2;j++)for(let i=0;i<54;i++)if((i+j)%2===0)x.fillRect(jx+i*q,1242+j*q,q+.4,q+.4);
  tx(x,d.elo.nome,64,1352,I(58),'#000');
  if(!d.mini){tx(x,d.pos&&d.total?`Cromo ${d.pos} de ${d.total}`:d.temp,954,1326,F(31,800),'#000','right');if(d.pos&&d.total)tx(x,d.temp,954,1364,F(28,600),'#555b64','right')}
  if(d.ex)chip(x,'exemplo',70,790-74,44);
  x.restore()}
// silhueta preta de uma imagem (a sombra chapada, de gráfica)
const SB=new WeakMap();
function sombra(im){let c=SB.get(im);if(!c){c=document.createElement('canvas');c.width=256;c.height=240;const y=c.getContext('2d');y.drawImage(im,0,0,256,240);y.globalCompositeOperation='source-in';y.fillStyle='#000';y.fillRect(0,0,256,240);SB.set(im,c)}return c}

const PINTAS={tv,metal,cromo};
const carteDono=(x,d)=>cartaDono(x,d,{emblema,cobre,chip});
// desenha a carta no canvas, no tamanho que ele tiver; `PINTA` troca o jogo de desenhos (a carta especial usa o dela, de raro.js) (window.__piT, se um teste criar, recebe o tempo de cada desenho)
export function pinta(cv,est,d,mini,fundo,PINTA=PINTAS){const x=cv.getContext('2d'),k=cv.width/W;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W,H);if(fundo){x.fillStyle=fundo;x.fillRect(0,0,W,H)}x.textBaseline='alphabetic';espaco(x,'0px');const t0=performance.now();try{(d.dono&&PINTA===PINTAS?carteDono:PINTA[est]||tv)(x,mini?{...d,mini:true,larg:cv.width}:d)}catch(er){console.error(er)}if(window.__piT){try{x.getImageData(0,0,1,1)}catch(_){}window.__piT.push([est,cv.width,+(performance.now()-t0).toFixed(1)])}}
// contorno de cada estilo em CSS (para o brilho e o toque acompanharem a forma)
export const FORMA={tv:'none',metal:`polygon(${CH_/10}% 0,100% 0,100% ${100-CH_/14}%,${100-CH_/10}% 100%,0 100%,0 ${CH_/14}%)`,cromo:'inset(0 round 4.8% / 3.43%)',dono:'inset(0 round 5.4% / 3.86%)'};
// o verso é a mesma placa vista por trás: o chanfro troca de lado
export const FORMAV={...FORMA,metal:`polygon(0 0,${100-CH_/10}% 0,100% ${CH_/14}%,100% 100%,${CH_/10}% 100%,0 ${100-CH_/14}%)`};
// fundo da imagem salva (os cantos fora da carta)
export const FUNDO={tv:'#000',metal:'#101114',cromo:'#24272c',dono:'#0c0b0d'};

// ═════ CARTEIRINHA (1600×1009)
export const dataBr=v=>{const m=/^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(v??''));return m?(m[3]?m[3]+'/':'')+m[2]+'/'+m[1]:String(v??'')};
export const texto=v=>v==null||v===''?'–':typeof v==='object'?String(v.nome??v.texto??v.tempo??'–'):String(v);
const recorta=x=>{rr(x,0,0,CW,CH,60);x.clip()};
// barras tiradas do código (enfeite: não é código de barras de verdade)
function barras(x,cod,X,Y,w,h,co){let s=0;for(const c of String(cod))s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;const r=rng(s||7);let p=X;x.fillStyle=co;while(p<X+w){const b=3+Math.floor(r()*4)*3;if(p+b>X+w)break;x.fillRect(p,Y,b,h);p+=b+4+Math.floor(r()*3)*4}}
// a figura do kit (img/kit<i>.webp) traz piloto à esquerda e kart à direita, separados por um vão vazio. Acha o vão para montar os dois num
// pôster (kart na frente, piloto atrás); onde o navegador não deixa ler a figura (arquivo solto), vale a posição do vão nas figuras da rodada 7
const VK=new WeakMap();
const vaoDoKit=im=>{let v=VK.get(im);if(v!==undefined)return v;v=.27;try{const w=140,h=108,c=document.createElement('canvas');c.width=w;c.height=h;const y=c.getContext('2d',{willReadFrequently:true});y.drawImage(im,0,0,w,h);const q=y.getImageData(0,0,w,h).data;let a=0,b=0;v=0;
    for(let X=20;X<w*.6;X++){let n=0;for(let Y=0;Y<h;Y++)if(q[(Y*w+X)*4+3]>50)n++;if(!n){a||=X;b=X}else if(a)break}if(a)v=(a+b+1)/2/w}catch(_){}VK.set(im,v);return v};
function kitPoster(x,im,cx,topo,pe,larg){const W0=im.width,H0=im.height,v=vaoDoKit(im);if(!v){const[w,h]=encaixe(W0,H0,larg,pe-topo);x.drawImage(im,cx-w/2,pe-h,w,h);return}
  const kw=W0*(1-v),k=larg/kw,kh=H0*k,pw=W0*v,hp=(pe-topo)*.99,kp=hp/H0; // o piloto ocupa 86% da altura da figura; o kart, a metade de baixo
  x.drawImage(im,0,0,pw,H0,cx+18-pw*kp/2,topo,pw*kp,H0*kp);x.drawImage(im,W0-kw,0,kw,H0,cx-larg/2,pe-kh,larg,kh)}

// d.kit = {numero, modelo, vezes} (o kart mais usado) · d.kitImg = figura do kit do elo; enquanto ela não existe, o emblema ocupa o painel
export function carteiraFrente(x,c,d){const[ca,cb]=d.cor,ei=d.elo.i,[m,l,k]=corElo(ei),PY=818;let g;x.save();recorta(x);
  x.fillStyle='#000';x.fillRect(0,0,CW,CH);
  // campo do piloto atrás da foto, cortado a 12°
  const fx=560;x.save();pol(x,ca,[[0,0],[fx,0],[fx-CH*TAN,CH],[0,CH]]);x.clip();for(let i=0;i<26;i++){x.fillStyle=al(sobre(ca),.06);par(x,-240+i*34,0,8,CH);x.fill()}x.restore();
  pol(x,cb,[[fx,0],[fx+46,0],[fx+46-CH*TAN,CH],[fx-CH*TAN,CH]]);
  // painel do elo, sangrando pela direita: é onde mora o kit
  const ex=1288,ep=[[ex,0],[CW,0],[CW,PY],[ex-PY*TAN,PY]];x.save();g=x.createLinearGradient(ex-120,0,CW,PY);g.addColorStop(0,mix(m,k,.15));g.addColorStop(.55,mix(m,k,.62));g.addColorStop(1,k);pol(x,g,ep);x.clip();
  for(let i=0;i<20;i++){x.fillStyle=al(l,.07);par(x,ex-190+i*34,0,8,PY);x.fill()}
  g=x.createRadialGradient(1380,400,20,1380,400,330);g.addColorStop(0,al(l,.72));g.addColorStop(1,al(l,0));x.fillStyle=g;x.fillRect(1000,0,600,PY);x.restore();
  pol(x,l,[[ex-18,0],[ex,0],[ex-PY*TAN,PY],[ex-18-PY*TAN,PY]]);
  if(d.kitImg)kitPoster(x,d.kitImg,1378,52,640,410);else emblema(x,d.emb,ei,1384,346,400,410);
  tx(x,d.elo.nome,1544,776,I(cabe(x,d.elo.nome,I,104,372)),'#fff','right');tx(x,d.kitDono?'Manto Real, elo':d.kitImg?'Kit do elo':'Elo',1558,686,F(40,650),l,'right');
  // foto 3×4; com o kit no painel, o emblema do elo vira selo da foto
  const px=84,py=196,pw=356,ph=474;x.fillStyle='rgba(0,0,0,.3)';rr(x,px+10,py+14,pw,ph,22);x.fill();rr(x,px,py,pw,ph,22);x.fillStyle='#fff';x.fill();
  x.save();rr(x,px+12,py+12,pw-24,ph-24,12);x.clip();g=x.createLinearGradient(0,py,0,py+ph);g.addColorStop(0,mix(ca,'#ffffff',.22));g.addColorStop(1,mix(ca,'#000000',.42));x.fillStyle=g;x.fillRect(px,py,pw,ph);
  if(d.fotoImg)cobre(x,d.fotoImg,px+12,py+12,pw-24,ph-24);else if(d.rosto)x.drawImage(d.rosto,px+22,py+96,312,293);x.restore();
  if(d.kitImg)emblema(x,d.emb,ei,px+38,py+ph-42,200,180);
  // cabeçalho
  tx(x,'Carteira de piloto',84,128,I(cabe(x,'Carteira de piloto',I,100,436)),sobre(ca));
  const kt='Kart '+texto(c.temporada),kw=larg(x,kt,I(64));tx(x,kt,664,112,I(64),AM);tx(x,'Várzea Grande, MT',664+kw+26,110,F(cabe(x,'Várzea Grande, MT',z=>F(z,600),36,1210-664-kw-26),600),'#b4bac3');
  // nome
  const nx=640,[ln,tm]=nomeEm(x,c.nome,176,506,96);ln.forEach((s,i)=>tx(x,s,nx-(ln.length>1?i*TAN*tm*.84:0),ln.length>1?272+i*tm*.84:322,I(tm),'#fff'));
  // campos, seguindo o corte (a validade fica no verso)
  const campo=(r,v,X,Y,w)=>{tx(x,r,X,Y,F(cabe(x,r,z=>F(z,600),42,w),600),"#b4bac3");tx(x,v,X-14,Y+76,R(cabe(x,v,z=>R(z,750),72,w),750),'#fff')},q=d.kit;
  campo('Piloto desde',dataBr(c.desde),nx-24,436,276);campo(d.degrau?`Carreira, ${d.degrau[0]} de ${d.degrau[1]}`:'Carreira',texto(c.carreira?.nome),nx+276,436,226);
  campo('Kart mais usado'+(q?.vezes>1?`, em ${q.vezes} baterias`:''),q?.kart?`Nº ${q.kart}${q.modelo?', '+q.modelo:''}`:'–',nx-62,614,548);
  // pé: código e barras na faixa amarela
  x.fillStyle=AM;par(x,430,PY,CW,CH-PY);x.fill();barras(x,c.codigo,548,850,500,96,'#000');tx(x,texto(c.codigo),CW-84,944,R(92,800),'#000','right');tx(x,'código',CW-86,866,F(38,700),'#3b3200','right');
  if(c.exemplo||d.ex)chip(x,'exemplo',84,CH-112,60);
  x.restore()}
export function carteiraVerso(x,c,d){x.save();recorta(x);x.fillStyle='#f3f4f6';x.fillRect(0,0,CW,CH);
  // tarja preta, como a de um cartão
  x.fillStyle='#000';x.fillRect(0,84,CW,168);const t='Carreira de '+NOME(c.nome);tx(x,t,84,206,I(cabe(x,t,I,112,CW-500)),'#fff');tx(x,texto(c.carreira?.nome),CW-84,202,I(72),AM,'right');
  const tempo=v=>S.K.tm(v).replace('.',','),it=[[c.baterias,'baterias'],[c.vitorias,'vitórias'],[c.podios,'pódios'],[c.voltasRapidas,'voltas mais rápidas'],[c.melhorVolta?tempo(c.melhorVolta):'–','recorde pessoal'],[c.titulos,'títulos']];
  it.forEach(([v,r],i)=>{const X=84+(i%3)*492,Y=292+Math.floor(i/3)*288,s=texto(v);
    const f=I(cabe(x,s,I,230,376)),vg=/,/.test(s)?26:0;tx(x,s,X,Y+180-vg,f,'#000');tx(x,r,X+4,Y+236,F(cabe(x,r,z=>F(z,650),46,410),650),'#3a3f47');if(i%3){x.fillStyle='#000';x.fillRect(X-34,Y+34,5,206)}});
  x.fillStyle=AM;x.fillRect(0,886,CW,CH-886);
  const pe=[d.temp,c.codigo&&'carteira '+c.codigo,c.validade&&'válida até '+dataBr(c.validade)].filter(Boolean).join(', ');tx(x,pe,84,964,F(cabe(x,pe,z=>F(z,700),42,c.exemplo||d.ex?1130:1430),700),'#000');if(c.exemplo||d.ex)chip(x,'exemplo',CW-330,920,60,1);
  x.restore()}
export function pintaCarteira(cv,lado,c,d){const x=cv.getContext('2d'),k=cv.width/CW;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,CW,CH);espaco(x,'0px');const t0=performance.now();try{(lado==='verso'?carteiraVerso:carteiraFrente)(x,c,d)}catch(er){console.error(er)}window.__piT?.push([lado,cv.width,+(performance.now()-t0).toFixed(1)])}
// peças de desenho que a carta especial (raro.js) reaproveita
export{AM,TAN,I,R,F,mix,al,sobre,rng,larg,cabe,tx,txc,pol,par,rr,cobre,espaco,chip,nomeEm,placa,selo,sombra,NOME,emblema,adesivo,escada};
