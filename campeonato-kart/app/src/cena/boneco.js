// Pilotos de pé, todos numa chamada só: ossos (16 por piloto) e estado (elo, luz) vão em duas texturas pequenas, uma linha por piloto; nomes e emblemas saem da folha de adesivos (kit.js), um quadro por piloto.
// A pintura é a do kit do elo (kit.js: o mesmo sombreador da pista 3D), nunca as cores próprias do piloto.
// Luz própria e barata (sem sombra, sem mapa de ambiente): ambiente, 1 luz de frente, 2 de contra e um reflexo de estúdio desenhado em canvas (só no capacete).
import{piloto,OSSOS,PAI,NB,DE_MAT}from'./malha.js';
import{GLSL_KIT,tabela}from'./kit.js';

const FILHO={4:5,5:6,7:8,8:9,10:11,11:12,13:14,14:15};

const VS=`
attribute vec4 aJ,aW;attribute vec2 aM;attribute float aK;
uniform highp sampler2D uOss;uniform vec3 uCap;
varying vec3 vN,vP,vR;varying vec2 vUv;varying vec3 vM;varying float vC;varying vec3 vF;
void main(){int r=int(aK+.5);ivec4 j=ivec4(aJ+.5)*3;vC=dot(aW,step(9.5,aJ));
vec4 a=aW.x*texelFetch(uOss,ivec2(j.x,r),0),b=aW.x*texelFetch(uOss,ivec2(j.x+1,r),0),c=aW.x*texelFetch(uOss,ivec2(j.x+2,r),0);
if(aW.y>0.){a+=aW.y*texelFetch(uOss,ivec2(j.y,r),0);b+=aW.y*texelFetch(uOss,ivec2(j.y+1,r),0);c+=aW.y*texelFetch(uOss,ivec2(j.y+2,r),0);
if(aW.z>0.){a+=aW.z*texelFetch(uOss,ivec2(j.z,r),0)+aW.w*texelFetch(uOss,ivec2(j.w,r),0);b+=aW.z*texelFetch(uOss,ivec2(j.z+1,r),0)+aW.w*texelFetch(uOss,ivec2(j.w+1,r),0);c+=aW.z*texelFetch(uOss,ivec2(j.z+2,r),0)+aW.w*texelFetch(uOss,ivec2(j.w+2,r),0);}}
vec4 p=vec4(aM.x>3.5?uCap+(position-uCap)*.95:position,1.);vP=vec3(dot(a,p),dot(b,p),dot(c,p));vN=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));
vUv=uv;vM=vec3(aM,aK);vR=position;{vec4 f0=texelFetch(uOss,ivec2(0,r),0),f1=texelFetch(uOss,ivec2(1,r),0),f2=texelFetch(uOss,ivec2(2,r),0);vec3 F=vec3(0.,.312,.95);vF=vec3(dot(f0.xyz,F),dot(f1.xyz,F),dot(f2.xyz,F));}gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=()=>`${GLSL_KIT()}
uniform sampler2D uMask,uAlt,uRef;uniform highp sampler2D uPal;
uniform vec3 uL0,uC0,uL1,uC1,uL2,uC2,uCeu,uChao;uniform float uTex;
varying vec3 vN,vP,vR;varying vec2 vUv;varying vec3 vM;varying float vC;varying vec3 vF;
const int DE[${DE_MAT.length}]=int[${DE_MAT.length}](${DE_MAT.join(',')});
void main(){int r=int(vM.z+.5),k=int(vM.x+.5);float ao=vM.y;vec4 es=texelFetch(uPal,ivec2(0,r),0);float luz=es.w;
vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(!gl_FrontFacing)N=-N;float nv=max(dot(N,V),0.);
// o kit: cor, metal, aspereza e verniz saem do sombreador comum (elokit.js) pela posição de repouso da malha
vec3 cs=uTex>.5?texture2D(uMask,vUv).rgb:vec3(0.);float al=uTex>.5?texture2D(uAlt,vUv).r:.72;// colo: a dobra entre a barriga e as coxas. Sentado não aparece (é marcada como peça escura, com oclusão forte e normais viradas para dentro);
// de pé vira a frente do quadril: leva a cor do macacão e a luz de um tecido liso virado para a frente
float T=vR.y*.857-vR.z*.515,D=vR.y*.515+vR.z*.857,colo=k==0?(1.-smoothstep(.362,.372,T))*smoothstep(-.05,-.01,D)*(1.-smoothstep(.10,.16,D))*(1.-smoothstep(.13,.18,abs(vR.x)))*smoothstep(.20,.25,vR.y)*smoothstep(-.15,.1,dot(normalize(vF),V)):0.; // só do lado de cima e visto de frente: a parte de baixo da coxa fica como é
if(k==0){float vao=max(colo,vR.y<.5?smoothstep(0.,.5,cs.g):0.);cs.g*=step(.5,vR.y);cs.b*=1.-vao;N=normalize(mix(N,normalize(vF),colo*.9));nv=max(dot(N,V),0.);ao=mix(ao,.92,colo);}
ekLinha=es.y;ekTronco=(1.-smoothstep(.3,.42,vC))*(1.-colo);ekSem=es.z>.5;EK q=ekPinta(DE[k],vR,int(es.x+.5),cs);
vec3 kc=q.c;float met=q.m,asp=clamp(q.r,.04,1.),ver=k==4?max(q.v,.35):k==5?.8:k>6?q.v:0.;
if(k==0){kc*=(1.-cs.b*.5)*(.74+.36*al);kc*=1.+.5*pow(1.-nv,3.);ao=mix(1.,ao,.45);}
// luz: ambiente + frente (acende com o piloto) + duas de contra (sempre acesas: recortam a silhueta no escuro)
float w=N.y*.5+.5;vec3 dif=mix(uChao,uCeu,w)*(.35+.65*luz)*ao;
float d0=max(dot(N,uL0),0.),d1=max(dot(N,uL1),0.),d2=max(dot(N,uL2),0.);
// no tecido a contra-luz entra quase sem cor (a amarela manchava as partes claras do macacão); a cor dela fica para o brilho e para o capacete
vec3 c1=k<4?mix(vec3(dot(uC1,vec3(.3,.59,.11))),uC1,.25)*.8:uC1,c2=k<4?mix(vec3(dot(uC2,vec3(.3,.59,.11))),uC2,.5):uC2;
dif+=uC0*d0*luz*(.45+.55*ao)+c1*d1*(.35+.65*luz)+c2*d2*(.35+.65*luz);
vec3 cor=kc*(1.-met*(k==4||k>6?.62:.75))*dif; // o metal guarda um pouco de cor própria: só com reflexo, num lugar escuro, bronze, prata e ouro viravam preto
// brilho: luz de frente e contras
float br=exp2(10.*(1.-asp)+1.);vec3 H0=normalize(uL0+V),H1=normalize(uL1+V),H2=normalize(uL2+V);
float s0=pow(max(dot(N,H0),0.),br)*d0*luz,s1=pow(max(dot(N,H1),0.),br)*d1,s2=pow(max(dot(N,H2),0.),br)*d2,ke=(br+8.)*.04*(1.-asp*.9);
vec3 f0=mix(vec3(k==0?.02:.04),kc,met);cor+=f0*ke*(uC0*s0+uC1*s1+uC2*s2)*(.4+.6*ao);
// reflexo de estúdio no casco e na viseira
if(k==4||k==5||k>6){vec3 n=normalize((viewMatrix*vec4(N,0.)).xyz);vec3 rf=texture2D(uRef,n.xy*.485+.5).rgb*(.25+.75*luz);float fr=.04+.96*pow(1.-nv,5.);cor+=rf*(f0*met*1.25+vec3(fr)*ver*(1.-met*.5))*(.35+.65*ao);}
gl_FragColor=vec4(cor+ekLuz,1.);
#include <colorspace_fragment>
}`;

// reflexo de estúdio à noite (mapa esférico): painéis de luz em cima, contra amarelo de um lado e frio do outro
export function reflexo(T3,quente=1){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  let g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#3a4250');g.addColorStop(.45,'#151920');g.addColorStop(.75,'#0a0b0e');g.addColorStop(1,'#2a2413');x.fillStyle=g;x.fillRect(0,0,256,256);
  x.filter='blur(7px)';x.fillStyle='#fff';x.beginPath();x.roundRect(52,26,96,34,10);x.fill();x.fillStyle='#dfe9ff';x.beginPath();x.roundRect(166,40,46,22,8);x.fill();
  x.filter='blur(12px)';x.fillStyle=quente?'#ffd500':'#9fc4ff';x.beginPath();x.ellipse(244,150,14,70,0,0,7);x.fill();x.fillStyle='#8fb4ff';x.beginPath();x.ellipse(10,138,12,60,0,0,7);x.fill();
  x.filter='blur(16px)';x.fillStyle='#6b5a22';x.beginPath();x.ellipse(128,250,90,16,0,0,7);x.fill();x.filter='none';
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.generateMipmaps=true;return t}

// folha = {t: textura, n: quadros} de kit.js (folhas); tab = tabela de cores do kit (as duas podem ser de outra peça da cena)
export function bonecos(T3,n,luzes,folha,tab=tabela(T3)){const d=piloto(),g=new T3.InstancedBufferGeometry(),A=(nome,a,k,norm)=>g.setAttribute(nome,new T3.BufferAttribute(a,k,!!norm));
  A('position',d.pos,3);A('normal',d.nor,3);A('uv',d.uv,2);A('aM',d.mat,2);A('aJ',d.j,4);A('aW',d.w,4,true);g.setIndex(new T3.BufferAttribute(d.ind,1));
  const aK=new Float32Array(n);for(let i=0;i<n;i++)aK[i]=i;g.setAttribute('aK',new T3.InstancedBufferAttribute(aK,1));g.instanceCount=n;
  const dados=(w,h)=>{const t=new T3.DataTexture(new Float32Array(w*h*4),w,h,T3.RGBAFormat,T3.FloatType);t.minFilter=t.magFilter=T3.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
  const tOss=dados(NB*3,n),tPal=dados(1,n),OS=tOss.image.data,PL=tPal.image.data;
  const img=src=>{const t=new T3.Texture(),i=new Image();t.colorSpace=T3.NoColorSpace;t.flipY=true;t.anisotropy=4;i.onload=()=>{if(t.userData.morta)return;const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(i,0,0,512,512);t.image=c;t.needsUpdate=true;U.uTex.value=++prontas>1?1:0};i.src=src;return t};let prontas=0;
  const v3=a=>new T3.Vector3(a[0],a[1],a[2]).normalize(),cl=(c,k)=>new T3.Color(c).multiplyScalar(k);
  const U={uOss:{value:tOss},uPal:{value:tPal},uMask:{value:null},uAlt:{value:null},uRef:{value:luzes.ref||reflexo(T3)},uTex:{value:0},uCap:{value:new T3.Vector3(...d.cap)},uKit:{value:tab},uFolha:{value:folha.t},uNF:{value:folha.n},
    uL0:{value:v3(luzes.frente[0])},uC0:{value:cl(luzes.frente[1],luzes.frente[2])},uL1:{value:v3(luzes.contraA[0])},uC1:{value:cl(luzes.contraA[1],luzes.contraA[2])},uL2:{value:v3(luzes.contraB[0])},uC2:{value:cl(luzes.contraB[1],luzes.contraB[2])},uCeu:{value:cl(luzes.ceu[0],luzes.ceu[1])},uChao:{value:cl(luzes.chao[0],luzes.chao[1])}};
  U.uMask.value=img(d.mask);U.uAlt.value=img(d.alt);
  const mat=new T3.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS(),side:T3.DoubleSide}),malha=new T3.Mesh(g,mat);malha.frustumCulled=false;malha.name='pilotos';
  // sola das botas em repouso (para assentar o piloto no chão em qualquer pose)
  const sola=[[],[]];for(let i=0;i<d.nv;i+=3)if(d.mat[i*2]===2)sola[d.pos[i*3]>=0?0:1].push(d.pos[i*3],d.pos[i*3+1],d.pos[i*3+2]);
  const piv=d.piv.map(p=>new T3.Vector3(p[0],p[1],p[2])),Rw=piv.map(()=>new T3.Quaternion()),Pw=piv.map(()=>new T3.Vector3()),m3=new T3.Matrix3(),m4=new T3.Matrix4(),t1=new T3.Vector3(),t2=new T3.Vector3(),qy=new T3.Quaternion(),Y=new T3.Vector3(0,1,0);
  const L=[];for(let i=0;i<n;i++)L.push({i,q:piv.map(()=>new T3.Quaternion()),x:0,y:0,z:0,gira:0,s:1.06,sobe:0,luz:1,chao:true,vis:true,topo:0});
  // escreve os ossos do piloto b na textura; devolve a altura do topo do capacete
  function escreve(b){const s=b.vis?b.s:0;qy.setFromAxisAngle(Y,b.gira);
    for(let i=0;i<NB;i++){const pa=PAI[i];if(pa<0){Rw[i].copy(qy).multiply(b.q[i]);Pw[i].set(0,0,0)}else{Rw[i].copy(Rw[pa]).multiply(b.q[i]);Pw[i].copy(piv[i]).sub(piv[pa]).applyQuaternion(Rw[pa]).multiplyScalar(s).add(Pw[pa])}}
    // chão: o ponto mais baixo das duas solas
    let min=0;if(b.chao){min=1e9;for(let l=0;l<2;l++){const o=12+l*3,a=sola[l];for(let k=0;k<a.length;k+=3){t1.set(a[k],a[k+1],a[k+2]).sub(piv[o]).applyQuaternion(Rw[o]).multiplyScalar(s).add(Pw[o]);if(t1.y<min)min=t1.y}}}
    const dy=b.y+b.sobe-min;b.bacia=dy;
    for(let i=0;i<NB;i++){m4.makeRotationFromQuaternion(Rw[i]);const e=m4.elements;t1.copy(piv[i]).applyQuaternion(Rw[i]).multiplyScalar(s);const o=(b.i*NB*3+i*3)*4;
      OS[o]=e[0]*s;OS[o+1]=e[4]*s;OS[o+2]=e[8]*s;OS[o+3]=Pw[i].x-t1.x+b.x;OS[o+4]=e[1]*s;OS[o+5]=e[5]*s;OS[o+6]=e[9]*s;OS[o+7]=Pw[i].y-t1.y+dy;OS[o+8]=e[2]*s;OS[o+9]=e[6]*s;OS[o+10]=e[10]*s;OS[o+11]=Pw[i].z-t1.z+b.z}
    b.topo=Pw[3].y+dy+.3*s;b.cab=[Pw[3].x+b.x,Pw[3].y+dy+.12*s,Pw[3].z+b.z];PL[b.i*4+3]=b.luz;tOss.needsUpdate=true;tPal.needsUpdate=true}
  // kit: elo (0 a 9; null = sem elo, kit branco) e o quadro da folha de adesivos
  // coroa do dono do app: malha pequena à parte (só existe na cena em que ele aparece), presa ao osso da cabeça, com o mesmo material
  let coroa=null,vCo='';
  function coroaDo(b,v){if(!v){if(coroa&&coroa.userData.b===b.i)coroa.visible=false;return}
    if(vCo!==v){const c=window.ELOKIT.coroa(v),n=c.mat.length,q=new T3.InstancedBufferGeometry(),J=new Uint8Array(n*4).fill(3),W=new Uint8Array(n*4),M=new Float32Array(n*2);for(let i=0;i<n;i++){W[i*4]=255;M[i*2]=c.mat[i]-13;M[i*2+1]=1}
      const P=(nome,a,k,norm)=>q.setAttribute(nome,new T3.BufferAttribute(a,k,!!norm));P('position',c.pos,3);P('normal',c.nor,3);P('uv',c.uv,2);P('aM',M,2);P('aJ',J,4);P('aW',W,4,true);q.setAttribute('aK',new T3.InstancedBufferAttribute(new Float32Array(1),1));q.instanceCount=1;q.setIndex(new T3.BufferAttribute(c.ind,1));
      if(coroa){coroa.geometry.dispose();coroa.geometry=q}else{coroa=new T3.Mesh(q,mat);coroa.frustumCulled=false;coroa.name='coroa';malha.add(coroa)}vCo=v}
    coroa.userData.b=b.i;coroa.geometry.attributes.aK.array[0]=b.i;coroa.geometry.attributes.aK.needsUpdate=true;coroa.visible=true}
  // elo = linha da tabela de cores (kit.js: linhaDe); dono = versão da skin do dono, ou nada
  function pinta(b,elo,linha=b.i,dono=null){coroaDo(b,dono);const o=b.i*4;PL[o]=elo??0;PL[o+1]=linha;PL[o+2]=elo==null?1:0;PL[o+3]=b.luz;tPal.needsUpdate=true}
  mat.userData.outras=[];
  const mata=()=>{g.dispose();coroa?.geometry.dispose();mat.dispose();tOss.dispose();tPal.dispose();for(const k of['uMask','uAlt','uRef']){U[k].value.userData.morta=1;U[k].value.dispose()}};
  return{malha,L,escreve,pinta,mata,piv,U,tris:d.tris*n,mat}}

// ───── poses: uma pose é a lista dos 16 giros locais. Descrição por osso: [rx,ry,rz] (radianos) ou {dir:[x,y,z], gira} (aponta o osso para lá, no espaço do piloto: x esquerda, y cima, z frente)
export function fazPose(T3,piv,d){const q=[],acc=[],e=new T3.Euler(),a=new T3.Vector3(),t=new T3.Vector3(),arc=new T3.Quaternion(),id=new T3.Quaternion();
  for(let i=0;i<NB;i++){const pa=PAI[i]<0?id:acc[PAI[i]],v=d[OSSOS[i]],o=new T3.Quaternion();
    if(v&&v.dir){a.copy(piv[FILHO[i]]).sub(piv[i]).normalize().applyQuaternion(pa);t.set(v.dir[0],v.dir[1],v.dir[2]).normalize();arc.setFromUnitVectors(a,t);const w=arc.clone().multiply(pa);if(v.gira)w.premultiply(new T3.Quaternion().setFromAxisAngle(t,v.gira));o.copy(pa).invert().multiply(w)}
    else if(v)o.setFromEuler(e.set(v[0],v[1],v[2],'XYZ'));
    q.push(o);acc.push(pa.clone().multiply(o))}
  return q}
// mistura duas poses (k de 0 a 1) nos giros do piloto b
export const mistura=(b,A,B,k)=>{for(let i=0;i<NB;i++)b.q[i].slerpQuaternions(A[i],B[i],k)};
