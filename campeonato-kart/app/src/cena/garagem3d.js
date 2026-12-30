// Garagem 3D: o piloto de pé ao lado do kart dele, num box de kartódromo à noite (tema 'box') ou num estúdio amarelo (tema 'estudio').
// 11 a 12 chamadas de desenho (4 paredes, piso, móveis, nome do elo na parede, kart, adesivos, piloto, luz das lâmpadas), ~32 mil triângulos, sem sombra real nem pós-processamento:
// as sombras de contato estão pintadas no piso (kart e piloto não saem do lugar; quem anda é a câmera).
// A tela (garagem.js) manda: foco('tudo'|'piloto'|'kart'|'capacete'), arrasta/solta/zoom, pinta(G) para trocar de piloto sem refazer a cena, area() com a faixa livre da tela.
import{fazPose}from'./boneco.js';
import{conjunto,cabe,KX,KZ,KY,PX,PZ,PY,ESC}from'./conjunto.js';
import{telaTex,sua,lerp}from'./tres.js';
import{NOMES,tomDe}from'./kit.js';

const AM='#ffd500',FE='italic 900 ',FF='px "b-ec","Arial Narrow",sans-serif',FS='px "b-s",sans-serif';
export const TEMAS_G=[['box','Box à noite'],['estudio','Estúdio']];
const LX=5.2,LZ0=-4.4,LZ1=5.2,ALT=5.6,PISOZ=.2; // meia largura do box, fundo, frente e altura das paredes

// ───── pose de box: de pé, peso numa perna, um braço solto e a mão do outro na cintura, cabeça para a câmera
const perna=(c,p,f,a=0)=>({coxaE:[c,0,.02+a],pernaE:[p,0,0],peE:[f,0,0],coxaD:[c,0,-.02+a],pernaD:[p,0,0],peD:[f,0,0]});
const POSES={
  box:{bacia:[.36,0,.03],coluna:[.02,.04,-.02],peito:[-.07,.06,-.02],cabeca:[-.3,.1,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.2,-.96,.03]},antE:{dir:[.1,-.93,.32]},bracoD:{dir:[-.52,-.8,-.22]},antD:{dir:[.5,-.5,.62]}},
  solto:{bacia:[.36,0,0],coluna:[.02,0,0],peito:[-.06,0,0],cabeca:[-.30,0,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.17,-.97,.04]},antE:{dir:[.09,-.93,.30]},bracoD:{dir:[-.17,-.97,.04]},antD:{dir:[-.09,-.93,.30]}}};

// ───── desenhos em canvas
const listras=(x,w,h,a='rgba(255,213,0,.06)',b='rgba(255,255,255,.022)',n=9)=>{x.save();x.transform(1,0,-.2126,1,0,0);for(let i=-1;i<n*2+2;i++){x.fillStyle=i%2?a:b;x.fillRect(i*w/n/2+h*.2126,0,w/n/4,h)}x.restore()};
// faixa de chão de fábrica (amarelo e preto) em 12°
const zebra=(x,X,Y,W,H,p=H*1.1)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle='#0b0c0e';x.fillRect(X,Y,W,H);x.fillStyle=AM;for(let i=-2;i<W/p+2;i++){x.beginPath();x.moveTo(X+i*p,Y+H);x.lineTo(X+i*p+p*.5,Y+H);x.lineTo(X+i*p+p*.5+H*.9,Y);x.lineTo(X+i*p+H*.9,Y);x.fill()}x.restore()};
// parede do fundo: painel escuro, nome na tarja, fita de luz (o nome do elo é uma placa à parte: ver escritoElo)
const paredeFundo=(x,w,h,G,est)=>{const m=h/ALT; // px por metro
  if(est){let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b99400');g.addColorStop(.45,'#ffd500');g.addColorStop(1,'#ffe04a');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.save();x.transform(1,0,-.2126,1,0,0);for(let i=0;i<30;i++){x.fillStyle=i%5===2?'rgba(0,0,0,.84)':i%2?'rgba(0,0,0,.06)':'rgba(255,255,255,.1)';x.fillRect(i*w/24+h*.1,0,i%5===2?w/70:w/48,h)}x.restore()}
  else{x.fillStyle='#0d0e11';x.fillRect(0,0,w,h);listras(x,w,h);
    // painéis de chapa: juntas a cada 1,3 m
    x.fillStyle='rgba(0,0,0,.35)';for(let i=1;i<8;i++)x.fillRect(Math.round(i*w/8)-1,0,2,h);x.fillStyle='rgba(255,255,255,.035)';for(let i=1;i<8;i++)x.fillRect(Math.round(i*w/8)+1,0,1,h)}
  if(!est){ // tarja do nome no alto e fita de luz
    const ty=h-4.72*m,th=.62*m;x.fillStyle='#000';x.beginPath();x.moveTo(w*.2,ty);x.lineTo(w*.8,ty);x.lineTo(w*.8-th*.2126,ty+th);x.lineTo(w*.2,ty+th);x.fill();x.fillStyle=AM;x.fillRect(w*.2,ty,w*.012,th);
    x.fillStyle='#fff';x.textAlign='left';x.textBaseline='alphabetic';const nm=String(G.nome||'').toUpperCase(),f=cabe(x,nm,th*.98,w*.54);x.fillText(nm,w*.225,ty+th*.5+f*.34);
    let g=x.createLinearGradient(0,h-3.9*m,0,h-2.9*m);g.addColorStop(0,'rgba(255,225,120,.0)');g.addColorStop(.12,'rgba(255,225,120,.16)');g.addColorStop(1,'rgba(255,213,0,0)');x.fillStyle=g;x.fillRect(0,h-3.9*m,w,1*m);
    x.fillStyle='#ffe9a0';x.fillRect(0,h-3.8*m,w,Math.max(2,.03*m));
    // escurece em cima e embaixo; rodapé zebrado
    g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.72)');g.addColorStop(.3,'rgba(0,0,0,.1)');g.addColorStop(.78,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(0,0,w,h);zebra(x,0,h-.15*m,w,.15*m)}
  else{const g=x.createLinearGradient(0,h-.7*m,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,h-.7*m,w,.7*m)}};
// nome do elo pintado na parede, num canvas de 512 x 256: "ELO" pequeno e o nome embaixo. Devolve a caixa do escrito em px {w, h}. Na cor do elo no box, preto no estúdio.
export const ALG=.66; // altura da maiúscula, em frações do corpo da letra dos títulos
export const escritoElo=(x,nome,tom,est)=>{x.clearRect(0,0,512,256);const t=String(nome).toUpperCase();x.textAlign='left';x.textBaseline='alphabetic';const f=cabe(x,t,190,480),w=x.measureText(t).width,h=f*ALG,p=h*.3,tot=h+p*1.62,X=256-w/2,yb=128+tot/2;
  x.fillStyle=est?'rgba(0,0,0,.9)':tom;x.fillText(t,X,yb);if(!est){x.save();x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,yb-h,0,yb);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.1)');g.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g;x.fillRect(0,0,512,256);x.restore()}
  x.font=FE+p/ALG+FF;x.fillStyle=est?'rgba(0,0,0,.75)':'#ffffff';x.fillText('ELO',X+h*.21+p*.1,yb-h-p*.62);return{w,h:tot}};
// paredes de lado: letreiro em estêncil e prateleira de pneus pintada
const paredeLado=(x,w,h,G,est,txt)=>{const m=h/ALT;if(est){let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b99400');g.addColorStop(.45,'#ffd500');g.addColorStop(1,'#ffe04a');x.fillStyle=g;x.fillRect(0,0,w,h);x.save();x.transform(1,0,-.2126,1,0,0);for(let i=0;i<26;i++){x.fillStyle=i%2?'rgba(0,0,0,.06)':'rgba(255,255,255,.1)';x.fillRect(i*w/20+h*.1,0,w/40,h)}x.restore();
    const g2=x.createLinearGradient(0,h-.7*m,0,h);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g2;x.fillRect(0,h-.7*m,w,.7*m);return}
  x.fillStyle='#0c0d10';x.fillRect(0,0,w,h);listras(x,w,h,'rgba(255,213,0,.045)');x.fillStyle='rgba(0,0,0,.35)';for(let i=1;i<7;i++)x.fillRect(Math.round(i*w/7)-1,0,2,h);
  // letreiro
  x.save();x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='rgba(255,255,255,.16)';const f=cabe(x,txt,1.5*m,w*.7);x.fillText(txt,w*.5,h-1.9*m+f*.34);x.restore();
  x.fillStyle=AM;x.fillRect(w*.15,h-1.05*m,w*.7,Math.max(2,.035*m));
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.35,'rgba(0,0,0,.15)');g.addColorStop(.8,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(0,0,w,h);zebra(x,0,h-.15*m,w,.15*m)};
// frente do box: a porta aberta para a pista à noite
const paredeFrente=(x,w,h,est)=>{const m=h/ALT;if(est){paredeLado(x,w,h,null,1);return}
  let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#04060d');g.addColorStop(.5,'#0a1124');g.addColorStop(.82,'#141b30');g.addColorStop(1,'#1c1e2a');x.fillStyle=g;x.fillRect(0,0,w,h);
  let s=4321;const rn=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<110;i++){x.globalAlpha=.25+rn()*.6;x.fillStyle='#dfe8ff';const r=rn()<.1?1.4:.8;x.fillRect(rn()*w,rn()*h*.7,r,r)}x.globalAlpha=1;
  const hz=h-.55*m;x.fillStyle='#03040a';x.beginPath();x.moveTo(0,h);x.lineTo(0,hz);for(let i=0;i<=48;i++)x.lineTo(i/48*w,hz-8-rn()*16-(i%7===3?9:0));x.lineTo(w,h);x.fill();
  for(const[px,ph]of[[.14,1.9],[.3,2.3],[.5,2],[.7,2.3],[.86,1.9]]){const X=px*w,Y=hz-ph*m*.55;x.fillStyle='#0a0c12';x.fillRect(X-1,Y,2,ph*m*.55);g=x.createRadialGradient(X,Y,0,X,Y,40);g.addColorStop(0,'rgba(240,246,255,.95)');g.addColorStop(.14,'rgba(190,214,255,.5)');g.addColorStop(.5,'rgba(120,160,255,.1)');g.addColorStop(1,'rgba(120,160,255,0)');x.fillStyle=g;x.fillRect(X-40,Y-40,80,80)}
  // asfalto do pit e mureta
  x.fillStyle='#101216';x.fillRect(0,hz+.2*m,w,h);zebra(x,0,hz+.08*m,w,.14*m);
  // moldura da porta: colunas e caixa do portão de enrolar
  x.fillStyle='#0b0c0f';x.fillRect(0,0,w*.085,h);x.fillRect(w*.915,0,w*.085,h);x.fillRect(0,0,w,h-4.3*m);x.fillStyle='#17181c';x.fillRect(0,h-4.3*m,w,.5*m);x.fillStyle=AM;x.fillRect(w*.085,h-3.8*m,w*.83,Math.max(2,.04*m))};
// piso: resina escura, poças de luz, vaga pintada no rumo do kart, sombras de contato do kart e do piloto
const piso=(x,w,L,G,est)=>{const c=w/2,m=w/L,P=(X,Z)=>[c+X*m,c+(Z-PISOZ)*m];
  let g=x.createRadialGradient(c,c,m*.3,c,c,w*.62);if(est){g.addColorStop(0,'#77735f');g.addColorStop(.45,'#4a483e');g.addColorStop(1,'#232323')}else{g.addColorStop(0,'#30323a');g.addColorStop(.4,'#1c1e24');g.addColorStop(1,'#0d0e11')}x.fillStyle=g;x.fillRect(0,0,w,w);
  // placas do piso
  x.fillStyle=est?'rgba(0,0,0,.1)':'rgba(0,0,0,.28)';for(let i=1;i<4;i++){x.fillRect(Math.round(i*w/4),0,2,w);x.fillRect(0,Math.round(i*w/4),w,2)}
  // poças de luz das duas lâmpadas
  for(const z of[-1.2,.9]){const[X,Y]=P(0,z);x.save();x.translate(X,Y);x.scale(1,.42);g=x.createRadialGradient(0,0,0,0,0,m*2.6);g.addColorStop(0,est?'rgba(255,250,235,.2)':'rgba(255,238,200,.15)');g.addColorStop(1,'rgba(255,238,200,0)');x.fillStyle=g;x.fillRect(-m*2.7,-m*2.7,m*5.4,m*5.4);x.restore()}
  // vaga: retângulo no rumo do kart, pintada no chão
  x.save();x.translate(...P(KX,KZ));x.rotate(-KY);const a=1.05*m,b=1.55*m,lw=.07*m;x.strokeStyle=est?'#111':AM;x.lineWidth=lw;x.globalAlpha=est?.75:.9;
  x.beginPath();x.moveTo(-a,b*.55);x.lineTo(-a,b);x.lineTo(a,b);x.lineTo(a,b*.55);x.moveTo(-a,-b*.55);x.lineTo(-a,-b);x.lineTo(a,-b);x.lineTo(a,-b*.55);x.stroke();
  x.globalAlpha=1;x.restore();
  // sombras de contato: kart (mancha + quatro pneus) e piloto
  x.save();x.translate(...P(KX,KZ));x.rotate(-KY);x.filter=`blur(${Math.round(m*.11)}px)`;x.fillStyle='rgba(0,0,0,.62)';x.beginPath();x.roundRect(-.5*m*ESC,-.9*m*ESC,1*m*ESC,1.8*m*ESC,m*.16);x.fill();
  x.filter=`blur(${Math.round(m*.045)}px)`;x.fillStyle='rgba(0,0,0,.8)';for(const[px,pz,pw,pl]of[[.5,.45,.14,.28],[-.5,.45,.14,.28],[.53,-.58,.2,.3],[-.53,-.58,.2,.3]]){x.beginPath();x.roundRect((px-pw/2)*m*ESC,(pz-pl/2)*m*ESC,pw*m*ESC,pl*m*ESC,m*.03);x.fill()}x.restore();
  x.save();x.translate(...P(PX,PZ));x.scale(1,.7);x.filter=`blur(${Math.round(m*.07)}px)`;g=x.createRadialGradient(0,0,0,0,0,m*.42);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(.6,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,m*.42,0,7);x.fill();x.restore();x.filter='none';
  // borda some no piso de fora
  g=x.createRadialGradient(c,c,w*.36,c,c,w*.5);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,est?'#232323':'#0d0e11');x.fillStyle=g;x.fillRect(0,0,w,w)};
// reflexo do box (mapa esférico): lâmpadas compridas em cima, contra amarelo de um lado e frio do outro
const reflexoBox=(T3,est)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  let g=x.createLinearGradient(0,0,0,256);if(est){g.addColorStop(0,'#5a5a56');g.addColorStop(.4,'#8a7a2c');g.addColorStop(.72,'#3a3414');g.addColorStop(1,'#2a2413')}else{g.addColorStop(0,'#2b303a');g.addColorStop(.45,'#12151b');g.addColorStop(.75,'#090a0d');g.addColorStop(1,'#231e10')}x.fillStyle=g;x.fillRect(0,0,256,256);
  x.filter='blur(5px)';x.fillStyle='#fff';x.beginPath();x.roundRect(40,30,150,13,6);x.fill();x.fillStyle='#fff3d2';x.beginPath();x.roundRect(72,60,120,10,5);x.fill();
  x.filter='blur(12px)';x.fillStyle=est?'#fff6c0':AM;x.beginPath();x.ellipse(244,148,13,66,0,0,7);x.fill();x.fillStyle=est?'#ffffff':'#8fb4ff';x.beginPath();x.ellipse(11,138,12,60,0,0,7);x.fill();
  x.filter='blur(16px)';x.fillStyle=est?'#8a7a30':'#5a4c1c';x.beginPath();x.ellipse(128,250,90,16,0,0,7);x.fill();x.filter='none';
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.generateMipmaps=true;return t};
// G = {nome, kart (número do kart mais usado, ou null), elo (0 a 9 ou null), liso (true = imagem geral do kit: sem patrocinador nem nome na parede)}; o = {tema, calmo, vitrine (true = caixa do perfil: sem entrada, gira só de lado)}
export function cenaGaragem(P,G,o={}){const T3=P.T3,R=P.R,S=P.cena(new T3.Scene()),C=new T3.PerspectiveCamera(36,1,.25,60),EST=o.tema==='estudio';R.setClearColor(EST?0x1b1a14:0x07080a,1);
  const v3=a=>new T3.Vector3(a[0],a[1],a[2]).normalize();
  const LZ=EST?{frente:[[-.3,.72,.6],'#fffaf0',1.55],contraA:[[-.82,.42,-.5],'#fff6d0',1.15],contraB:[[.82,.5,-.45],'#ffe680',1.15],ceu:['#ffeeb0',.6],chao:['#8a7a40',.44]}
    :{frente:[[-.3,.72,.6],'#fff1dc',1.5],contraA:[[-.82,.42,-.5],AM,1.25],contraB:[[.82,.5,-.45],'#b8d0ff',1.15],ceu:['#8792ac',.46],chao:['#6e6238',.32]};
  const tRef=reflexoBox(T3,EST);LZ.ref=tRef;
  // ───── piloto, kart e adesivos (conjunto.js)
  const Q=conjunto(T3,LZ),{UL,B,b,gK,mKart,mAde,da}=Q;S.add(Q.grupo);const pose=fazPose(T3,B.piv,POSES.box);for(let i=0;i<16;i++)b.q[i].copy(pose[i]);B.escreve(b);
  // ───── box: quatro paredes viradas para dentro (de fora a câmera vê através da parede mais próxima) e o piso
  const mb=(t,x={})=>new T3.MeshBasicMaterial({map:t,...x}),PW=LX*2,PD=LZ1-LZ0;
  const cF=document.createElement('canvas');cF.width=1024;cF.height=576;const xF=cF.getContext('2d'),tF=new T3.CanvasTexture(cF);tF.colorSpace=T3.SRGBColorSpace;tF.anisotropy=4;
  const cP=document.createElement('canvas');cP.width=cP.height=1024;const xP=cP.getContext('2d'),tP=new T3.CanvasTexture(cP);tP.colorSpace=T3.SRGBColorSpace;tP.anisotropy=4;
  const parede=(t,w,x,y,z,ry)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,ALT),mb(t));m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m};
  const mFundo=parede(tF,PW,0,ALT/2,LZ0,0);
  const tE=telaTex(T3,768,448,(x,w,h)=>paredeLado(x,w,h,G,EST,'BOX'),{aniso:2}),tD=telaTex(T3,768,448,(x,w,h)=>paredeLado(x,w,h,G,EST,'KART 2027'),{aniso:2}),tFr=telaTex(T3,768,448,(x,w,h)=>paredeFrente(x,w,h,EST),{aniso:2});
  const paredes=[mFundo,parede(tE,PD,-LX,ALT/2,(LZ0+LZ1)/2,Math.PI/2),parede(tD,PD,LX,ALT/2,(LZ0+LZ1)/2,-Math.PI/2),parede(tFr,PW,0,ALT/2,LZ1,Math.PI)];
  // nome do elo: uma placa transparente rente à parede do fundo. O lugar e o tamanho saem da câmera de cada foco (vagaNum), para ele nunca sair cortado pela borda nem pelo cabeçalho
  const ZN=LZ0+.03,cN=document.createElement('canvas');cN.width=512;cN.height=256;const xN=cN.getContext('2d'),tN=new T3.CanvasTexture(cN);tN.colorSpace=T3.SRGBColorSpace;tN.anisotropy=4;
  const mNum=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:tN,transparent:true,depthWrite:false,opacity:0}));mNum.position.set(0,2,ZN);mNum.renderOrder=1;mNum.visible=false;mNum.name='numero';S.add(mNum);let caixaN=null;
  const LP=6.4,mPiso=new T3.Mesh(new T3.PlaneGeometry(LP,LP).rotateX(-Math.PI/2),mb(tP));mPiso.position.set(0,0,PISOZ);S.add(mPiso);
  // ───── móveis numa malha só (cor no vértice, luz já pintada): piso de fora, lâmpadas, pilhas de pneus e carrinho de ferramentas
  {const p=[],c=[],ix=[],k=new T3.Color(),LU=v3([-.3,.75,.55]);
    const junta=(g,cor,emite)=>{const n=p.length/3,a=g.attributes.position,nn=g.attributes.normal;k.set(cor);for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));const d=emite?1:.34+.5*Math.max(0,nn.getX(i)*LU.x+nn.getY(i)*LU.y+nn.getZ(i)*LU.z)+.16*Math.max(0,nn.getY(i));c.push(k.r*d,k.g*d,k.b*d)}const id=g.index;if(id)for(let i=0;i<id.count;i++)ix.push(n+id.getX(i));else for(let i=0;i<a.count;i++)ix.push(n+i);g.dispose()};
    const cx=(w,h,d,x,y,z,cor,em,ry=0)=>junta(new T3.BoxGeometry(w,h,d).rotateY(ry).translate(x,y,z),cor,em);
    // piso de fora (um pouco abaixo do piso pintado)
    junta(new T3.PlaneGeometry(PW,PD).rotateX(-Math.PI/2).translate(0,-.004,(LZ0+LZ1)/2),EST?'#232323':'#0d0e11',1);
    // duas lâmpadas compridas penduradas
    for(const z of[-1.2,.9]){cx(4.2,.05,.16,0,3.42,z,EST?'#ffffff':'#fff3d0',1);cx(4.3,.06,.22,0,3.47,z,'#1a1b1f',1);for(const sx of[-1.6,1.6])cx(.02,ALT-3.5,.02,sx,3.5+(ALT-3.5)/2,z,'#1a1b1f',1)}
    if(!EST){ // pneus empilhados no canto do fundo e carrinho de ferramentas
      const perfil=[[.058,0],[.118,0],[.136,.022],[.136,.168],[.118,.19],[.058,.19]].map(q=>new T3.Vector2(q[0],q[1]));
      for(const[x,z,n]of[[-3.7,-3.5,4],[-3.1,-3.72,3],[-4.25,-2.9,2]])for(let i=0;i<n;i++)junta(new T3.LatheGeometry(perfil,14).rotateY(i*.7).translate(x+(i%2?.012:-.01),i*.192,z),'#2b2c30');
      cx(.86,.74,.46,3.55,.5,-3.7,AM,0,-.25);cx(.9,.05,.5,3.55,.9,-3.7,'#15161a',0,-.25);for(let i=0;i<3;i++)cx(.8,.02,.02,3.55-.06,.33+i*.2,-3.46,'#111',1,-.25);for(const[dx,dz]of[[-.36,-.18],[.36,-.18],[-.36,.18],[.36,.18]])cx(.07,.12,.07,3.55+dx,.06,-3.7+dz,'#0b0b0d',1,-.25)}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new T3.Mesh(g,new T3.MeshBasicMaterial({vertexColors:true}));m.name='moveis';S.add(m)}
  // clarão das lâmpadas (duas placas aditivas)
  const tLuz=telaTex(T3,128,32,(x,w,h)=>{x.translate(w/2,h/2);x.scale(1,h/w);const g=x.createRadialGradient(0,0,0,0,0,w/2);g.addColorStop(0,'rgba(255,240,200,.55)');g.addColorStop(.35,'rgba(255,230,170,.16)');g.addColorStop(1,'rgba(255,230,170,0)');x.fillStyle=g;x.fillRect(-w/2,-w/2,w,w)},{semMip:1});
  const gL=new T3.PlaneGeometry(7,1.6),mLuz=new T3.InstancedMesh(gL,new T3.MeshBasicMaterial({map:tLuz,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide}),2),o3=new T3.Object3D();[-1.2,.9].forEach((z,i)=>{o3.position.set(0,3.4,z);o3.updateMatrix();mLuz.setMatrixAt(i,o3.matrix)});mLuz.renderOrder=3;mLuz.name='clarao';S.add(mLuz);

  // ───── pintura: tudo o que muda com o piloto (kit do elo, nome, placa do kart, parede, piso)
  let Ga=null;
  function pinta(g){Ga=g;Q.veste(g)?.then(()=>{if(P.vivo)acorda()});
    xF.setTransform(1,0,0,1,0,0);paredeFundo(xF,1024,576,g,EST);tF.needsUpdate=true;xN.setTransform(1,0,0,1,0,0);caixaN=g.elo!=null&&!g.liso?escritoElo(xN,NOMES[g.elo],tomDe(g.elo),EST):null;tN.needsUpdate=true;encaixaNum(true);xP.setTransform(1,0,0,1,0,0);xP.filter='none';piso(xP,1024,LP,g,EST);tP.needsUpdate=true;
    suja=true;P.pausa(false)}

  // ───── câmera: gira em volta de um alvo; a distância sai do que tem de caber na faixa livre da tela
  const cab=()=>b.cab||[PX,1.7,PZ];
  const topo=()=>b.topo||1.9,ASP=()=>P.w/P.h;
  const FOCO={tudo:(asp=ASP())=>asp<.85?{alvo:[.1,.84,0],hw:1.36,hh:1.1,yaw:.4,pit:.13}:{alvo:[.14,.78,0],hw:1.66,hh:1.2,yaw:.0,pit:.11},piloto:()=>({alvo:[PX,topo()/2,PZ],hw:.52,hh:topo()/2+.13,yaw:PY+.12,pit:.06}),kart:()=>({alvo:[KX,.34,KZ],hw:1.14,hh:.5,yaw:KY-.42,pit:.2}),capacete:()=>({alvo:[cab()[0],cab()[1]+.02,cab()[2]],hw:.3,hh:.3,yaw:PY+.4,pit:.04})};
  const cam={alvo:[0,.86,0],hw:1.56,hh:1,yaw:0,pit:.12,zoom:1},de={...cam,alvo:[...cam.alvo]},para={...cam,alvo:[...cam.alvo]},livre={t:.0,b:.0,ta:0,ba:0};
  let camT=1,camD=1,foco='tudo',vyaw=0,pega=false,tocou=false,rel=0,suja=true,entra=o.vitrine||o.calmo?1:0,vida=!o.vitrine&&!o.calmo,balanco=o.vitrine&&!o.calmo?1:0,tb=0,tv=0,chegou=!!(o.vitrine||o.calmo);
  const AMP=o.vitrine?.22:.1; // quanto a câmera balança sozinha no foco geral (rad, para cada lado): a vaga do nome conta com isso
  const poeCam=(c,asp,fx=livre)=>{const tf=Math.tan(C.fov*Math.PI/360),f=Math.max(.25,1-fx.t-fx.b),oy=fx.b-fx.t,d=Math.max(.55,Math.max(c.hw/(tf*asp),c.hh/(tf*f))*c.zoom),cy=c.alvo[1]-oy*d*tf,cp=Math.cos(c.pit);
    C.aspect=asp;C.position.set(c.alvo[0]+Math.sin(c.yaw)*cp*d,Math.max(.12,cy+Math.sin(c.pit)*d),c.alvo[2]+Math.cos(c.yaw)*cp*d);C.lookAt(c.alvo[0],cy,c.alvo[2]);C.updateProjectionMatrix();return d};
  const vai=(f,seco)=>{if(!FOCO[f])return;foco=f;const a=FOCO[f]();Object.assign(de,cam,{alvo:[...cam.alvo]});
    // o giro vai pelo caminho mais curto
    let dy=a.yaw-cam.yaw;dy-=Math.round(dy/(Math.PI*2))*Math.PI*2;Object.assign(para,a,{alvo:[...a.alvo],yaw:cam.yaw+dy,zoom:1});camT=seco?1:0;camD=.85;vyaw=0;balanco=0;tv=0;chegou=true;if(seco)Object.assign(cam,para,{alvo:[...para.alvo]});encaixaNum(seco);acorda()};
  const acorda=()=>{suja=true;P.pausa(false)};
  {const a=FOCO.tudo();Object.assign(cam,a,{alvo:[...a.alvo],zoom:1});Object.assign(para,cam,{alvo:[...cam.alvo]});if(!entra){Object.assign(de,cam,{alvo:[...cam.alvo],yaw:cam.yaw-.55,pit:.22,zoom:1.22});camT=0;camD=1.9}}
  const eu=new T3.Euler(),qt=new T3.Quaternion();
  function quadro(dt){rel+=dt;let mexe=false;
    if(entra<1){entra=Math.min(1,entra+dt/.9);const f=entra<.16?.25:entra<.24?.9:entra<.32?.35:lerp(.8,1,sua(.32,1,entra));UL.uLz.value=f;b.luz=f;const k=.3+.7*f;paredes.forEach(m=>m.material.color.setScalar(k));mPiso.material.color.setScalar(k);mLuz.material.opacity=f;mexe=true}
    if(camT>=.7)chegou=true; // o nome do elo na parede acende quando a câmera da entrada está chegando
    if(camT<1){camT=Math.min(1,camT+dt/camD);const k=sua(0,1,camT),ke=1-(1-k)*(1-k);for(const c of['hw','hh','yaw','pit','zoom'])cam[c]=lerp(de[c],para[c],ke);for(let i=0;i<3;i++)cam.alvo[i]=lerp(de.alvo[i],para.alvo[i],ke);mexe=true}
    else if(!pega){if(Math.abs(vyaw)>.004){cam.yaw+=vyaw*dt;vyaw*=Math.exp(-dt*3.2);mexe=true}
      else if(balanco>0&&!tocou){tb+=dt;cam.yaw=FOCO.tudo().yaw+AMP*Math.sin(tb*.5)*sua(0,1.2,tb);if(tb>Math.PI*4/.5){balanco=0;cam.yaw=FOCO.tudo().yaw}mexe=true}
      else if(vida&&!tocou&&foco==='tudo'){tv+=dt;cam.yaw=para.yaw+AMP*Math.sin(tv*.42)*sua(0,2,tv);mexe=true}} // tela cheia: balança devagar em volta do enquadramento (não dá a volta: o nome do elo e o conjunto ficam sempre inteiros)
    if(animaNum(dt))mexe=true;
    const kf=Math.min(1,dt*5);if(Math.abs(livre.ta-livre.t)+Math.abs(livre.ba-livre.b)>.0005){livre.t+=(livre.ta-livre.t)*kf;livre.b+=(livre.ba-livre.b)*kf;mexe=true}
    if(vida){for(let i=0;i<16;i++)b.q[i].copy(pose[i]);eu.set(.012*Math.sin(rel*1.6),.03*Math.sin(rel*.5),0);b.q[1].multiply(qt.setFromEuler(eu));eu.set(.01*Math.sin(rel*.7),.1*Math.sin(rel*.33),0);b.q[3].multiply(qt.setFromEuler(eu));B.escreve(b);mexe=true}
    if(mexe||suja||pega){suja=false;poeCam(cam,P.w/P.h);R.render(S,C)}
    if(!mexe&&!pega)P.pausa(true)}
  // ───── vaga do nome do elo na parede do fundo, vista do foco f num quadro de proporção asp com as faixas fx cobertas: {x0,x1,y0,y1} em metros, ou null (não cabe / foco sem nome)
  const v1=new T3.Vector3(),v2=new T3.Vector3();
  const naParede=(sx,sy)=>{v1.set(sx*2-1,1-sy*2,.5).unproject(C).sub(C.position);if(v1.z>-1e-4)return null;const k=(ZN-C.position.z)/v1.z;return[C.position.x+v1.x*k,C.position.y+v1.y*k]},naTela=(x,y,z)=>{v2.set(x,y,z).project(C);return[v2.x*.5+.5,.5-v2.y*.5]};
  function vagaNum(f,asp,fx){if(f==='capacete')return null;const base={...FOCO[f](asp),zoom:1},amp=f==='tudo'?AMP:0,tf=Math.tan(C.fov*Math.PI/360);
    // uma vaga candidata: na tela, à direita do piloto (no foco do kart, a largura toda) até Rq, de Tq para baixo até o alto do kart (no foco do piloto, a metade de cima da faixa livre)
    const uma=(Tq,Rq)=>{let x0=-1e9,x1=1e9,y0=-1e9,y1=1e9;
      for(const dy of amp?[-amp,0,amp]:[0]){poeCam({...base,yaw:base.yaw+dy},asp,fx);C.updateMatrixWorld(true);
        const pc=naTela(PX,1.2,PZ),dp=C.position.distanceTo(v2.set(PX,1.2,PZ)),L=f==='kart'?.06:pc[0]+.44/(2*dp*tf*asp)+.03,Bm=f==='piloto'?fx.t+.03+.46*(1-fx.t-fx.b):naTela(KX,.76,KZ)[1]-.025;
        if(Rq-L<.08||Bm-Tq<.05)return null;const a=naParede(L,Tq),bq=naParede(Rq,Tq),c=naParede(L,Bm),d=naParede(Rq,Bm);if(!a||!bq||!c||!d)return null;
        x0=Math.max(x0,a[0],c[0]);x1=Math.min(x1,bq[0],d[0]);y1=Math.min(y1,a[1],bq[1]);y0=Math.max(y0,c[1],d[1])}
      x0=Math.max(x0,-LX+.35);x1=Math.min(x1,LX-.35);y0=Math.max(y0,.3);y1=Math.min(y1,3.6);return x1-x0>.3&&y1-y0>.3?{x0,x1,y0,y1}:null}; // 3,6 m = abaixo da fita de luz do box (igual nos dois temas: a imagem 2D é uma só)
    // sem controles por cima da cena: do cabeçalho para baixo. Com os botões de aproximar (fx.tn = até onde descem, fx.xn = onde começam, à direita): ou abaixo deles, ou ao lado; vale a vaga em que o número fica maior
    const Rr=f==='kart'?.94:.935;if(fx.tn==null)return uma(fx.t+.03,Rr);if(fx.xn==null)return uma(fx.tn+.012,Rr); // vitrine: a etiqueta "Garagem" fica no alto; o nome começa abaixo dela
    const A=uma(fx.tn+.012,Rr),Bv=uma(fx.t+.03,Math.min(Rr,(fx.xn??1)-.025)),tam=v=>v?(caixaN?Math.min((v.x1-v.x0)/caixaN.w,(v.y1-v.y0)/caixaN.h):(v.x1-v.x0)*(v.y1-v.y0)):0;return tam(A)>=tam(Bv)?A:Bv}
  // onde a placa fica para caber na vaga: centro, e metros por pixel do desenho; null = some
  const cabeNum=v=>{if(!v||!caixaN)return null;const s=Math.min((v.x1-v.x0)/caixaN.w,(v.y1-v.y0)/caixaN.h,1.5/caixaN.h);return s*caixaN.h<.36?null:{x:(v.x0+v.x1)/2,y:(v.y0+v.y1)/2,s,v}};
  let numA=null,numT=null,numOp=0; // onde está, para onde vai, opacidade
  const poeNum=q=>{numA=q;mNum.visible=!!q;if(q){mNum.position.set(q.x,q.y,ZN);mNum.scale.set(q.s*512,q.s*256,1)}};
  // na vitrine do perfil a vaga é sempre a de um quadro 3:2 (o mais estreito que ela tem): assim o nome cai no mesmo lugar da imagem 2D, que é gerada com essa conta
  const aspVaga=()=>o.vitrine?Math.min(ASP(),1.5):ASP();
  function encaixaNum(seco){const cs={...cam,alvo:[...cam.alvo]};numT=cabeNum(vagaNum(foco,aspVaga(),{t:livre.ta,b:livre.ba,tn:livre.tn,xn:livre.xn}));poeCam(cs,ASP());if(seco||!numA){poeNum(numT);if(seco){numOp=numT&&chegou?1:0;mNum.material.opacity=numOp}}suja=true}
  // some, muda de lugar e volta; na entrada da tela cheia só acende quando a câmera chega
  const igual=(p,q)=>p===q||(!!p&&!!q&&Math.abs(p.x-q.x)+Math.abs(p.y-q.y)<.02&&Math.abs(p.s/q.s-1)<.02);
  function animaNum(dt){const troca=!igual(numA,numT),al=troca||!numT||!chegou?0:1;if(numOp===al&&!troca)return false;numOp+=Math.sign(al-numOp)*Math.min(Math.abs(al-numOp),dt*(al?3.2:6));if(troca&&numOp<=.01){poeNum(numT);numOp=0}mNum.material.opacity=numOp;return true}
  P.aoMedir=()=>{if(Ga){if(foco==='tudo'&&camT>=1&&!tocou){const a=FOCO.tudo();Object.assign(cam,a,{alvo:[...a.alvo]});Object.assign(para,cam,{alvo:[...cam.alvo]})}encaixaNum(true)}acorda()};pinta(G);poeCam(cam,P.w/P.h);
  const comeca=()=>{acorda();P.laco(quadro)};

  // imagem para salvar (w x h px): a cena enquadrada na faixa do meio do cartão; devolve um canvas 2D
  function foto(w,h,fx={t:.2,b:.3}){const lz=UL.uLz.value,bl=b.luz;UL.uLz.value=1;b.luz=1;B.escreve(b);paredes.forEach(m=>m.material.color.setScalar(1));mPiso.material.color.setScalar(1);mLuz.material.opacity=1;
    const na=numA,no=numOp;poeNum(cabeNum(vagaNum('tudo',w/h,fx)));mNum.material.opacity=1;
    R.setPixelRatio(1);R.setSize(w,h,false);poeCam({...FOCO.tudo(w/h),zoom:1},w/h,fx);R.render(S,C);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(R.domElement,0,0,w,h);
    poeNum(na);mNum.material.opacity=no;UL.uLz.value=lz;b.luz=bl;P.w=P.h=0;P.mede();acorda();P.um();return c}
  return{cena:S,camera:C,B,pinta,foco:vai,foto,comeca,texturas:[tP,tF,tN,tE,tD,tFr,tLuz,...Q.texturas].filter(Boolean),get focoAtual(){return foco},get dados(){return Ga},
    // quanto do alto e de baixo da tela está coberto (frações): o assunto é enquadrado no que sobra
    // tn, xn (opcionais) = até onde descem e onde começam, à direita, os controles que ficam por cima da cena (botões de aproximar), em frações da tela: o nome do elo na parede não fica atrás deles
    area(t,bx,seco,tn,xn){tn=tn!=null&&tn>t?Math.min(.6,tn):null;const mu=Math.abs(livre.ta-t)+Math.abs(livre.ba-bx)+Math.abs((livre.tn??-1)-(tn??-1))>.004;livre.tn=tn;livre.xn=tn!=null&&xn>0?xn:null;livre.ta=Math.min(.45,Math.max(0,t));livre.ba=Math.min(.7,Math.max(0,bx));if(seco){livre.t=livre.ta;livre.b=livre.ba}if(mu||seco)encaixaNum(seco);acorda()},
    pega(){pega=true;tocou=true;vyaw=0;balanco=0;if(camT<1){camT=1;Object.assign(para,cam,{alvo:[...cam.alvo]})}acorda()},
    // arrasto em pixels: de lado gira; para cima e para baixo inclina (só na tela cheia)
    arrasta(dx,dy=0){cam.yaw-=dx*.0085;if(dy)cam.pit=Math.min(.7,Math.max(.02,cam.pit+dy*.005));acorda()},
    solta(vpx=0){pega=false;vyaw=Math.max(-5,Math.min(5,-vpx*.0085));acorda()},
    zoom(k,abs){cam.zoom=Math.min(1.45,Math.max(foco==='capacete'?.75:.42,abs?k:cam.zoom*k));para.zoom=cam.zoom;tocou=true;balanco=0;acorda()},
    // para as fotos de teste e para gerar a imagem 2D: câmera exata, sem animação
    fixa(c){tocou=true;balanco=0;vida=false;entra=1;camT=1;chegou=true;UL.uLz.value=1;b.luz=1;for(let i=0;i<16;i++)b.q[i].copy(pose[i]);B.escreve(b);paredes.forEach(m=>m.material.color.setScalar(1));mPiso.material.color.setScalar(1);mLuz.material.opacity=1;if(c)Object.assign(cam,c,c.alvo?{alvo:[...c.alvo]}:{});livre.t=livre.ta;livre.b=livre.ba;encaixaNum(true);acorda();P.um()},
    get cam(){return cam},FOCO,objetos:{paredes,mPiso,mLuz,mNum,mKart,mAde,gK,piloto:B.malha},UL,
    // para gera2d.py (as camadas da imagem 2D saem desta mesma cena): adesivos crus, medidas do box e a vaga do nome do elo na parede (foco geral, quadro de proporção asp)
    dev:{da,NOMES,LX,LZ0,ALT,ZN,ALG,vaga:(asp,fx)=>{const cs={...cam,alvo:[...cam.alvo]},v=vagaNum('tudo',asp,fx);poeCam(cs,ASP());return v}}}}
