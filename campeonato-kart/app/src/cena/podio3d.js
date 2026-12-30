// Cena do pódio à noite: 7 chamadas de desenho (fundo, chão, painel, degraus, pilotos, fachos, confete), sem sombra real nem pós-processamento.
// A tela (podio.js) dirige: vai('abre'|'lista'|'sobe'|'dest'|'fim', k). Aqui moram a câmera, a luz, o pulo dos pilotos e o confete.
import{bonecos,fazPose,mistura}from'./boneco.js';
import{telaTex,sua,lerp}from'./tres.js';
import{folhas,linhaDe}from'./kit.js';
import{skinDe}from'./dono.js';

export const DEGRAU=[{x:0,h:.95},{x:-1.02,h:.66},{x:1.02,h:.46}]; // 1º no meio, 2º à esquerda de quem olha, 3º à direita
const LB=.98,PB=.92,AM='#ffd500',FE='italic 900 ',FF='px "b-ec","Arial Narrow",sans-serif';

// ───── poses (giros em radianos; braços por direção no espaço do piloto: x esquerda dele, y cima, z frente)
const perna=(c,p,f)=>({coxaE:[c,0,.02],pernaE:[p,0,0],peE:[f,0,0],coxaD:[c,0,-.02],pernaD:[p,0,0],peD:[f,0,0]});
const DESC={
  pe:{bacia:[.36,0,0],coluna:[.02,0,0],peito:[-.06,0,0],cabeca:[-.30,0,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.17,-.97,.04]},antE:{dir:[.09,-.93,.30]},bracoD:{dir:[-.17,-.97,.04]},antD:{dir:[-.09,-.93,.30]}},
  agacha:{bacia:[.95,0,0],coluna:[.10,0,0],peito:[.02,0,0],cabeca:[-.62,0,0],...perna(.02,.80,-.52),bracoE:{dir:[.25,-.75,-.55]},antE:{dir:[.15,-.85,.2]},bracoD:{dir:[-.25,-.75,-.55]},antD:{dir:[-.15,-.85,.2]}},
  ar:{bacia:[.55,0,0],coluna:[.02,0,0],peito:[-.08,0,0],cabeca:[-.36,0,0],...perna(.75,.25,-.25),bracoE:{dir:[.55,.55,.45]},antE:{dir:[.3,.9,.25]},bracoD:{dir:[-.55,.55,.45]},antD:{dir:[-.3,.9,.25]}},
  pouso:{bacia:[.62,0,0],coluna:[.06,0,0],peito:[-.02,0,0],cabeca:[-.42,0,0],...perna(.95,-.05,-.25),bracoE:{dir:[.5,-.6,.3]},antE:{dir:[.3,-.3,.8]},bracoD:{dir:[-.5,-.6,.3]},antD:{dir:[-.3,-.3,.8]}},
  v1:{bacia:[.33,0,0],coluna:[-.02,0,0],peito:[-.12,0,0],cabeca:[-.36,0,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.62,.76,.08]},antE:{dir:[.36,.93,.02]},bracoD:{dir:[-.62,.76,.08]},antD:{dir:[-.36,.93,.02]}},
  v2:{bacia:[.35,0,0],coluna:[0,0,0],peito:[-.10,0,0],cabeca:[-.34,0,0],...perna(1.50,-.52,-.10),bracoE:{dir:[.74,.62,.14]},antE:{dir:[.55,.8,.1]},bracoD:{dir:[-.74,.62,.14]},antD:{dir:[-.55,.8,.1]}},
  soco1:{bacia:[.36,0,0],coluna:[.02,.06,0],peito:[-.08,.08,0],cabeca:[-.32,0,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.17,-.97,.04]},antE:{dir:[.09,-.93,.30]},bracoD:{dir:[-.38,.72,.42]},antD:{dir:[-.08,.99,.08]}},
  soco2:{bacia:[.36,0,0],coluna:[.02,.03,0],peito:[-.06,.04,0],cabeca:[-.30,0,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.17,-.97,.04]},antE:{dir:[.09,-.93,.30]},bracoD:{dir:[-.45,.2,.6]},antD:{dir:[-.1,.9,.35]}},
  aceno1:{bacia:[.36,0,0],coluna:[.02,-.05,0],peito:[-.06,-.06,0],cabeca:[-.30,0,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.66,.5,.22]},antE:{dir:[.5,.86,.1]},bracoD:{dir:[-.17,-.97,.04]},antD:{dir:[-.09,-.93,.30]}},
  aceno2:{bacia:[.36,0,0],coluna:[.02,-.05,0],peito:[-.06,-.06,0],cabeca:[-.30,0,0],...perna(1.58,-.68,-.04),bracoE:{dir:[.66,.5,.22]},antE:{dir:[-.05,.98,.12]},bracoD:{dir:[-.17,-.97,.04]},antD:{dir:[-.09,-.93,.30]}}};
export const NOMES_POSE=Object.keys(DESC);

// ───── desenhos em canvas
const fundoNoite=(x,w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#04060d');g.addColorStop(.42,'#0a1124');g.addColorStop(.6,'#131a2e');g.addColorStop(.665,'#1c1e2a');g.addColorStop(.67,'#050608');g.addColorStop(1,'#050608');x.fillStyle=g;x.fillRect(0,0,w,h);
  let s=12345;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<150;i++){x.globalAlpha=.25+rn()*.6;x.fillStyle='#dfe8ff';const r=rn()<.1?1.4:.8;x.fillRect(rn()*w,rn()*h*.56,r,r)}x.globalAlpha=1;
  // arvoredo e postes de refletor ao longe, como na pista à noite
  const hz=h*.668;x.fillStyle='#03040a';x.beginPath();x.moveTo(0,hz);for(let i=0;i<=64;i++)x.lineTo(i/64*w,hz-10-rn()*18-(i%7===3?10:0));x.lineTo(w,hz);x.fill();
  for(const[px,ph]of[[.07,.13],[.2,.16],[.34,.12],[.66,.12],[.8,.16],[.93,.13]]){const X=px*w,Y=hz-ph*h;x.fillStyle='#0a0c12';x.fillRect(X-1,Y,2,ph*h);g=x.createRadialGradient(X,Y,0,X,Y,46);g.addColorStop(0,'rgba(240,246,255,.95)');g.addColorStop(.12,'rgba(190,214,255,.5)');g.addColorStop(.45,'rgba(120,160,255,.12)');g.addColorStop(1,'rgba(120,160,255,0)');x.fillStyle=g;x.fillRect(X-46,Y-46,92,92);
    x.fillStyle='rgba(235,242,255,.5)';x.fillRect(X-34,Y-.6,68,1.2);x.fillRect(X-.6,Y-20,1.2,40)}};
// estúdio: ciclorama amarelo com os cortes de 12° do layout
const fundoEstudio=(x,w,h)=>{const hz=h*.668;let g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#c79f00');g.addColorStop(.5,'#ffd500');g.addColorStop(1,'#ffe04a');x.fillStyle=g;x.fillRect(0,0,w,hz);
  x.save();x.beginPath();x.rect(0,0,w,hz);x.clip();x.transform(1,0,-.2126,1,0,0);for(let i=0;i<26;i++){x.fillStyle=i%5===2?'rgba(0,0,0,.82)':i%2?'rgba(0,0,0,.07)':'rgba(255,255,255,.1)';x.fillRect(i*w/22+hz*.1,0,i%5===2?w/60:w/44,hz)}x.restore();
  g=x.createLinearGradient(0,hz-h*.05,0,hz);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,hz-h*.05,w,h*.05);x.fillStyle='#101114';x.fillRect(0,hz,w,h-hz)};
const chao=(x,w,est)=>{const borda=est?'#101114':'#050608';x.fillStyle=borda;x.fillRect(0,0,w,w);const c=w/2,m=w/16; // 16 m de lado
  let g=x.createRadialGradient(c,c-m*.2,m*.4,c,c,m*7.6);g.addColorStop(0,est?'#5a5647':'#3b3a36');g.addColorStop(.25,est?'#3a3930':'#26272a');g.addColorStop(.6,est?'#1d1e20':'#111216');g.addColorStop(1,borda);x.fillStyle=g;x.fillRect(0,0,w,w);
  // reflexo do painel no piso
  g=x.createLinearGradient(0,c-m*1.2,0,c+m*5);g.addColorStop(0,'rgba(255,213,0,.30)');g.addColorStop(.5,'rgba(255,213,0,.07)');g.addColorStop(1,'rgba(255,213,0,0)');x.fillStyle=g;x.beginPath();x.moveTo(c-m*2.5,c-m*1.2);x.lineTo(c+m*2.5,c-m*1.2);x.lineTo(c+m*3.6,c+m*5);x.lineTo(c-m*3.6,c+m*5);x.fill();
  // linha de chegada quadriculada na frente do pódio
  const q=m*.22,y0=c+m*1.15;for(let j=0;j<3;j++)for(let i=-22;i<22;i++){x.fillStyle=(i+j)&1?'#e9ebee':'#0b0c0e';x.globalAlpha=.9-Math.min(.75,Math.abs(i)/26);x.fillRect(c+i*q,y0+j*q,q,q)}x.globalAlpha=1;
  // manchas de luz sob os três degraus
  for(const d of DEGRAU){g=x.createRadialGradient(c+d.x*m,c+m*.9,0,c+d.x*m,c+m*.9,m*1.5);g.addColorStop(0,'rgba(255,240,200,.16)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(c+d.x*m-m*1.5,c-m*.6,m*3,m*3)}};
const cabe=(x,t,f,larg)=>{let n=f;x.font=FE+n+FF;const m=x.measureText(t).width;if(m>larg){n=f*larg/m;x.font=FE+n+FF}return n};
const painel=(x,w,h,D)=>{x.fillStyle='#07080a';x.fillRect(0,0,w,h);
  // listras em 12° ao fundo
  x.save();x.transform(1,0,-.2126,1,0,0);for(let i=-2;i<14;i++){x.fillStyle=i%2?'rgba(255,213,0,.085)':'rgba(255,255,255,.028)';x.fillRect(i*w/7+h*.2,0,w/14,h)}x.restore();
  // tarja do título
  const y0=h*.05,th=h*.145;x.fillStyle=AM;x.beginPath();x.moveTo(0,y0);x.lineTo(w*.93,y0);x.lineTo(w*.93-th*.2126,y0+th);x.lineTo(0,y0+th);x.fill();
  x.fillStyle='#000';x.textBaseline='alphabetic';cabe(x,'PÓDIO',th*1.12,w*.8);x.fillText('PÓDIO',w*.06,y0+th*.88);
  x.fillStyle='#fff';const t1=String(D.titulo||'').toUpperCase();cabe(x,t1,h*.068,w*.88);x.fillText(t1,w*.06,y0+th+h*.075);
  x.fillStyle=AM;x.font='700 '+h*.03+'px "b-s",sans-serif';x.fillText(D.dataTxt||'',w*.063,y0+th+h*.075+h*.045);
  if(D.exemplo){x.font='800 '+h*.021+'px "b-s",sans-serif';const tw=x.measureText('TEMPORADA DE EXEMPLO').width;x.fillStyle='#fff';x.fillRect(w*.06,y0+th+h*.145,tw+w*.05,h*.036);x.fillStyle='#000';x.fillText('TEMPORADA DE EXEMPLO',w*.085,y0+th+h*.171)}
  // moldura de painel de LED e escurecido embaixo (os pilotos ficam na frente)
  x.strokeStyle='#1b1d22';x.lineWidth=w*.016;x.strokeRect(0,0,w,h);
  const g=x.createLinearGradient(0,h*.4,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,h*.4,w,h*.6)};
const painelLiso=(x,w,h)=>{x.fillStyle='#07080a';x.fillRect(0,0,w,h);x.save();x.transform(1,0,-.2126,1,0,0);for(let i=-2;i<14;i++){x.fillStyle=i%2?'rgba(255,213,0,.085)':'rgba(255,255,255,.028)';x.fillRect(i*w/7+h*.2,0,w/14,h)}x.restore();
  x.strokeStyle='#1b1d22';x.lineWidth=w*.016;x.strokeRect(0,0,w,h);const g=x.createLinearGradient(0,h*.4,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=g;x.fillRect(0,h*.4,w,h*.6)};
const degraus=(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);const cw=w/3;
  DEGRAU.forEach((d,i)=>{const X=i*cw,H=cw*d.h/LB;let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a2c31');g.addColorStop(.5,'#141518');g.addColorStop(1,'#08090a');x.fillStyle=g;x.fillRect(X,0,cw,H);
    x.save();x.beginPath();x.rect(X,0,cw,H);x.clip();
    // corte diagonal amarelo e número
    x.fillStyle=AM;x.beginPath();x.moveTo(X+cw*.62,0);x.lineTo(X+cw,0);x.lineTo(X+cw,H);x.lineTo(X+cw*.62-H*.2126,H);x.fill();
    x.fillStyle='#fff';x.font=FE+Math.min(H*1.04,cw*.8)+FF;x.textAlign='center';x.textBaseline='middle';x.fillText(String(i+1),X+cw*.3,H*.56);
    x.fillStyle=AM;x.fillRect(X,0,cw,Math.max(4,H*.035));x.restore()});
  x.fillStyle=AM;x.fillRect(0,h-64,64,64);x.fillStyle='#1b1c20';x.fillRect(64,h-64,64,64)};
const facho=(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)};

// ───── a cena
// tema: 'noite' (kartódromo à noite, padrão) ou 'estudio' (ciclorama amarelo): muda fundo, chão e luz; a cena e o custo são os mesmos
export function cenaPodio(P,D,tema){const T3=P.T3,R=P.R,S=P.cena(new T3.Scene()),C=new T3.PerspectiveCamera(38,1,.3,90),EST=tema==='estudio';R.setClearColor(EST?0x101114:0x050608,1);
  const LZ=EST?{frente:[[.25,.55,.8],'#fffaf0',1.6],contraA:[[-.85,.45,-.55],'#fff6d0',1.25],contraB:[[.85,.55,-.5],'#ffe680',1.25],ceu:['#ffeeb0',.62],chao:['#8a7a40',.46]}:{frente:[[.25,.55,.8],'#fff3dc',1.55],contraA:[[-.85,.45,-.55],AM,1.5],contraB:[[.85,.55,-.5],'#b8d0ff',1.25],ceu:['#7f97c8',.42],chao:['#7a6830',.34]};
  const F=folhas(T3,3),B=bonecos(T3,3,LZ,F);S.add(B.malha);const POSE={};for(const k in DESC)POSE[k]=fazPose(T3,B.piv,DESC[k]);
  // fundo, chão, painel
  const mb=(t,o={})=>new T3.MeshBasicMaterial({map:t,...o});
  const mFundo=new T3.Mesh(new T3.PlaneGeometry(84,42),mb(telaTex(T3,1024,512,EST?fundoEstudio:fundoNoite,{semMip:1})));mFundo.position.set(0,7,-26);S.add(mFundo);
  const mChao=new T3.Mesh(new T3.PlaneGeometry(16,16).rotateX(-Math.PI/2),mb(telaTex(T3,1024,1024,x=>chao(x,1024,EST),{aniso:4})));S.add(mChao);
  const PW=3.7,PH=5.55,mPainel=new T3.Mesh(new T3.PlaneGeometry(PW,PH),mb(telaTex(T3,512,768,(x,w,h)=>painel(x,w,h,D),{aniso:2})));mPainel.position.set(0,PH/2+.12,-1.5);S.add(mPainel);
  // o título do painel só aparece na abertura (quando o painel cabe inteiro na tela); depois o painel fica liso (o título já está no cabeçalho da tela e não deve aparecer atrás dele)
  const tTit=mPainel.material.map,tLiso=EST?null:telaTex(T3,256,384,painelLiso),comTitulo=v=>{if(EST){mPainel.visible=v;return}const t=v?tTit:tLiso;if(mPainel.material.map!==t)mPainel.material.map=t};mPainel.material.userData.outras=[tTit,tLiso];
  if(EST){const f=.36,g=new T3.PlaneGeometry(PW,PH*f),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-f+u.getY(i)*f);mPainel.geometry.dispose();mPainel.geometry=g;mPainel.position.y=.12+PH*(1-f/2)} // no estúdio o painel vira uma faixa suspensa: o fundo amarelo aparece atrás dos pilotos
  // degraus: uma malha só, luz por degrau em uniforme, sombra do piloto pintada no tampo
  const gp=[],gu=[],gb=[],gi=[];DEGRAU.forEach((d,i)=>{const x0=d.x-LB/2,x1=d.x+LB/2,z0=-PB/2,z1=PB/2,h=d.h,u0=i/3,u1=(i+1)/3,v1=1,v0=1-(d.h/LB)*(1024/3)/512,cA=[.03,.03],cS=[.09,.03],q=(a,b,c,e,uv,tp=0)=>{const n=gp.length/3,f=i+tp;gp.push(...a,...b,...c,...e);gu.push(...uv);gb.push(f,f,f,f);gi.push(n,n+1,n+2,n,n+2,n+3)};
    q([x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1],[u0,v0,u1,v0,u1,v1,u0,v1]); // frente
    q([x0,h,z1],[x1,h,z1],[x1,h,z0],[x0,h,z0],[-1,-1,1,-1,1,1,-1,1],10); // tampo (aB + 10): uv é a coordenada local, para a sombra do piloto
    q([x1,0,z1],[x1,0,z0],[x1,h,z0],[x1,h,z1],[...cS,...cS,...cS,...cS]);q([x0,0,z0],[x0,0,z1],[x0,h,z1],[x0,h,z0],[...cS,...cS,...cS,...cS])});
  const gD=new T3.BufferGeometry();gD.setAttribute('position',new T3.Float32BufferAttribute(gp,3));gD.setAttribute('uv',new T3.Float32BufferAttribute(gu,2));gD.setAttribute('aB',new T3.Float32BufferAttribute(gb,1));gD.setIndex(gi);
  const uLuz={value:new T3.Vector3(.2,.2,.2)},uSom={value:new T3.Vector3(0,0,0)};
  const mDeg=new T3.Mesh(gD,new T3.ShaderMaterial({uniforms:{uMap:{value:telaTex(T3,1024,512,degraus,{aniso:4})},uLuz,uSom},
    vertexShader:'attribute float aB;varying vec2 vU;varying float vB;void main(){vU=uv;vB=aB;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D uMap;uniform vec3 uLuz,uSom;varying vec2 vU;varying float vB;void main(){float fb=floor(vB+.5);bool tampo=fb>9.5;int i=int(fb-(tampo?10.:0.));float l=i==0?uLuz.x:i==1?uLuz.y:uLuz.z,s=i==0?uSom.x:i==1?uSom.y:uSom.z;vec3 c;
if(tampo){float r=length(vU*vec2(1.,1.25));c=vec3(1.,.66,0.)*(.45+.55*l)*(1.-.62*s*(1.-smoothstep(.12,.62,r)))*(.82+.18*vU.y);}
else c=texture2D(uMap,vU).rgb*(.16+.84*l);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));S.add(mDeg);
  // fachos de luz (4 cones aditivos numa chamada)
  const NF=4,gF=new T3.ConeGeometry(1,1,20,1,true).translate(0,-.5,0),mFa=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,uniforms:{},
    vertexShader:'attribute vec4 aC;varying vec4 vC;varying float vV,vF;void main(){vC=aC;vV=uv.y;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);vF=abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
    fragmentShader:'varying vec4 vC;varying float vV,vF;void main(){float a=(.2+.8*vV*vV)*smoothstep(0.,.12,vV)*(.15+.85*vF*vF)*vC.a;gl_FragColor=vec4(vC.rgb,a);\n#include <colorspace_fragment>\n}'}),
    mF=new T3.InstancedMesh(gF,mFa,NF),aC=new T3.InstancedBufferAttribute(new Float32Array(NF*4),4);gF.setAttribute('aC',aC);mF.frustumCulled=false;mF.renderOrder=3;S.add(mF);
  const FA=[{de:[-2.5,7.4,-1.05],k:1,cor:[1,.84,.1]},{de:[2.5,7.4,-1.05],k:2,cor:[.75,.86,1]},{de:[-1.1,8.4,-1.1],k:0,cor:[1,.9,.55]},{de:[1.1,8.4,-1.1],k:0,cor:[1,.9,.55]}].map(f=>({...f,i:0,alvo:0}));
  const o3=new T3.Object3D(),va=new T3.Vector3(),vb=new T3.Vector3(),qY=new T3.Vector3(0,-1,0);
  // confete: quadradinhos por instância, todo o movimento no vértice
  const NC=150,gC=new T3.InstancedBufferGeometry();gC.setAttribute('position',new T3.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));gC.setIndex([0,1,2,0,2,3]);
  {const s=new Float32Array(NC*4),c=new Float32Array(NC*3),cs=[[1,.84,0],[1,.84,0],[1,1,1],[.93,.93,.93],[.08,.08,.09]];let r=4242;const rn=()=>(r=(r*16807)%2147483647)/2147483647;
    for(let i=0;i<NC;i++){s[i*4]=rn();s[i*4+1]=rn();s[i*4+2]=rn();s[i*4+3]=rn();const q=cs[i%cs.length];c.set(q,i*3)}gC.setAttribute('aS',new T3.InstancedBufferAttribute(s,4));gC.setAttribute('aCor',new T3.InstancedBufferAttribute(c,3));gC.instanceCount=NC}
  const uT={value:0},uK={value:0};
  const mCo=new T3.Mesh(gC,new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:{uT,uK},
    vertexShader:`attribute vec4 aS;attribute vec3 aCor;uniform float uT,uK;varying vec3 vC;varying float vL;
void main(){float dur=3.2+aS.z*1.6,f=fract(uT/dur+aS.w),t=f*dur;vec3 c=vec3((aS.x-.5)*5.2+sin(t*1.7+aS.y*20.)*.22,6.2-t*(6.4/dur)*1.02,(aS.y-.5)*2.6+.3+cos(t*1.3+aS.x*17.)*.18);
float a=t*(3.+aS.x*4.)+aS.y*6.,b=t*(2.+aS.y*5.);vec3 p=position*vec3(.075,.045,1.);p=vec3(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a),0.);p=vec3(p.x,p.y*cos(b),p.y*sin(b));
float on=step(aS.z,uK)*step(.03,c.y);vL=.55+.45*abs(cos(b));vC=aCor;gl_Position=projectionMatrix*viewMatrix*vec4(c+p*on,1.);}`,
    fragmentShader:'varying vec3 vC;varying float vL;void main(){gl_FragColor=vec4(vC*vL,1.);\n#include <colorspace_fragment>\n}'}));mCo.frustumCulled=false;mCo.visible=false;S.add(mCo);

  // ───── estado
  const pil=[0,1,2].map(k=>({k,b:B.L[k],tem:!!(D.top&&D.top[k]),fase:'fora',tp:0,fi:k*2.1}));
  pil.forEach(p=>{const d0=D.top&&D.top[p.k],d=d0&&{...d0,dono:skinDe(d0.nome)};p.b.vis=false;if(d){F.pinta(p.k,d);B.pinta(p.b,linhaDe(d),p.k,d.dono)};const g=DEGRAU[p.k];p.b.x=g.x;p.b.y=g.h;p.b.z=.03;p.b.luz=0;for(let i=0;i<16;i++)p.b.q[i].copy(POSE.pe[i]);B.escreve(p.b)});
  let estado='abre',te=0,rel=0,kAt=0,fechou=false,painelL=1,painelA=1,conf=0,confA=0;const cam={alvo:[0,2.4,0],hw:1.8,hh:1,yaw:0,pit:.02,fov:38,oy:0},camDe={...cam,alvo:[...cam.alvo]},camPara={...cam,alvo:[...cam.alvo]};let camT=0,camD=1;
  // tomadas: alvo, meia largura e meia altura que têm de caber, giro, inclinação, campo e deslocamento vertical na tela (oy > 0 sobe o assunto)
  const geral=(oy,z=0)=>({alvo:[0,1.5,0],hw:1.72,hh:1.72,yaw:0,pit:.05+z,fov:38,oy});
  const close=k=>{const g=DEGRAU[k];return{alvo:[g.x,g.h+1.5,0],hw:.42,hh:.5,yaw:k===1?.3:k===2?-.3:.16,pit:.03,fov:30,oy:.2}};
  const perto=k=>{const g=DEGRAU[k],a=k===0?1.5:1.3;return{alvo:[g.x,g.h+.78,0],hw:k===0?.98:.8,hh:a,yaw:k===1?-.34:k===2?.34:0,pit:.02,fov:33,oy:.2}};
  const corta=(de,para,dur)=>{Object.assign(camDe,de,{alvo:[...de.alvo]});Object.assign(camPara,para,{alvo:[...para.alvo]});camT=0;camD=dur};
  const tomada=(est,k)=>{if(est==='abre')corta({...geral(.3),alvo:[0,2.9,0],hw:2.3,hh:2.95,pit:-.02},{...geral(.34),alvo:[0,2.75,0],hw:2.05,hh:2.8,pit:.01},7);
    else if(est==='lista')corta({...geral(.3),yaw:-.12},{...geral(.3),yaw:.12},14);
    else if(est==='sobe'){const a=perto(k);corta({...a,yaw:a.yaw*1.5+(k?0:-.22),hw:a.hw*1.22,hh:a.hh*1.12,pit:-.05},{...a,pit:.04},5.2)}
    else if(est==='dest')corta({...geral(.1),yaw:.1,hw:1.6},{...geral(.1),yaw:-.06},7);
    else corta({...geral(.3,.03),hw:1.9},{...geral(.3)},3.2)};
  const livre={t:.09,b:.3,ta:.09,ba:.3}; // faixa da tela sem texto por cima (frações do alto e de baixo): o assunto é enquadrado dentro dela
  const poeCam=(c,asp,fx=livre)=>{const tf=Math.tan(c.fov*Math.PI/360),f=Math.max(.3,1-fx.t-fx.b),oy=fx.b-fx.t,d=Math.max(c.hw/(tf*asp),c.hh/(tf*f)),cy=c.alvo[1]-oy*d*tf,cp=Math.cos(c.pit);
    C.fov=c.fov;C.aspect=asp;C.position.set(c.alvo[0]+Math.sin(c.yaw)*cp*d,cy+Math.sin(c.pit)*d,c.alvo[2]+Math.cos(c.yaw)*cp*d);C.lookAt(c.alvo[0],cy,c.alvo[2]);C.updateProjectionMatrix()};
  tomada('abre');

  // pulo para o degrau: agacha atrás, voa por cima da quina e pousa
  const DP=.78;
  function anima(p,dt,t){const b=p.b,g=DEGRAU[p.k];if(p.fase==='fora'||!p.tem){if(b.vis){b.vis=false;B.escreve(b)}return}
    p.tp+=dt;b.vis=true;let luz=1,som=1;
    if(p.fase==='pulo'){const u=Math.min(1,p.tp/DP),A=.3+.6*g.h;b.x=g.x;b.z=lerp(-.9,.03,sua(.05,.95,u));b.y=lerp(0,g.h,sua(.1,.8,u));b.sobe=A*4*u*(1-u)*(u<.5?1:.9);b.chao=true;
      if(u<.18)mistura(b,POSE.agacha,POSE.ar,sua(0,.18,u));else if(u<.72)mistura(b,POSE.ar,POSE.ar,0);else mistura(b,POSE.ar,POSE.pouso,sua(.72,1,u));
      luz=sua(.35,.95,u);som=sua(.6,1,u);if(u>=1){p.fase='la';p.tp=0;b.sobe=0}}
    else{const q=p.tp;b.x=g.x;b.z=.03;b.y=g.h;b.sobe=0;
      // comemoração por posição; depois de um tempo, sossega
      const A=p.k===0?POSE.v1:p.k===1?POSE.aceno1:POSE.soco1,Bp=p.k===0?POSE.v2:p.k===1?POSE.aceno2:POSE.soco2,per=p.k===0?.62:p.k===1?.5:.56,w=.5-.5*Math.cos(q/per*Math.PI),calma=p.k===0?0:sua(3.2,4.6,q);
      if(q<.34)mistura(b,POSE.pouso,A,sua(0,.34,q));else{mistura(b,A,Bp,w);if(calma>0)for(let i=0;i<16;i++)b.q[i].slerp(POSE.pe[i],calma)}
      if(p.k===0)b.sobe=.05*Math.abs(Math.sin(q/per*Math.PI))*(q>.34?1:0)}
    // vida: respiração e cabeça procurando a torcida
    eu.set(.012*Math.sin(t*1.7+p.fi),.035*Math.sin(t*.55+p.fi),0);b.q[1].multiply(qt.setFromEuler(eu));eu.set(0,.22*Math.sin(t*.42+p.fi*1.3),0);b.q[3].multiply(qt.setFromEuler(eu));
    b.luz=luz;uSom.value.setComponent(p.k,som*(1-Math.min(1,b.sobe*2.5)));B.escreve(b)}
  const eu=new T3.Euler(),qt=new T3.Quaternion();

  // pronto = sem transição: o estado final daquele passo (entrada no meio do roteiro, foto, movimento reduzido)
  function vai(est,k,pronto,fecha){estado=est;te=0;kAt=k;fechou=!!fecha;tomada(est,k);comTitulo(est==='abre');if(fecha&&est==='sobe'){const c=close(k);corta(c,c,1)}
    if(est==='abre'){painelA=1}
    else if(est==='lista'){painelA=.5}
    else if(est==='sobe'){painelA=.62;pil.forEach(p=>{if(p.tem&&p.k>k&&p.fase==='fora'){p.fase='la';p.tp=5+p.k}});FA.forEach(f=>{if(f.k>=k)f.alvo=f.k===k?1:.55});
      const p=pil[k];if(p&&p.tem&&p.fase==='fora'){if(pronto){p.fase='la';p.tp=1.25}else{p.fase='pulo';p.tp=-.55}}}
    else if(est==='dest'){painelA=.75;todos()}
    else{painelA=.8;todos();confA=.55}
    if(est==='sobe'&&k===0)confA=1;
    if(pronto){camT=camD;painelL=painelA;conf=confA;FA.forEach(f=>f.i=est==='abre'||est==='lista'?f.i:f.alvo);for(let i=0;i<3;i++)uLuz.value.setComponent(i,pil[i].fase==='la'&&est!=='abre'&&est!=='lista'?1:.2)}}
  // todos no pódio, já acesos (pular para o fim)
  const todos=()=>{pil.forEach(p=>{if(p.tem&&p.fase!=='la'){p.tp=p.fase==='pulo'?0:5+p.k;p.fase='la'}});FA.forEach(f=>f.alvo=f.k===0?.8:.55)};

  function quadro(dt,t){rel+=dt;te+=dt;camT+=dt;
    // câmera: da tomada inicial à final, com um balanço leve de mão
    const k=sua(0,1,Math.min(1,camT/camD)),ke=1-(1-k)*(1-k);for(const c of['hw','hh','yaw','pit','fov','oy'])cam[c]=lerp(camDe[c],camPara[c],ke);for(let i=0;i<3;i++)cam.alvo[i]=lerp(camDe.alvo[i],camPara.alvo[i],ke);
    if(estado==='sobe'&&!fechou&&te>(kAt?2.75:3.5)&&pil[kAt]&&pil[kAt].fase==='la'){fechou=true;const c=close(kAt);corta({...c,hw:c.hw*1.25,hh:c.hh*1.25,yaw:c.yaw*1.6},c,3.4)}
    cam.yaw+=.006*Math.sin(rel*.7)+(estado==='fim'?.1*Math.sin(te*.22):0);cam.pit+=.004*Math.sin(rel*.9+1);const kf=Math.min(1,dt*3.5);livre.t+=(livre.ta-livre.t)*kf;livre.b+=(livre.ba-livre.b)*kf;poeCam(cam,P.w/P.h);
    pil.forEach(p=>{if(p.fase==='pulo'&&p.tp<0){p.tp+=dt;p.b.vis=false;if(p.tp>=0)p.tp=0;return}anima(p,dt,rel)});
    for(let i=0;i<3;i++){const al=estado==='abre'||estado==='lista'?.2:pil[i].fase==='la'||pil[i].fase==='pulo'&&pil[i].tp>.3?1:.2,v=uLuz.value.getComponent(i);uLuz.value.setComponent(i,v+(al-v)*Math.min(1,dt*6))}
    painelL+=(painelA-painelL)*Math.min(1,dt*3);mPainel.material.color.setScalar(painelL);
    // fachos: dois de cima varrem na abertura; os do degrau acendem quando o piloto sobe
    FA.forEach((f,i)=>{const var_=estado==='abre'||estado==='lista';let al=f.alvo;if(var_)al=i<2?.34:0;f.i+=(al-f.i)*Math.min(1,dt*(al>f.i?7:2.5));const g=DEGRAU[f.k],bal=var_?Math.sin(rel*.5+i*2.4)*1.9:Math.sin(rel*.8+i)*.14;
      va.set(f.de[0],f.de[1],f.de[2]);vb.set(g.x+bal+(i===2?-.2:i===3?.2:0),var_?.3:g.h+.75,var_?.6:.05).sub(va);const L=vb.length()*1.16;o3.position.copy(va);o3.quaternion.setFromUnitVectors(qY,vb.normalize());const r=(i<2?.1:.085)*L;o3.scale.set(r,L,r);o3.updateMatrix();mF.setMatrixAt(i,o3.matrix);aC.setXYZW(i,EST?1:f.cor[0],EST?1:f.cor[1],EST?.92:f.cor[2],f.i*(EST?.3:.62))});
    mF.instanceMatrix.needsUpdate=true;aC.needsUpdate=true;
    conf+=(confA-conf)*Math.min(1,dt*1.5);uK.value=conf;uT.value=rel;mCo.visible=conf>.02;
    R.render(S,C)}
  P.laco(quadro);

  // imagem para salvar: a mesma cena, enquadrada para o cartão (largura x altura em pixels)
  // (a faixa do meio do cartão fica para o pódio: o título vai em cima e os nomes embaixo, desenhados pela tela)
  function foto(w,h){const v={w:P.w,h:P.h,d:P.dpr},cs={...cam,alvo:[...cam.alvo]},lz=uLuz.value.clone(),pl=painelL,cf=uK.value,es=pil.map(p=>({fase:p.fase,tp:p.tp}));
    pil.forEach(p=>{if(p.tem){p.fase='la';p.tp=p.k===0?.62*5.5:1.3+p.k*.5;anima(p,0,3.3)}});uLuz.value.set(1,1,1);mPainel.material.color.setScalar(.7);uK.value=.8;mCo.visible=true;FA.forEach((f,i)=>aC.setW(i,(f.k===0?.8:.55)*.62));aC.needsUpdate=true;
    R.setPixelRatio(1);R.setSize(w,h,false);poeCam({alvo:[0,1.52,0],hw:1.74,hh:1.56,yaw:0,pit:.04,fov:34},w/h,{t:.215,b:.262});R.render(S,C);
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(R.domElement,0,0,w,h);
    pil.forEach((p,i)=>{p.fase=es[i].fase;p.tp=es[i].tp});uLuz.value.copy(lz);mPainel.material.color.setScalar(pl);uK.value=cf;P.w=P.h=0;P.mede();Object.assign(cam,cs);P.um();return c}
  // a tela avisa quanto do alto e de baixo está coberto por texto (frações da altura); seco = sem transição
  const area=(t,b,seco)=>{livre.ta=Math.min(.4,Math.max(0,t));livre.ba=Math.min(.6,Math.max(0,b));if(seco){livre.t=livre.ta;livre.b=livre.ba}};
  return{vai,foto,area,cena:S,camera:C,pil,B,POSE,tris:()=>P.medida.tris,calls:()=>P.medida.calls}}
