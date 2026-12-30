// Carta especial (rodada 6): vitória, piloto do dia e recorde da pista. É a carta do piloto com o feito no lugar das notas e acabamento de carta rara.
// Uma função por estilo do seletor (Transmissão, Metal, Cromo); a raridade muda a folha, a moldura e o medidor. Mesmas unidades da carta normal (1000×1400).
// d.cam==='frente' desenha só o que é impresso por cima da folha (rosto, letras, placas), em fundo transparente: na carta grande essa camada fica acima do brilho.
import{W,H,TAN,I,F,mix,al,sobre,rng,larg,cabe,tx,txc,pol,par,rr,cobre,chip,nomeEm,placa,selo,sombra,placaElo,adesivo,escada}from'./desenho.js';

// m = cor da raridade, l = luz, k = sombra, t = letra em cima da cor, f = folha metalizada (paradas do degradê), h = faixa de matiz do mosaico
export const RAR={
  rara:{id:'rara',nome:'Rara',n:1,m:'#2b7cff',l:'#a8dcff',k:'#061a44',t:'#fff',f:[[0,'#eaf6ff'],[.18,'#5aa7ff'],[.38,'#1d5fe0'],[.5,'#c4e6ff'],[.62,'#2b7cff'],[.82,'#0d3fae'],[1,'#8ccaff']],h:[202,28]},
  epica:{id:'epica',nome:'Épica',n:2,m:'#a33dff',l:'#f3b0ff',k:'#1f0647',t:'#fff',f:[[0,'#ffe6ff'],[.18,'#c56bff'],[.38,'#7a1fe0'],[.5,'#ffbdf6'],[.62,'#a33dff'],[.82,'#5a12b8'],[1,'#ff9be8']],h:[262,56]},
  lendaria:{id:'lendaria',nome:'Lendária',n:3,m:'#ffb400',l:'#fff2a6',k:'#3c2400',t:'#000',f:[[0,'#fffbe0'],[.16,'#ffcf3a'],[.34,'#e08a00'],[.48,'#fff3b0'],[.56,'#ffd9ef'],[.64,'#ffc21a'],[.82,'#c97800'],[1,'#ffe98a']],h:[34,20]}};
export const rar=r=>Object.hasOwn(RAR,r)?RAR[r]:RAR.rara;
export const TIPO={vitoria:{id:'vitoria',nome:'Vitória',plural:'Vitórias',l:['VITÓRIA'],alt:'1º'},eleito:{id:'eleito',nome:'Piloto do dia',plural:'Piloto do dia',l:['PILOTO','DO DIA'],alt:'Eleito'},recorde:{id:'recorde',nome:'Recorde da pista',plural:'Recordes',l:['RECORDE','DA PISTA'],alt:'Recorde'}};
// tipo que o app ainda não conhece: o nome sai do começo do título ("Pole na Etapa 9" → Pole) e o emblema é a estrela
export const tipo=(t,titulo)=>{if(Object.hasOwn(TIPO,t))return TIPO[t];const n=String(titulo||'').split(/\s(?:na|no)\s/)[0].trim().slice(0,22)||'Especial';return{id:String(t),nome:n,plural:n,l:[n.toUpperCase()],alt:'★'}};

const folha=(x,q,X0,Y0,X1,Y1)=>{const g=x.createLinearGradient(X0,Y0,X1,Y1);q.f.forEach(s=>g.addColorStop(s[0],s[1]));return g};
// cor calma da raridade, para áreas que levam letra
const calma=(x,q,X0,X1)=>{const g=x.createLinearGradient(X0,0,X1,0);g.addColorStop(0,q.m);g.addColorStop(.5,mix(q.m,q.l,.42));g.addColorStop(1,q.m);return g};
const inclina=x=>x.transform(1,0,-TAN,1,0,0); // dentro disto, o que é vertical sai a 12°
function raios(x,cx,cy,R,n,co,gira=0){x.fillStyle=co;x.beginPath();for(let i=0;i<n;i++){const a=gira+i*2*Math.PI/n,b=a+Math.PI/n;x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.lineTo(cx+Math.cos(b)*R,cy+Math.sin(b)*R);x.closePath()}x.fill()}
function faisca(x,cx,cy,r,co){x.fillStyle=co;x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.2:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fill()}
// raridade em losangos: n acesos de 3 (lê mesmo sem cor). Devolve a largura
function pips(x,X,Y,h,n,on,off){const w=h*.6,p=h*.2;for(let i=0;i<3;i++){par(x,X+i*(w+p),Y,w,h);x.fillStyle=i<n?on:off;x.fill()}return 3*w+2*p+h*TAN}

// ───── emblema de cada feito, desenhado numa caixa de −100 a 100
function bandeira(x,c1,c2){const P=(u,v)=>{const y=-90+v*116;return[-28-(y+100)*TAN+u*128,y+Math.sin(u*5.4)*11-u*12]},vai=(p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);
  x.lineCap='round';x.lineJoin='round';
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=i/4,b=(i+1)/4,m=(a+b)/2,t=j/3,s=(j+1)/3;x.beginPath();[[a,t],[m,t],[b,t],[b,s],[m,s],[a,s]].forEach((q,k)=>vai(P(q[0],q[1]),k));x.closePath();x.fillStyle=(i+j)%2?c2:c1;x.fill()}
  x.beginPath();for(let k=0;k<=8;k++)vai(P(k/8,0),k);for(let k=8;k>=0;k--)vai(P(k/8,1),1);x.closePath();x.lineWidth=7;x.strokeStyle=c1;x.stroke();
  x.lineWidth=15;x.beginPath();x.moveTo(-27,-104);x.lineTo(-71,100);x.stroke()}
function crono(x,c1){const cx=16,cy=16,r=66;x.save();inclina(x);x.lineCap='round';x.lineJoin='round';x.strokeStyle=c1;x.fillStyle=c1;
  x.lineWidth=18;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();
  rr(x,cx-17,cy-r-36,34,20,6);x.fill();x.fillRect(cx-7,cy-r-20,14,14);
  x.save();x.translate(cx,cy);x.rotate(Math.PI/4);rr(x,-10,-r-27,20,20,5);x.fill();x.restore();
  x.lineWidth=14;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+31,cy-33);x.stroke();x.beginPath();x.arc(cx,cy,12,0,7);x.fill();
  x.lineWidth=12;[[-104,-20,-80],[-112,16,-76],[-100,52,-74]].forEach(q=>{x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[1]);x.stroke()});x.restore()}
function estrela(x,c1,c2){const st=(cx,cy,R,r,g)=>{x.beginPath();for(let i=0;i<10;i++){const a=g+i*Math.PI/5-Math.PI/2,q=i%2?r:R;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()};
  x.lineJoin='round';st(-4,8,96,42,-.14);x.fillStyle=c1;x.fill();st(-4,8,55,24,-.14);x.lineWidth=7;x.strokeStyle=c2;x.stroke();
  x.fillStyle=c1;st(76,-74,24,10,.2);x.fill();st(-84,-62,15,6,.5);x.fill()}
const ICO={vitoria:bandeira,recorde:crono,eleito:estrela};
// c1 pode ser a raridade (objeto): aí o emblema sai na folha metalizada dela
function icone(x,t,cx,cy,s,c1,c2){x.save();x.translate(cx,cy);x.scale(s/200,s/200);if(c1&&c1.f)c1=folha(x,c1,-90,-100,90,100);(ICO[t]||estrela)(x,c1,c2);x.restore()}

// fundos repetidos (um por estilo e raridade) ficam guardados para as cartas pequenas do álbum
const GU=new Map();
function guarda(k,larg,des){let c=GU.get(k+larg);if(!c){c=document.createElement('canvas');c.width=larg;c.height=Math.round(larg*H/W);const y=c.getContext('2d');y.scale(larg/W,larg/W);des(y);GU.set(k+larg,c)}return c}
const VAL=d=>d.valor||tipo(d.tipo,d.titulo).alt;
// quanto o valor desce abaixo da linha de base (a vírgula de "51,925" desce bastante): a frase de baixo nunca pode encostar nela
const desce=(x,s,font)=>{x.font=font;return Math.max(0,x.measureText(s).actualBoundingBoxDescent||0)};

// ═════ TRANSMISSÃO: a arte de "melhor momento" da TV. Folha de linhas a 12° na cor da raridade, emblema do feito no lugar da geral, e o conta-giros aceso até o fim.
function tvFundo(x,q,mini){let g=x.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,mix(q.k,'#000000',.05));g.addColorStop(.5,mix(q.k,'#000000',.72));g.addColorStop(1,mix(q.k,'#000000',.25));x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();inclina(x);x.fillStyle=al(q.m,.26);for(let X=0;X<W+320;X+=mini?44:22)x.fillRect(X,0,mini?6:3,H);
  [[230,200,.2],[650,120,.12],[1030,250,.24]].forEach(([X,w,a])=>{g=x.createLinearGradient(X,0,X+w,0);g.addColorStop(0,al(q.l,0));g.addColorStop(.5,al(q.l,a));g.addColorStop(1,al(q.l,0));x.fillStyle=g;x.fillRect(X,0,w,H)});
  if(q.n>2)[[470,90,'#ff9ad5'],[880,110,'#8ff0ff']].forEach(([X,w,c])=>{g=x.createLinearGradient(X,0,X+w,0);g.addColorStop(0,al(c,0));g.addColorStop(.5,al(c,.17));g.addColorStop(1,al(c,0));x.fillStyle=g;x.fillRect(X,0,w,H)});
  x.restore()}
function tvE(x,d){const q=rar(d.rar),T=tipo(d.tipo,d.titulo),[ca,cb]=d.cor,yb=572,dx=yb*TAN,X0=486,TY=520,TH=164,fr=d.cam==='frente';let g;
  if(fr){x.save();x.beginPath();x.rect(16,16,W-32,H-32);x.clip()}
  else{if(d.mini&&d.larg)x.drawImage(guarda('tv'+q.id,d.larg,y=>tvFundo(y,q,true)),0,0,W,H);else tvFundo(x,q,false);
    // marca d'água do feito atrás do valor
    x.save();x.globalAlpha=.1;icone(x,d.tipo,790,1010,560,q.l,'rgba(0,0,0,0)');x.restore()}
  // campo na cor do piloto, com raios saindo do capacete
  x.save();pol(x,ca,[[X0,0],[W,0],[W,yb],[X0-dx,yb]]);x.clip();raios(x,722,286,820,q.n>2?30:22,al(sobre(ca),.085),.12);
  if(q.n>1){x.strokeStyle=al(sobre(ca),.2);x.lineWidth=6;x.beginPath();x.arc(722,283,272,0,7);x.stroke();x.lineWidth=2;x.beginPath();x.arc(722,283,292,0,7);x.stroke()}
  if(d.fotoImg)cobre(x,d.fotoImg,X0-dx,0,W-X0+dx,yb);x.restore();
  pol(x,cb,[[X0-50,0],[X0,0],[X0-dx,yb],[X0-50-dx,yb]]);
  if(!d.fotoImg&&d.rosto){x.fillStyle='rgba(0,0,0,.2)';x.beginPath();x.ellipse(722,508,214,20,0,0,7);x.fill();x.drawImage(d.rosto,470,48,500,470)}
  if(q.n>2){faisca(x,548,118,40,'#fff');faisca(x,934,404,30,'#fff');faisca(x,912,96,20,'#fff')}
  // emblema e nome do feito (onde a carta normal traz a geral)
  icone(x,d.tipo,192,232,264,q,'#000');
  if(T.l.length<2)tx(x,T.l[0],36,476,I(cabe(x,T.l[0],I,132,284)),'#fff');else{tx(x,T.l[0],40,424,I(cabe(x,T.l[0],I,84,296)),'#fff');tx(x,T.l[1],36-14,496,I(cabe(x,T.l[1],I,84,296)),'#fff')}
  // geral do dia, pequena, no canto
  if(d.geral!=null&&!d.mini){const X=W-250,Y=38;x.fillStyle='#000';par(x,X,Y,216,64);x.fill();tx(x,'geral',X+28,Y+43,F(31,750),q.l);tx(x,String(d.geral),X+204,Y+52,I(60),'#fff','right')}
  // tarja do nome e placa do elo, como na carta normal
  const lw=712;x.fillStyle='#fff';par(x,-60,TY,lw+60,TH);x.fill();
  const[ln,tm]=nomeEm(x,d.nome,160,lw-104,92);if(ln.length>1){tx(x,ln[0],44,TY+74,I(tm),'#000');tx(x,ln[1],44-14,TY+74+tm*.84,I(tm),'#000')}else tx(x,ln[0],44,TY+TH/2+tm*.35,I(tm),'#000');
  placaElo(x,d,lw,TY,TH);
  // o feito: valor gigante, a frase e o conta-giros da raridade
  const v=VAL(d),tv_=cabe(x,v,I,d.mini?330:300,900),by=d.mini?1010:968;tx(x,v,49,by+9,I(tv_),q.m);g=x.createLinearGradient(0,by-tv_*.7,0,by);g.addColorStop(0,'#fff');g.addColorStop(1,q.l);tx(x,v,40,by,I(tv_),g);
  if(d.sub&&!d.mini){const sf=cabe(x,d.sub,k=>F(k,650),45,908);tx(x,d.sub,46,by+Math.max(82,desce(x,v,I(tv_))+23+sf*.74),F(sf,650),'#fff')}
  // conta-giros no talo (todas as luzes acesas na folha da raridade) e, na ponta, a raridade em losangos e por extenso
  const my=d.mini?1128:1146,bh=d.mini?74:50,sp=d.mini?45:25,rn=q.nome.toUpperCase(),rt=d.mini?92:74,rw=larg(x,rn,I(rt)),ph=d.mini?62:46,pw=3*ph*.6+2*ph*.2+ph*TAN,px=958-rw-(d.mini?20:16)-pw,ns=Math.floor((px-(d.mini?26:30)-44)/sp);
  x.fillStyle=folha(x,q,44,0,44+ns*sp,0);for(let k=0;k<ns;k++){par(x,44+k*sp,my,sp-(d.mini?10:6),bh);x.fill()}
  pips(x,px,my+(bh-ph)/2,ph,q.n,q.l,al(q.l,.25));tx(x,rn,958,my+bh-(d.mini?6:1),I(rt),q.l,'right');
  // rodapé: a bateria e a data na faixa da raridade
  if(!fr){x.fillStyle=calma(x,q,0,W);x.fillRect(0,1292,W,108);x.fillStyle=al('#ffffff',.45);x.fillRect(0,1292,W,4)}
  const on=d.onde.toUpperCase();if(d.mini)tx(x,on,40,1370,I(cabe(x,on,I,72,900)),q.t);else{tx(x,on,40,1369,I(cabe(x,on,I,66,560)),q.t);tx(x,d.dia,960,1369,I(66),q.t,'right')}
  // moldura de folha
  if(fr)x.restore();else{x.lineWidth=16;x.strokeStyle=folha(x,q,0,0,W,H);x.strokeRect(8,8,W-16,H-16);x.lineWidth=2;x.strokeStyle='rgba(0,0,0,.6)';x.strokeRect(17,17,W-34,H-34)}
  if(d.ex)chip(x,'exemplo',34,34,48)}

// ═════ METAL: a placa é do metal da raridade (aço azul, titânio roxo, ouro), com o fundo gravado em anéis, como medalha, e o feito numa plaqueta rebitada.
function metalFundo(x,q,mini){const r=rng(31+q.n*13);x.fillStyle=folha(x,q,0,0,W,H);x.fillRect(0,0,W,H);
  for(let j=mini?110:300;j--;){x.fillStyle=r()>.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.12)';x.fillRect(0,r()*H,W,1+r()*(mini?5:2.4))}
  x.lineWidth=5;x.strokeStyle=al('#ffffff',.5);placa(x,2.5);x.stroke();
  placa(x,40);let g=x.createRadialGradient(500,400,60,500,470,900);g.addColorStop(0,mix(q.m,'#000000',.46));g.addColorStop(.55,mix(q.m,'#000000',.84));g.addColorStop(1,'#07080a');x.fillStyle=g;x.fill();x.save();x.clip();
  if(q.n>2)raios(x,500,447,1300,40,al(q.l,.05),.04);
  x.lineWidth=mini?4:2;for(let R0=262,i=0;R0<1180;R0+=mini?54:27,i++){x.strokeStyle=al(q.l,i%2?.1:.17);x.beginPath();const N=mini?80:200;for(let t=0;t<=N;t++){const a=t/N*2*Math.PI,R=R0+Math.sin(a*16+i*.9)*9,X=500+Math.cos(a)*R,Y=447+Math.sin(a)*R;t?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath();x.stroke()}
  x.restore();x.lineWidth=4;x.strokeStyle=al('#000000',.7);placa(x,40);x.stroke();x.lineWidth=2;x.strokeStyle=al(q.l,.6);placa(x,45);x.stroke()}
function metalE(x,d){const q=rar(d.rar),T=tipo(d.tipo,d.titulo),m=q.m,l=q.l,k=q.k;let g;
  x.save();placa(x,0);x.clip();
  if(d.cam==='frente');else if(d.mini&&d.larg)x.drawImage(guarda('mt'+q.id,d.larg,y=>metalFundo(y,q,true)),0,0,W,H);else metalFundo(x,q,false);
  // moldura do elo com o rosto dentro, igual à carta normal
  const mw=650,mh=mw*551/610,mx=(W-mw)/2,my=188,cx=mx+mw*.4992,cy=my+mh*.441,cr=mw*.4721/2;
  x.save();x.beginPath();x.arc(cx,cy,cr,0,7);x.clip();g=x.createLinearGradient(0,cy-cr,0,cy+cr);g.addColorStop(0,d.cor[0]);g.addColorStop(1,mix(d.cor[0],'#000000',.45));x.fillStyle=d.fotoImg?'#000':g;x.fillRect(cx-cr,cy-cr,cr*2,cr*2);
  if(d.fotoImg)cobre(x,d.fotoImg,cx-cr,cy-cr,cr*2,cr*2);else if(d.rosto){const w=cr*1.56;x.drawImage(d.rosto,cx-w/2,cy-w*.47,w,w*.94)}x.restore();
  if(d.mold)x.drawImage(d.mold,mx,my,mw,mh);else{g=x.createLinearGradient(cx-cr,cy-cr,cx+cr,cy+cr);g.addColorStop(0,'#fff');g.addColorStop(.4,l);g.addColorStop(1,m);x.lineWidth=22;x.strokeStyle=g;x.beginPath();x.arc(cx,cy,cr+8,0,7);x.stroke()}
  // plaqueta do canto: o emblema do feito gravado no metal
  const pw=224,ph=204,px=72,py=80;x.fillStyle='rgba(0,0,0,.4)';par(x,px+8,py+12,pw,ph);x.fill();g=x.createLinearGradient(px,py,px+pw,py+ph);g.addColorStop(0,'#fff');g.addColorStop(.3,l);g.addColorStop(1,m);x.fillStyle=g;par(x,px,py,pw,ph);x.fill();
  x.lineWidth=3;x.strokeStyle=al('#ffffff',.8);par(x,px+3,py+3,pw-6,ph-6);x.stroke();const ct=px+pw/2+ph*TAN/2;icone(x,d.tipo,ct+3,py+ph/2+3,158,al('#ffffff',.6),'rgba(0,0,0,0)');icone(x,d.tipo,ct,py+ph/2,158,k,l);
  // do outro lado, a escada dos elos (o nome do elo só aparece aqui)
  g=x.createLinearGradient(0,84,0,196);g.addColorStop(0,'#fff');g.addColorStop(.46,l);g.addColorStop(.54,m);g.addColorStop(1,l);escada(x,d.elo.i,892,d.mini?232:196,262,d.mini?150:112,g,'rgba(255,255,255,.13)');if(!d.mini)tx(x,'elo '+d.elo.nome,884,240,F(34,700),l,'right');
  // nome cromado no metal da raridade e o feito por extenso entre frisos
  const[ln,tm]=nomeEm(x,d.nome,162,850,96),ny=ln.length>1?826:878;ln.forEach((s,i)=>{const y=ny+i*tm*.86;x.font=I(tm);x.textAlign='center';x.fillStyle='rgba(0,0,0,.6)';x.fillText(s,504,y+5);g=x.createLinearGradient(0,y-tm*.7,0,y);g.addColorStop(0,'#fff');g.addColorStop(.46,l);g.addColorStop(.54,m);g.addColorStop(1,l);x.fillStyle=g;x.fillText(s,500,y)});
  const ey=ln.length>1?ny+tm*.86+70:938,et=T.nome,ew=larg(x,et,I(58));tx(x,et,500,ey,I(58),l,'center');x.fillStyle=al(l,.5);x.fillRect(110,ey-21,390-ew/2-130,3);x.fillRect(500+ew/2+20,ey-21,390-ew/2-130,3);
  // plaqueta do feito
  const fy=ey+30,fb=d.mini?1250:1196,fh=fb-fy,fx=100,fw=800-fh*TAN;x.fillStyle='rgba(0,0,0,.45)';par(x,fx+8,fy+12,fw,fh);x.fill();g=x.createLinearGradient(0,fy,0,fb);g.addColorStop(0,'#fff');g.addColorStop(.18,l);g.addColorStop(.62,mix(m,l,.5));g.addColorStop(1,m);x.fillStyle=g;par(x,fx,fy,fw,fh);x.fill();
  x.lineWidth=3;x.strokeStyle=al('#ffffff',.85);par(x,fx+5,fy+4,fw-10,fh-8);x.stroke();
  [[fx+34+fh*TAN*.84,fy+26],[fx+fw-22+fh*TAN*.84,fy+26],[fx+34+fh*TAN*.14,fb-26],[fx+fw-22+fh*TAN*.14,fb-26]].forEach(([X,Y])=>{x.fillStyle=al(k,.55);x.beginPath();x.arc(X,Y,8,0,7);x.fill();x.fillStyle=al('#ffffff',.7);x.beginPath();x.arc(X-2,Y-2,3,0,7);x.fill()});
  // valor e frase formam um bloco centrado na plaqueta; a frase fica sempre abaixo do que o valor desce (a vírgula)
  const v=VAL(d),sub=d.sub&&!d.mini,meio=y=>fx+fw/2+(fb-y)*TAN,tv_=cabe(x,v,I,Math.min(d.mini?240:178,fh*(sub?.66:.9)),fw-130);
  x.font=I(tv_);const mm=x.measureText(v),up=mm.actualBoundingBoxAscent||tv_*.7,dn=Math.max(0,mm.actualBoundingBoxDescent||0),sf=sub?cabe(x,d.sub,z=>F(z,700),37,fw-120):0,ch=sf*.74,vao=sub?Math.max(dn,4)+13:0,vb=sub?fy+(fh-(up+vao+ch))/2+up:fy+fh/2+up/2,cv=meio(vb-up/2);
  x.font=I(tv_);x.textAlign='center';x.fillStyle=al('#ffffff',.6);x.fillText(v,cv+2,vb+3);x.fillStyle=k;x.fillText(v,cv,vb);
  if(sub)tx(x,d.sub,meio(vb+vao+ch/2),vb+vao+ch,F(sf,700),k,'center');
  // a bateria, a data e a raridade
  if(!d.mini){const s=d.onde+', '+d.dia;tx(x,s,500,1252,F(cabe(x,s,z=>F(z,700),37,800),700),'#fff','center')}
  const rn=q.nome.toUpperCase(),rt=d.mini?70:56,rh=d.mini?44:34,ry=d.mini?1338:1326,rw=larg(x,rn,I(rt)),pwd=3*rh*.6+2*rh*.2+rh*TAN,X0=500-(pwd+18+rw)/2;pips(x,X0,ry-rh+2,rh,q.n,l,al(l,.22));tx(x,rn,X0+pwd+18,ry+(d.mini?5:3),I(rt),l);
  if(d.geral!=null&&!d.mini)tx(x,'geral '+d.geral,884,1327,F(35,700),l,'right');
  if(d.ex)chip(x,'exemplo',82,d.mini?1296:1290,40);
  x.restore()}

// ═════ CROMO: a figurinha brilhante do álbum. Borda de papel metalizado, janela em mosaico de facetas, selo com o emblema e a ficha do feito em papel.
function mosaico(x,X,Y,w,h,q,mini){const c=mini?112:66,r=rng(q.n*97+5),[h0,hr]=q.h,tri=(co,p)=>{pol(x,co,p);x.lineWidth=1.4;x.strokeStyle=co;x.stroke()};x.lineJoin='round';
  for(let j=0;j*c<h;j++)for(let i=0;i*c<w;i++){const a=X+i*c,b=Y+j*c,cor=()=>{const luz=Math.max(22,Math.min(88,34+r()*40+16*Math.cos((a+b*1.6)/210)));return q.n>2&&r()<.17?`hsl(${Math.round(r()*360)} 92% ${Math.round(luz*.5+38)}%)`:`hsl(${Math.round(h0+r()*hr)} ${q.n>2?96:88}% ${Math.round(luz)}%)`};
    if((i+j)%2){tri(cor(),[[a,b],[a+c,b],[a,b+c]]);tri(cor(),[[a+c,b],[a+c,b+c],[a,b+c]])}else{tri(cor(),[[a,b],[a+c,b],[a+c,b+c]]);tri(cor(),[[a,b],[a+c,b+c],[a,b+c]])}}
  let g=x.createRadialGradient(X+w*.44,Y+h*.52,40,X+w*.44,Y+h*.52,620);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(1,al(q.k,.42));x.fillStyle=g;x.fillRect(X,Y,w,h)}
function cromoE(x,d){const q=rar(d.rar),T=tipo(d.tipo,d.titulo),[ca,cb]=d.cor,jx=46,jy=46,jw=908,jh=806,fr=d.cam==='frente';let g;
  x.save();rr(x,0,0,W,H,48);x.clip();
  // borda de papel metalizado, com o risco fino da laminação
  if(!fr){x.fillStyle=folha(x,q,0,0,W,H);x.fillRect(0,0,W,H);x.save();inclina(x);x.fillStyle='rgba(255,255,255,.2)';for(let X=0;X<W+320;X+=d.mini?26:13)x.fillRect(X,0,d.mini?5:2.5,H);x.restore();
    x.lineWidth=5;x.strokeStyle='rgba(255,255,255,.55)';rr(x,2.5,2.5,W-5,H-5,46);x.stroke()}
  // janela brilhante
  x.save();rr(x,jx,jy,jw,jh,14);x.clip();
  if(fr);else if(d.mini&&d.larg)x.drawImage(guarda('cr'+q.id,d.larg,y=>mosaico(y,jx,jy,jw,jh,q,true)),0,0,W,H);else mosaico(x,jx,jy,jw,jh,q,false);
  const sx=618;pol(x,ca,[[sx+jh*TAN,jy],[sx+214+jh*TAN,jy],[sx+214,jy+jh],[sx,jy+jh]]);pol(x,cb,[[sx+242+jh*TAN,jy],[sx+296+jh*TAN,jy],[sx+296,jy+jh],[sx+242,jy+jh]]);
  if(d.fotoImg)cobre(x,d.fotoImg,jx,jy,jw,jh);
  else if(d.rosto){const w=690,h=w*.94,X=118,Y=150;x.save();x.globalAlpha=.9;x.drawImage(sombra(d.rosto),X+18,Y+18,w,h);x.restore();x.drawImage(d.rosto,X,Y,w,h)}
  x.restore();x.lineWidth=6;x.strokeStyle='#000';rr(x,jx,jy,jw,jh,14);x.stroke();
  // emblema do elo, colado como adesivo, como na carta normal
  x.save();x.translate(204,190);x.rotate(-.09);adesivo(x,d.emb,d.elo.i,0,0,300,262);x.restore();
  // selo serrilhado com o emblema do feito (na carta normal é a geral)
  x.save();x.translate(796,222);x.rotate(.13);x.fillStyle='rgba(0,0,0,.28)';selo(x,10,12,168,150,22);x.fill();x.fillStyle='#000';selo(x,0,0,168,150,22);x.fill();x.lineWidth=7;x.strokeStyle=folha(x,q,-132,-132,132,132);x.beginPath();x.arc(0,0,131,0,7);x.stroke();
  icone(x,d.tipo,2,0,184,q,'#000');x.restore();
  // ficha de papel
  const fy=930,fb=1354;x.fillStyle='#fbfaf3';rr(x,jx,fy,jw,fb-fy,14);x.fill();x.lineWidth=6;x.strokeStyle='#000';x.stroke();
  // tarja do nome, com a cor da raridade fora de registro
  x.fillStyle='#000';par(x,-40,772,W+40,170);x.fill();const[ln,tm]=nomeEm(x,d.nome,158,860,90);
  ln.forEach((s,i)=>{const y=ln.length>1?772+74+i*tm*.84:772+86+tm*.35,X=64-(ln.length>1?i*14:0);tx(x,s,X+6,y+6,I(tm),q.n>2?q.m:mix(q.m,q.l,.3));tx(x,s,X,y,I(tm),'#fff')});
  // etiqueta do feito e raridade
  const et=T.nome.toUpperCase(),eh=d.mini?78:60,ef=d.mini?64:48,ew=larg(x,et,I(ef))+eh*.8;x.fillStyle='#000';par(x,66,964,ew,eh);x.fill();tx(x,et,66+eh*.4+eh*TAN/2,964+eh*.73,I(ef),'#fff');
  if(!d.mini){const rn=q.nome.toUpperCase(),rw=larg(x,rn,I(50));tx(x,rn,932,1009,I(50),'#000','right');pips(x,932-rw-18-88,970,40,q.n,'#000','rgba(0,0,0,.16)')}
  // valor, frase e a geral do dia numa célula de ficha técnica
  const tg=d.geral!=null&&!d.mini,v=VAL(d),mxv=tg?606:860,sf=d.sub&&!d.mini?cabe(x,d.sub,z=>F(z,700),35,mxv):0;let tv_=cabe(x,v,I,d.mini?206:190,mxv),by=d.mini?1232:(d.sub?1184:1206);
  if(sf){if(desce(x,v,I(tv_))>12)tv_=Math.min(tv_,172);by=Math.min(by,1236-sf*.74-10-desce(x,v,I(tv_))-6)}
  tx(x,v,72,by+6,I(tv_),q.m);tx(x,v,66,by,I(tv_),'#000');
  if(sf)tx(x,d.sub,70,1236,F(sf,700),'#000');
  if(tg){x.fillStyle='#000';x.fillRect(708,1050,4,190);txc(x,String(d.geral),830,1128,I(136),'#000');tx(x,'geral no dia',834,1228,F(29,700),'#3a3f47','center')}
  // xadrez e rodapé com a bateria e a data
  if(!d.mini){const c=908/54;x.fillStyle='#000';for(let j=0;j<2;j++)for(let i=0;i<54;i++)if((i+j)%2===0)x.fillRect(jx+i*c,1256+j*c,c+.4,c+.4);
    tx(x,d.onde,70,1334,F(cabe(x,d.onde,z=>F(z,800),34,560),800),'#000');tx(x,d.dia,932,1334,F(34,800),'#000','right')}
  else{pips(x,70,1284,48,q.n,'#000','rgba(0,0,0,.16)');tx(x,q.nome.toUpperCase(),194,1330,I(66),'#000')}
  if(d.ex)chip(x,'exemplo',70,716,44);
  x.restore()}

export const PINTAE={tv:tvE,metal:metalE,cromo:cromoE};
