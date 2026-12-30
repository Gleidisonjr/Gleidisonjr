// elokit.js — kit por elo (rodada 7; dono: artekart). Fonte única de cores e pintura de kart, macacão, capacete e luva dos 10 elos,
// lida pela pista (m_kart.js) e pelo app (src/cena): os dois pintam IGUAL. Não depende de nada da página (nem de PK, nem do three).
//   ELOKIT.elos[i]            {i, nome, frase, nivel, cores:{base, segunda, detalhe, escura, viseira, luva, roda, chassi}} (cores em '#rrggbb')
//   ELOKIT.tabela             {dados: Float32Array, w, h}: textura RGBA float, sem filtro, uma linha por elo (uniform uKit)
//   ELOKIT.GLSL               shader: EK ekPinta(int material, vec3 p, int elo, vec3 costura) → cor linear, metal, aspereza, verniz
//   ELOKIT.materiais         números de material que ekPinta pinta; os outros (plástico 2, banco 3, pneu 6, motor 7 e 8, disco 13, preto 14, borracha 19) são de quem usa
//   ELOKIT.uvAdesivos(...)    leva os uv da malha de adesivos (d0) de kart3d.js para a folha nova
//   ELOKIT.folha(x, s, cf)    pinta a folha de adesivos de um kart num contexto 2D (quadro de 1024 x 512)
//   ELOKIT.emblema(x, i, cx, cy, h)  desenha o emblema do elo num contexto 2D
(()=>{'use strict';
const N='Ferro,Bronze,Prata,Ouro,Platina,Esmeralda,Diamante,Mestre,Grão-Mestre,Desafiante'.split(',');
const FRASE=['Grafite fosco e liso, do capacete ao kart: o ponto de partida',
 'Cobre com a primeira faixa creme no capacete, no macacão e no bico do kart',
 'Prata metálica com queixo, ombros e faixa do kart em preto',
 'Ouro e preto, com o primeiro friso metálico, cinto e gola no macacão',
 'Petróleo com corte branco na lateral e vivo prateado no macacão',
 'Verde com faixa tripla, setas tom sobre tom e patrocínio no peito',
 'Azul facetado, dois cortes brancos e patrocínio também nas mangas',
 'Roxo com viseira, frisos e rodas em ouro e saia de carbono',
 'Vermelho cromado com carbono, chassi e rodas dourados e dragonas no macacão',
 'Marinho e ouro com pintura de corrida completa, no estilo Fórmula 1'];
// por elo: [base,metal] [segunda,metal] [detalhe,metal] [escura,metal] [viseira,metal,aspereza] luva [roda,metal] [chassi,metal] · aspereza e verniz da tinta, aspereza do detalhe
const C=[
 [['#5b5f66',.25],['#43464c',.1],['#7d8289',.4],['#2b2d31',0],['#17181b',0,.14],'#26272a',['#74787e',.8],['#6d7177',.75],.56,.12,.5],
 [['#96502c',.3],['#f2d8b4',0],['#e0a468',.85],['#4a2616',.1],['#1f1916',0,.09],'#3a2219',['#8d9096',.85],['#7d8086',.8],.38,.6,.34],
 [['#bcc3cd',.55],['#1e2126',0],['#eef1f5',.7],['#17191d',.05],['#14171c',0,.06],'#23262b',['#a9aeb5',.9],['#8f959b',.82],.32,.85,.28],
 [['#e2a01a',.5],['#1a191b',0],['#ffe39a',.95],['#151416',.05],['#211b10',.2,.06],'#1b1a1c',['#b9bdc3',.9],['#8f959b',.82],.28,1.,.22],
 [['#127982',.4],['#f1f6f6',0],['#d8eeee',.95],['#0a3a42',.1],['#12343a',.3,.05],'#eef3f3',['#c4c9cf',.92],['#a9afb5',.85],.27,1.,.2],
 [['#0f9c4c',.4],['#f3f7f2',0],['#dbe8e2',.95],['#053a1f',.1],['#103324',.35,.05],'#0e5a30',['#cfd4d9',.93],['#c3c8cd',.88],.26,1.,.18],
 [['#1546dc',.45],['#f4f7fc',0],['#bfe2ff',.95],['#081a62',.15],['#16306a',.45,.04],'#f0f4fa',['#d9dee4',.94],['#e8ebef',.2],.24,1.,.16],
 [['#7f22b8',.45],['#f4f0fa',0],['#f5bb3a',1],['#1f0a3e',.15],['#c1902f',.95,.05],'#45146a',['#f4ba3c',.72],['#d9dce1',.7],.22,1.,.18],
 [['#db1322',.38],['#ffffff',0],['#f7bd3c',1],['#1c1012',.1],['#d8a336',1,.04],'#1c1416',['#f6bd3e',.72],['#f3b93c',.72],.18,1.,.15],
 [['#14205a',.4],['#f4b52e',.72],['#ffffff',0],['#090c1a',.15],['#e0a32c',1,.035],'#10193c',['#f8c03e',.72],['#f3b93c',.72],.16,1.,.14]];
const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),rgb=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255));
const NC=9,TB=new Float32Array(NC*10*4);
C.forEach((c,e)=>{const p=(k,h,w)=>{const r=rgb(h),o=(e*NC+k)*4;TB[o]=r[0];TB[o+1]=r[1];TB[o+2]=r[2];TB[o+3]=w};
 for(let k=0;k<4;k++)p(k,c[k][0],c[k][1]);p(4,c[4][0],c[4][1]);p(5,c[5],0);p(6,c[6][0],c[6][1]);p(7,c[7][0],c[7][1]);const o=(e*NC+8)*4;TB[o]=c[8];TB[o+1]=c[9];TB[o+2]=c[10];TB[o+3]=c[4][2]});
const elos=N.map((nome,i)=>{const c=C[i];return{i,nome,frase:FRASE[i],nivel:i,cores:{base:c[0][0],segunda:c[1][0],detalhe:c[2][0],escura:c[3][0],viseira:c[4][0],luva:c[5],roda:c[6][0],chassi:c[7][0]}}});

// ---------- folha de adesivos: 1024 x 512 por kart, em ladrilhos [x, y, largura, altura] ----------
// le/ld laterais · fr placa da frente · tr placa de trás · bi bico · no nome (costas) · pe patrocínio do peito e das coxas · ma patrocínio das mangas · em emblema do elo · ca campeonato
const FW=1024,FH=512,LAD={le:[0,0,768,176],ld:[0,176,768,176],fr:[768,0,256,256],tr:[768,256,256,192],bi:[0,352,512,72],no:[0,424,400,88],pe:[516,352,252,72],em:[408,428,88,80],ma:[500,428,268,80],ca:[768,450,256,62]};
// as cinco ilhas da malha d0 (desenhadas para a folha antiga de 1024 x 832) vão para os ladrilhos, com 2 px de folga.
// n vértices; pos(i) → [x,z] em metros; uv(i) → [u,v] em pontos da folha antiga; grava(i,u,v) recebe de 0 a 1
const uvAdesivos=(n,pos,uv,grava)=>{const V=[['le',0,256,1024,224],['ld',0,480,1024,224],['fr',0,0,256,256],['tr',256,0,256,192],['bi',128,704,768,113]],f=2;
 for(let i=0;i<n;i++){const[x,z]=pos(i),o=V[Math.abs(x)>.5?(x>0?0:1):z<-.9?3:z>.8?4:2],L=LAD[o[0]],t=uv(i),u=(t[0]-o[1])/o[3],v=(t[1]-o[2])/o[4];grava(i,(L[0]+f+u*(L[2]-2*f))/FW,(L[1]+f+v*(L[3]-2*f))/FH)}};
const FA='"Saira Condensed","Arial Narrow",Arial,sans-serif',PRETO='#0d0d0e',mai=t=>String(t==null?'':t).toUpperCase(),claro=c=>{const k=rgb(c);return .299*k[0]+.587*k[1]+.114*k[2]>.3},rr=(x,X,Y,W,H,r)=>{x.beginPath();x.roundRect(X,Y,W,H,r);x.fill()};
// escreve t centrado em (cx,cy) dentro de mw x mh: cresce até a altura; se passar da largura aperta até k0 e só depois diminui
const cabe=(x,t,cx,cy,mw,mh,o)=>{o=o||{};x.font=`${o.peso||800} 100px ${FA}`;x.textAlign='center';x.textBaseline='alphabetic';const m=x.measureText(t),a=m.actualBoundingBoxAscent||72,d=m.actualBoundingBoxDescent||0,w=Math.max(1,m.width),k0=o.k0||.7;let e=mh/(a+d),k=mw/(w*e);if(k>1)k=1;else if(k<k0){e=mw/(w*k0);k=k0}
 x.save();x.translate(cx,cy+(a-d)/2*e);if(o.inc)x.transform(1,0,-o.inc,1,0,0);x.scale(e*k,e);if(o.borda){x.lineJoin='round';x.lineWidth=o.borda/e;x.strokeStyle=o.corBorda;x.strokeText(t,0,0)}x.fillStyle=o.cor||PRETO;x.fillText(t,0,0);x.restore();return w*e*k};
// placa de número: fundo amarelo (ou branco), borda preta, algarismo preto reto
const placa=(x,X,Y,W,H,num,fundo)=>{const b=Math.round(H*.05);x.fillStyle=PRETO;rr(x,X+1,Y+1,W-2,H-2,H*.13);x.fillStyle=fundo;rr(x,X+1+b,Y+1+b,W-2-2*b,H-2-2*b,H*.09);if(num)cabe(x,num,X+W/2,Y+H/2,W-2*b-W*.15,H*.7,{k0:.58})};
// adesivo do patrocinador nas cores dele. img = imagem já carregada (ou nada)
const patro=(x,p,img,X,Y,W,H)=>{const f=p.fundo||'#ffffff',c=p.cor||(claro(f)?'#141414':'#ffffff'),r=H*.2,b=Math.max(2,H*.04);
 x.fillStyle='rgba(255,255,255,.92)';rr(x,X,Y,W,H,r);x.fillStyle=f;rr(x,X+b,Y+b,W-2*b,H-2*b,r-b);
 if(img){const k=Math.min((W-H*.3)/img.naturalWidth,(H-12)/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k;x.drawImage(img,X+(W-w)/2,Y+(H-h)/2,w,h)}else cabe(x,mai(p.texto),X+W/2,Y+H/2,W-H*.36,H*.66,{cor:c})};
// emblema do elo (desenho próprio): capacete na cor do elo, estrelas embaixo a partir da Prata, coroa a partir do Mestre
const estrela=(x,cx,cy,r)=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fill()};
const emblema=(x,i,cx,cy,h)=>{const c=elos[i].cores,s=h/80,det=i>=7?'#f5bb3a':i?'#f4f1ea':'#9a9fa6';x.save();x.translate(cx,cy);x.scale(s,s);x.lineJoin='round';
 x.beginPath();x.moveTo(-26,12);x.bezierCurveTo(-31,-16,-14,-27,3,-27);x.bezierCurveTo(22,-27,29,-13,29,2);x.lineTo(29,14);x.bezierCurveTo(29,20,24,22,18,22);x.lineTo(-14,22);x.bezierCurveTo(-22,22,-25,18,-26,12);x.closePath();
 x.lineWidth=7;x.strokeStyle=det;x.stroke();x.fillStyle=c.base;x.fill();x.save();x.clip();if(i>1){x.fillStyle=i===9?c.segunda:c.escura;x.fillRect(-40,12,80,20)}if(i){x.fillStyle=c.segunda;x.beginPath();x.moveTo(-3,-30);x.lineTo(8,-30);x.quadraticCurveTo(-8,-18,-14,24);x.lineTo(-24,24);x.quadraticCurveTo(-18,-20,-3,-30);x.fill()}x.restore();
 x.fillStyle=i>=7?'#8a5f14':'#101216';x.beginPath();x.moveTo(1,-9);x.lineTo(30,-9);x.lineTo(30,7);x.lineTo(5,7);x.quadraticCurveTo(-4,0,1,-9);x.fill();
 const n=Math.min(5,Math.max(0,i-1));x.fillStyle=det;for(let k=0;k<n;k++)estrela(x,(k-(n-1)/2)*13,33,6.5);
 if(i>=7){x.beginPath();x.moveTo(-14,-29);x.lineTo(-17,-40);x.lineTo(-8,-34);x.lineTo(1,-41);x.lineTo(10,-34);x.lineTo(19,-40);x.lineTo(16,-29);x.closePath();x.fill()}x.restore()};
// s = {nome, nv: número do KART, elo} · cf = {p1, p2: patrocinadores {texto,cor,fundo} ou null, i1, i2: imagens deles, placa: cor de fundo da placa, campeonato: texto}
const folha=(x,s,cf)=>{const e=Math.max(0,Math.min(9,s.elo|0)),k=elos[e].cores,num=s.nv==null||s.nv===''?'':String(s.nv),fundo=cf.placa||'#f6c700',camp=mai(cf.campeonato||''),nome=mai(s.nome);
 // cor das letras direto na tinta: na lateral elas ficam sobre a base; no macacão, sobre a base escurecida
 const tl=claro(k.base)?'#141414':'#ffffff',c1=cf.p1,c2=cf.p2||cf.p1;
 {const L=LAD.fr;placa(x,L[0],L[1],L[2],L[3],num,fundo)}{const L=LAD.tr;placa(x,L[0],L[1],L[2],L[3],num,fundo)}
 for(let g=0;g<2;g++){const L=g?LAD.ld:LAD.le,X=L[0],Y=L[1],W=L[2],H=L[3];x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();
  const cx=g?X+W-290:X+290; // centro do espaço livre à frente da placa
  if(e===9){cabe(x,nome,cx,Y+66,450,42,{cor:'#ffffff',inc:.2});if(c1)patro(x,c1,cf.i1,cx-190,Y+94,380,56);else cabe(x,camp,cx,Y+113,480,44,{cor:'#ffffff'})}
  else if(c1)patro(x,c1,cf.i1,cx-(e<3?200:240),Y+(e<3?56:44),e<3?400:480,e<3?62:76);else cabe(x,camp,cx,Y+82,500,54,{cor:tl});
  placa(x,g?X+6:X+W-184,Y+6,178,164,num,fundo);x.restore()}
 {const L=LAD.bi;if(c2)patro(x,c2,cf.p2?cf.i2:cf.i1,L[0]+10,L[1]+5,L[2]-20,L[3]-10);else cabe(x,camp,L[0]+L[2]/2,L[1]+L[3]/2,L[2]-20,50,{cor:tl})}
 {const L=LAD.no,cl=e===2||e===3,ombro=e===2||e===3||e>=7?'#ffffff':e===4||e===5||e===6?k.escura:'#ffffff';cabe(x,nome,L[0]+L[2]/2,L[1]+L[3]/2,L[2]-28,L[3]*.66,{cor:e===9?'#ffffff':ombro,k0:.62})}
 {const L=LAD.pe;if(c1)patro(x,c1,cf.i1,L[0]+3,L[1]+3,L[2]-6,L[3]-6);else cabe(x,camp,L[0]+L[2]/2,L[1]+L[3]/2,L[2]-10,46,{cor:tl})}
 {const L=LAD.ma;if(c2)patro(x,c2,cf.p2?cf.i2:cf.i1,L[0]+3,L[1]+4,L[2]-6,L[3]-8);else cabe(x,camp,L[0]+L[2]/2,L[1]+L[3]/2,L[2]-10,46,{cor:tl})}
 {const L=LAD.em;emblema(x,e,L[0]+L[2]/2,L[1]+L[3]/2,L[3]-(e>=7?0:6))}
 if(camp){const L=LAD.ca;cabe(x,camp,L[0]+L[2]/2,L[1]+L[3]/2,L[2]-10,42,{cor:tl})}};

// ---------- pintura no shader ----------
// p = posição de repouso da malha de kart3d.js em metros (x esquerda do piloto, y para cima, z para a frente); material = número da malha (0 carenagem, 9 macacão, 10 luva, 17 casco, 18 viseira…)
// costura = máscara do macacão (D.mask: r faixas, g peças escuras). Chame sempre fora de desvios que dependam do pixel (usa fwidth).
// Letras e emblemas: defina antes EK_AD(uv,dx,dy) devolvendo a folha de adesivos do kart (rgb linear puro, a); sem ela saem só as cores.
const lad=L=>`vec4(${[(L[0]+2)/FW,(L[1]+2)/FH,(L[2]-4)/FW,(L[3]-4)/FH].map(v=>v.toFixed(6)).join(',')})`;
const GLSL=`
uniform highp sampler2D uKit;
struct EK{vec3 c;float m;float r;float v;};
vec4 ekT(int c,int e){return texelFetch(uKit,ivec2(c,e),0);}
float ekI(float d,float f){return clamp(.5-d/f,0.,1.);}
float ekF(float x,float a,float b,float f){return clamp((min(x+f*.5,b)-max(x-f*.5,a))/f,0.,1.);}
void ekM(inout EK k,vec4 t,float r,float a){k.c=mix(k.c,t.rgb,a);k.m=mix(k.m,t.a,a);k.r=mix(k.r,r,a);}
// carbono: trama 2x2 (some na média quando a célula fica menor que o pixel)
float ekCarb(vec2 q,float f){const float c=.0075;vec2 i=floor(q/c),u=fract(q/c);float t=mod(i.x+i.y*2.,4.)<2.?sin(u.x*3.1416):sin(u.y*3.1416)*.45;return mix(.35+t*.9,.85,smoothstep(.25,.8,f/c));}
void ekCarbono(inout EK k,vec3 base,vec2 q,float f,float a){float t=ekCarb(q,f);k.c=mix(k.c,base*.35+vec3(.034,.036,.04)*t,a);k.m=mix(k.m,.25,a);k.r=mix(k.r,.34,a);}
// facetas: malha de triângulos com tons sorteados · setas: chevrons repetidos
float ekFac(vec2 q,float c,float f){q/=c;vec2 a=vec2(q.x-q.y*.577,q.y*1.155),i=floor(a),u=fract(a);float s=step(u.x+u.y,1.),h=fract(sin(dot(i+s*.37,vec2(12.99,78.23)))*4375.5);return mix(h*2.-1.,0.,smoothstep(.25,.9,f/c));}
float ekSet(float u,float w,float c,float f){float t=abs(fract((u+abs(w))/c)-.5)*2.;return mix(smoothstep(.5-f/c*2.,.5+f/c*2.,t)*2.-1.,0.,smoothstep(.3,.8,f/c));}
// retícula: pontos que encolhem com g (0 a 1)
float ekRet(vec2 q,float c,float g,float f){vec2 u=(fract(vec2(q.x+q.y,q.x-q.y)/c)-.5);return ekI(length(u)*c-g*c*.72,f)*mix(1.,.0,smoothstep(.5,1.4,f/c));}

void ekCar(inout EK k,vec3 p,vec3 w,int e,vec4 A,vec4 B,vec4 X,vec4 L,vec4 q){float ax=abs(p.x),y=p.y,z=p.z,rx=q.z;
 bool pod=ax>.39&&z<.3&&z>-.47,tras=z<-.66;float f=w.y+w.z*.4,pat=0.,sh=1e3,di=1e3;vec2 g=pod?vec2(z,y+ax*.9):tras?vec2(p.x,y):vec2(p.x,z*.9+y*.45);float fg=pod?w.z+w.y:w.x+w.z;
 if(pod)sh=y-((e<4?.108:.088)+(e==9?-.004+.030*smoothstep(.17,-.36,z):e>3?.075*smoothstep(.12,-.36,z):0.));else if(tras)sh=y-.1;else sh=y-(z>.55?.098+.05*smoothstep(.2,.5,ax):0.);
 if(e==5)pat=ekSet(pod?z:tras?ax:-z*.9,pod?(y-.16)*.9:tras?0.:ax*.8,.075,fg)*.13;
 else if(e==6)pat=ekFac(g,.085,fg)*.24;else if(e==7)pat=ekFac(g,.11,fg)*.12;else if(e==8)pat=ekSet(pod?z:tras?ax:-z*.9,pod?(y-.16)*.9:tras?0.:ax*.8,.11,fg)*.08;
 k.c*=1.+pat;
 // corte diagonal na lateral, pontas do bico e do para-choque
 if(pod)di=z+.9*(y-.16)+.20;else if(tras)di=.36-ax;else di=.37-ax-(z-.62)*.45+(z<.55?1.:0.);
 float fd=w.x+w.y+w.z;
 if(e==1){if(pod)ekM(k,B,q.x,ekF(y,.092,.106,w.y));else if(!tras)ekM(k,B,q.x,ekF(p.x,-.045,.045,w.x));else ekM(k,B,q.x,ekF(y,.092,.106,w.y));}
 if(e==2&&pod)ekM(k,B,q.x,ekF(di,-.012,.030,fd));if(e==2&&!pod&&!tras)ekM(k,B,q.x,ekF(ax,.0,.045,w.x));
 if(e>=3&&e<9){vec4 T=e==3?L:B;if(!pod||e>3)ekM(k,T,q.x,ekI(di,fd));if(e>=6&&!tras){ekM(k,T,q.x,ekF(di,.03,.052,fd));}if(e>=7)ekM(k,X,rx,ekF(di,e==8?.0:.004,e==8?.03:.016,fd));}
 if(e==9){ // onda dourada: atravessa o bico, sobe pelo painel e fecha a lateral atrás da placa; a borda se desfaz em retícula; fio branco
  float d=pod?z+.9*(y-.16)+.20:tras?.30-ax:z<.55?(.150-.25*(.6-z))-ax:(.245-.32*(z-.60))-ax;
  float ret=ekRet(g,.017,clamp(1.-d/(pod?.10:.075),0.,1.)*.85,fg);ekM(k,B,rx,max(ekI(d,fd),ret*step(0.,d)));ekM(k,X,q.x,ekF(d,-.020,-.010,fd));
  if(pod)ekM(k,B,rx,ekF(y,.05,.088+.05*smoothstep(.17,-.36,z),f));}
 // saia
 if(e>=2){float a=ekI(sh,f);if(e>=7)ekCarbono(k,L.rgb,pod?vec2(z,y):vec2(p.x,y+z),fg*.6,a);else ekM(k,L,.42,a);if(e>=3&&!(tras&&e<4))ekM(k,X,rx,ekF(sh,-.001,e>=8?.009:.007,f));if(e==8||e==6)ekM(k,e==6?B:X,rx,ekF(sh,.014,.018,f));}
}
void ekCap(inout EK k,vec3 h,vec3 w,int e,vec4 B,vec4 X,vec4 L,vec4 q){float ax=abs(h.x),fx=w.x,fs=w.y+w.z*.3,rx=q.z,s=h.y-(.088+.26*h.z),pat=0.;vec2 g=vec2(h.z,h.y+ax*.4);float fg=w.y+w.z;
 if(e==5)pat=ekSet(-h.z,h.y*.9-.13,.05,fg)*.12;else if(e==6)pat=ekFac(g,.05,fg)*.26;else if(e==7)pat=ekFac(g,.065,fg)*.13;else if(e==8)pat=ekSet(-h.z,h.y*.9-.13,.07,fg)*.08;k.c*=1.+pat;
 float rp=q.x*.8;
 // asa lateral (Grão-Mestre) e flecha (Desafiante)
 if(e==8){float d=max(.052-ax,abs(h.y-(.178+.30*h.z))-.036*clamp((.085-h.z)/.22,0.,1.));float a=ekI(d,fg);ekM(k,B,rp,a);ekM(k,X,rx,ekF(d,-.006,0.,fg));}
 if(e==9){float d=max(.046-ax,h.y-(.150-.55*h.z));d=max(d,-(h.y-(.095+.12*h.z)));float r=ekRet(g,.011,clamp(1.-d/.05,0.,1.)*.9,fg);ekM(k,B,rx,max(ekI(d,fg),d>0.&&ax>.05?r:0.));ekM(k,X,rp,ekF(d,-.011,-.005,fg));}
 // queixo
 if(e>=2){float a=ekI(s,fs);if(e==9)ekM(k,B,rx,a);else if(e==8)ekCarbono(k,L.rgb,vec2(h.z+h.x,h.y),fg*.6,a);else ekM(k,L,.38,a);if(e<9)k.v=mix(k.v,.35,a);if(e>=3)ekM(k,e==9?X:X,rx,ekF(s,-.002,.004,fs));if(e>=4)ekM(k,e>=7?X:B,rx,ekF(s,.010,e>=6?.017:.015,fs));if(e>=6)ekM(k,B,rp,ekF(s,.022,.026,fs));}
 // faixas do alto
 if(e>=1){float a=0.;if(e<4)a=ekF(ax,-1.,.019,fx);else if(e==4)a=max(ekF(ax,-1.,.017,fx),ekF(ax,.026,.031,fx));else if(e<9)a=max(ekF(ax,-1.,.008,fx),ekF(ax,.016,.028,fx));else a=ekF(ax,-1.,.024,fx);ekM(k,B,e==9?rx:rp,a);
  if(e==3)ekM(k,X,rx,ekF(ax,.025,.029,fx));if(e>=7&&e<9)ekM(k,X,rx,ekF(ax,.034,.039,fx));if(e==9){ekM(k,X,rp,ekF(ax,.030,.034,fx));ekM(k,L,rp,ekF(ax,-1.,.004,fx));}}
}
void ekSuit(inout EK k,vec3 p,vec3 w,int e,vec3 ms,vec4 A,vec4 B,vec4 X,vec4 L,vec4 q){float ax=abs(p.x),T=p.y*.857-p.z*.515,fT=w.y*.86+w.z*.52+1e-5,fa=w.x+w.y+w.z;vec3 a=vec3(ax,p.yz);
 // braço: t1 do ombro ao cotovelo, t2 do cotovelo ao punho (0 a 1); perna: só frente e coxas
 bool bra=(ax>.205&&p.y>.44)||(p.z>-.12&&p.y>.47),per=!bra&&(p.z>-.10||p.y<.30);float t1=dot(a-vec3(.1902,.6541,-.3464),vec3(1.739,-2.242,2.656)),t2=dot(a-vec3(.3052,.5059,-.1708),vec3(-1.154,1.074,3.067));
 float f1=(w.x*1.7+w.y*2.2+w.z*2.7)*.6,f2=(w.x*1.2+w.y*1.1+w.z*3.1)*.6;
 float yo=(e>=8?.70:.735)+(bra?0.:.30*max(.10-ax,0.));bool cor=!bra&&!per;vec4 Y=e==2||e==3?L:e==4||e==5||e==6?B:L;
 float s=yo-T;if(bra)s=max(s,t1-.30);
 float m1=smoothstep(.35,.65,ms.r),m2=smoothstep(.35,.65,ms.g);
 vec4 F=e==0?B:e==9?vec4(B.rgb,.55):e==2?vec4(B.rgb,0.):B;ekM(k,vec4(F.rgb*(e==9?1.:.92),F.a),e==9?.45:.82,m1);
 if(e>=2&&!per){float o=ekI(s,fT);if(e==8){ekM(k,vec4(L.rgb,0.),.7,o);k.c*=1.+o*(ekCarb(vec2(p.x,p.z+p.y),fa*.6)-.85)*.9;}else ekM(k,vec4(Y.rgb*.9,0.),.82,o);
  if(e==5)k.c*=1.-o*.22*max(0.,ekSet(T,ax*.6,.045,fa));if(e==6)k.c*=1.-o*.2*(ekFac(vec2(p.x,T),.05,fa)*.5+.5);
  if(e>=3)ekM(k,vec4(X.rgb*(e==9?.95:.9),X.a*.6),.45,ekF(s,e>=7?-.002:0.,e>=7?.010:.007,fT));if(e>=8)ekM(k,vec4(e==9?B.rgb:B.rgb,e==9?.6:0.),.5,ekF(s,.017,e==9?.032:.022,fT));}
 // flanco dourado do Desafiante: abre do cinto para o ombro, com fio branco
 if(e==9&&cor&&p.z>-.36){float d=(.075+.55*max(T-.40,0.)-.0)-ax;d=max(d,s<0.?1.:-1.);ekM(k,vec4(B.rgb,.55),.45,ekI(d,fa));ekM(k,vec4(X.rgb,0.),.7,ekF(d,.008,.015,fa));}
 if(cor&&e>=3){ekM(k,vec4(L.rgb,.1),.6,ekF(T,.372,.408,fT));ekM(k,vec4(X.rgb*.9,X.a*.7),.42,ekF(T,.408,.413,fT)+ekF(T,.367,.372,fT));if(p.z>-.33)ekM(k,vec4(X.rgb*.9,X.a*.7),.35,ekF(ax,-1.,.022,w.x)*ekF(T,.378,.402,fT));}
 // punhos e canelas
 if(e>=2&&bra){float r=ekF(t2,.80,9.,f2);ekM(k,vec4((e==2||e==3||e>=7?L.rgb:B.rgb)*.92,0.),.82,r);if(e>=3)ekM(k,vec4(X.rgb*.9,X.a*.6),.45,ekF(t2,.765,.80,f2));if(e>=6)ekM(k,vec4(B.rgb,e==9?.55:0.),.6,ekF(t2,.69,.735,f2));}
 if(per&&e>=4){float z=p.z;ekM(k,vec4(L.rgb,0.),.82,ekF(z,.47,9.,w.z));ekM(k,vec4(X.rgb*.9,X.a*.6),.45,ekF(z,.458,.47,w.z));if(e>=8)ekM(k,vec4(B.rgb,e==9?.55:0.),.6,ekF(z,.425,.446,w.z));}
 k.c=mix(k.c,e>=7?X.rgb*.8:vec3(.012,.012,.014),m2);k.m*=.55; // fio metálico é tecido: brilha menos que tinta
}
// material e adesivos num passo só. Devolve cor linear, metal, aspereza e verniz (0 a 1)
EK ekPinta(int mt,vec3 p,int e,vec3 costura){vec3 w=fwidth(p)+1e-6,dx=dFdx(p),dy=dFdy(p);vec4 A=ekT(0,e),B=ekT(1,e),X=ekT(2,e),L=ekT(3,e),q=ekT(8,e);EK k=EK(A.rgb,A.a,q.x,q.y);vec2 u=vec2(-1.),ex=vec2(0.),ey=vec2(0.);vec4 r=vec4(0.);float ax=abs(p.x),luzA=1.;
 if(mt==0)ekCar(k,p,w,e,A,B,X,L,q);
 else if(mt==1){k=EK(e<2?A.rgb:B.rgb,B.a,q.x,q.y);}
 else if(mt==5){vec4 t=ekT(6,e);k=EK(t.rgb,t.a,.36-.012*float(e),0.);}
 else if(mt==4){vec4 t=ekT(7,e);k=EK(t.rgb,t.a,e==6?.4:.36,e>5?.5:0.);}
 else if(mt==9){k=EK(A.rgb*(e==0?.95:e==9?.95:.86),0.,.82,0.);ekSuit(k,p,w,e,costura,A,B,X,L,q);
  float sg=p.x>0.?1.:-1.;
  if(p.z<-.36&&ax<.15&&p.y>.66){u=vec2((.15-p.x)/.3,(.737-p.y)/.066);ex=vec2(-dx.x/.3,-dx.y/.066);ey=vec2(-dy.x/.3,-dy.y/.066);r=${lad(LAD.no)};}
  else if(ax>.215&&p.z<-.215&&e>=1){vec2 s=vec2(.055,.050);u=vec2(.5-sg*(p.z+.300)/s.x,.5-(p.y-.628)/s.y);ex=vec2(-sg*dx.z/s.x,-dx.y/s.y);ey=vec2(-sg*dy.z/s.x,-dy.y/s.y);r=${lad(LAD.em)};}
  else if(ax>.225&&p.z>-.17&&p.z<.02&&e>=6){vec2 s=vec2(.128,.040);float a=p.z+.080,b=p.y-.540;u=vec2(.5-sg*(a*.944+b*.330)/s.x,.5-(b*.944-a*.330)/s.y);
   ex=vec2(-sg*(dx.z*.944+dx.y*.330)/s.x,-(dx.y*.944-dx.z*.330)/s.y);ey=vec2(-sg*(dy.z*.944+dy.y*.330)/s.x,-(dy.y*.944-dy.z*.330)/s.y);r=${lad(LAD.ma)};}
  else if(ax<.2&&p.z>-.335&&p.z<-.10&&p.y>.42){float T=p.y*.857-p.z*.515,dTx=dx.y*.857-dx.z*.515,dTy=dy.y*.857-dy.z*.515;vec2 s,o;
   if(e>=5&&T>.61){s=vec2(.170,.049);o=vec2(0.,.668);r=${lad(LAD.pe)};}else if(e>=1&&e<5){s=vec2(.050,.045);o=vec2(.085,.655);r=${lad(LAD.em)};}else if(e>=5&&p.x>.0&&T>.5){s=vec2(.050,.045);o=vec2(.085,.555);r=${lad(LAD.em)};}else{s=vec2(.15,.036);o=vec2(e>=7?0.:9.,.47);r=${lad(LAD.ca)};}
   u=vec2((p.x-o.x)/s.x+.5,.5-(T-o.y)/s.y);ex=vec2(dx.x/s.x,-dTx/s.y);ey=vec2(dy.x/s.x,-dTy/s.y);}
  else if(e>=8&&p.z>.03&&p.z<.27&&p.y>.33&&p.y<.50){vec2 s=vec2(.20,.054);float v=ax-(.125+.12*(p.z-.05)),dvx=(sg*dx.x-.12*dx.z),dvy=(sg*dy.x-.12*dy.z);u=vec2(.5-sg*(p.z-.15)/s.x,.5-v/s.y);ex=vec2(-sg*dx.z/s.x,-dvx/s.y);ey=vec2(-sg*dy.z/s.x,-dvy/s.y);r=${lad(LAD.pe)};}}
 else if(mt==10){vec4 g=ekT(5,e);k=EK(g.rgb,0.,.7,0.);float f=w.z,pu=p.z-.022;bool c2=e==4||e==5||e==6;if(e==6)k.c*=1.-.2*(ekFac(p.xz,.022,w.x+w.z)*.5+.5);if(e==8)ekCarbono(k,g.rgb,p.xz,(w.x+w.z)*.6,1.);
  if(e>=1)ekM(k,vec4((c2?A.rgb:e==1?A.rgb:e==2?A.rgb:e==3?A.rgb:e==9?B.rgb:A.rgb)*.9,e==9?.55:0.),e==9?.45:.7,ekI(pu,f));if(e>=3)ekM(k,vec4(X.rgb*.9,X.a*.6),.42,ekF(pu,0.,.006,f));if(e>=7)ekM(k,vec4(e==9?X.rgb:B.rgb,0.),.6,ekF(pu,.012,.017,f));if(e>=2)ekM(k,vec4((e==5?B.rgb:e==9?B.rgb:A.rgb)*.9,e==9?.5:0.),.6,ekF(p.z,.066,.079,f));}
 else if(mt==11){k=EK(e<4?vec3(.013):e<7?B.rgb*.8:L.rgb,0.,.5,0.);if(e>=1)ekM(k,vec4((e<4?A.rgb:X.rgb)*.85,e<4?0.:X.a*.6),.45,ekF(p.y,.20,.216,w.y));}
 else if(mt==12){k=EK(e<3?vec3(.012):e<7?L.rgb*.8:X.rgb*.7,0.,.85,0.);}
 else if(mt==17){vec3 c=vec3(0.,.7431,-.366);k=EK(A.rgb*(e==0?.40:1.),e==0?.1:min(A.a*1.35,.85),q.x*.8,e==0?.25:1.);ekCap(k,(p-c)/1.12,w/1.12,e,B,X,L,q);
  if(e>=7&&ax>.05&&p.z<-.33&&p.y>.86){float sg=p.x>0.?1.:-1.;u=vec2(.5-sg*(p.z+.425)/.066,.5-(p.y-.925)/.060);ex=vec2(-sg*dx.z/.066,-dx.y/.060);ey=vec2(-sg*dy.z/.066,-dy.y/.060);r=${lad(LAD.em)};}}
 else if(mt==18){vec4 t=ekT(4,e);float y=(p.y-.7431)/1.12;k=EK(t.rgb*(.55+.9*smoothstep(.10,.18,y)),max(t.a,.55),q.w+.03,.6);ekM(k,e<1?vec4(k.c,k.m):e>=7?L:e==3||e==2?L:B,.35,(e<2?0.:1.)*ekI(.172-y,w.y));}
#ifdef EK_AD
 if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 t=EK_AD(r.xy+u*r.zw,ex*r.zw,ey*r.zw);k.c=mix(k.c,t.rgb*(mt==9?.92:1.),t.a);k.m*=1.-t.a;}
#endif
 return k;}
`;
window.ELOKIT={v:1,materiais:[0,1,4,5,9,10,11,12,17,18],elos,tabela:{dados:TB,w:NC,h:10},GLSL,FW,FH,LAD,folha,emblema,uvAdesivos,placa,cabe,claro};
})();
