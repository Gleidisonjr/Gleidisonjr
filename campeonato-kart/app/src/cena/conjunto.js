// O conjunto que a garagem e a troca de elo mostram: o piloto de pé ao lado do kart, os dois com o kit do elo.
// Malhas em malha.js, piloto em boneco.js, pintura e folha de adesivos em kit.js. Aqui moram o lugar de cada um e a luz barata do kart.
import{bonecos}from'./boneco.js';
import{kart,adesivos}from'./malha.js';
import{telaTex}from'./tres.js';
import{GLSL_KIT,tabela,folhas,linhaDe}from'./kit.js';

const AM='#ffd500',FE='italic 900 ',FF='px "b-ec","Arial Narrow",sans-serif';
// onde cada um fica (m): o kart de frente para a direita de quem olha, o piloto de pé à esquerda, meio passo atrás
export const KX=.46,KZ=.06,KY=.66,PX=-.96,PZ=-.2,PY=.2,ESC=1.06;
export const cabe=(x,t,f,larg,fonte=FE,fam=FF)=>{let n=f;x.font=fonte+n+fam;const m=x.measureText(t).width;if(m>larg){n=f*larg/m;x.font=fonte+n+fam}return n};
// pneu: banda lisa no meio, ombro com filete e uma faixa amarela no flanco (u dá 12 voltas na roda)
const pneu=(x,w,h)=>{x.fillStyle='#1d1d1f';x.fillRect(0,0,w,h);const t0=h*.26,t1=h*.74;x.fillStyle='#262628';x.fillRect(0,t0,w,t1-t0);
  x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,t0-2,w,3);x.fillRect(0,t1-1,w,3);x.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<w;i+=7)x.fillRect(i,t0+3,1,t1-t0-6);
  for(const s of[.085,.915]){x.fillStyle='#3a3a3d';x.fillRect(0,h*s-1,w,2)}for(const s of[.15,.85]){x.fillStyle=AM;x.fillRect(w*.08,h*s-2.5,w*.6,5)}};
// ───── luz barata comum ao kart e aos adesivos (a do piloto é a de boneco.js, com os mesmos números)
const LUZ=`uniform vec3 uL0,uC0,uL1,uC1,uL2,uC2,uCeu,uChao;uniform float uLz;uniform sampler2D uRef;
vec3 difusa(vec3 N,float ao){float w=N.y*.5+.5;return mix(uChao,uCeu,w)*ao+(uC0*max(dot(N,uL0),0.)*(.45+.55*ao)+uC1*max(dot(N,uL1),0.)+uC2*max(dot(N,uL2),0.))*uLz;}
vec3 brilho(vec3 N,vec3 V,float asp,float ao){float br=exp2(10.*(1.-asp)+1.),ke=(br+8.)*.04*(1.-asp*.9);vec3 H0=normalize(uL0+V),H1=normalize(uL1+V),H2=normalize(uL2+V);
 return ke*(uC0*pow(max(dot(N,H0),0.),br)*max(dot(N,uL0),0.)+uC1*pow(max(dot(N,H1),0.),br)*max(dot(N,uL1),0.)+uC2*pow(max(dot(N,H2),0.),br)*max(dot(N,uL2),0.))*(.4+.6*ao)*uLz;}
vec3 espelho(vec3 N,vec3 V,mat4 vm){vec3 r=normalize((vm*vec4(reflect(-V,N),0.)).xyz);return texture2D(uRef,r.xy/(2.8284*sqrt(r.z+1.0001))+.5).rgb*(.3+.7*uLz);}
`;
const VK=`attribute vec2 aM;varying vec3 vN,vP,vR;varying vec2 vUv,vM;
void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;vUv=uv;vM=aM;vR=position;gl_Position=projectionMatrix*viewMatrix*p;}`;
// materiais 0, 1, 4 e 5 (carenagem, detalhe, chassi e rodas) são do kit; o resto (plástico, banco, pneu, motor) é igual para todos
const FK=()=>`${GLSL_KIT()}
uniform vec4 uPal[15];uniform vec2 uPar[15];uniform sampler2D uPneu;uniform vec2 uElo;varying vec3 vN,vP,vR;varying vec2 vUv,vM;
${LUZ}void main(){int k=int(vM.x+.5);float ao=vM.y;vec4 pc=uPal[k];vec3 kc=pc.rgb;float met=pc.a,asp=uPar[k].x,ver=uPar[k].y;ekSem=uElo.y>.5;EK q=ekPinta(k,vR,int(uElo.x+.5),vec3(0.));
if(k==0||k==1||k==4||k==5){kc=q.c;met=q.m;asp=clamp(q.r,.06,1.);ver=q.v;}
vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(!gl_FrontFacing)N=-N;float nv=max(dot(N,V),0.);
vec3 tp=texture2D(uPneu,vUv).rgb;if(k==6)kc=tp;
vec3 f0=mix(vec3(.04),kc,met);vec3 cor=kc*(1.-met*.7)*difusa(N,ao)+f0*brilho(N,V,asp,ao);
float fr=.04+.96*pow(1.-nv,5.);cor+=espelho(N,V,viewMatrix)*(f0*met*1.15+vec3(fr)*ver*(1.-met*.6))*(.3+.7*ao)+ekLuz;
gl_FragColor=vec4(cor,1.);
#include <colorspace_fragment>
}`;
const VA=`varying vec3 vN,vP;varying vec2 vUv;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;vUv=uv;gl_Position=projectionMatrix*viewMatrix*p;}`;
const FA=`uniform sampler2D uFolha;uniform float uNF,uLinha;varying vec3 vN,vP;varying vec2 vUv;
${LUZ}void main(){vec4 t=texture2D(uFolha,vec2(vUv.x,(vUv.y+uLinha)/uNF));if(t.a<.02)discard;t.rgb/=t.a;t.rgb=t.rgb*(t.rgb*(t.rgb*.305306011+.682171111)+.012522878);vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float nv=max(dot(N,V),0.);
vec3 cor=t.rgb*difusa(N,1.)+vec3(.04)*brilho(N,V,.3,1.)+espelho(N,V,viewMatrix)*(.04+.96*pow(1.-nv,5.))*.8;gl_FragColor=vec4(cor,t.a);
#include <colorspace_fragment>
}`;


// luz: LZ = {frente, contraA, contraB: [direção, cor, força], ceu, chao: [cor, força]}; ref = textura do reflexo. As mesmas variáveis servem ao kart e aos adesivos
export const luzes=(T3,LZ)=>{const v3=a=>new T3.Vector3(a[0],a[1],a[2]).normalize(),cl=(c,k)=>new T3.Color(c).multiplyScalar(k);
  return{uL0:{value:v3(LZ.frente[0])},uC0:{value:cl(LZ.frente[1],LZ.frente[2])},uL1:{value:v3(LZ.contraA[0])},uC1:{value:cl(LZ.contraA[1],LZ.contraA[2])},uL2:{value:v3(LZ.contraB[0])},uC2:{value:cl(LZ.contraB[1],LZ.contraB[2])},uCeu:{value:cl(LZ.ceu[0],LZ.ceu[1])},uChao:{value:cl(LZ.chao[0],LZ.chao[1])},uRef:{value:LZ.ref},uLz:{value:1}}};
const MK=[[2,'#1b1c1f',0,.62,.12],[3,'#16171a',0,.5,.1],[6,'#232325',0,.86,0],[7,'#9b9ea3',.85,.44,0],[8,'#23252a',.15,.5,.1],[13,'#6d7075',.95,.3,0],[14,'#141416',0,.55,.1]];
// kits = quantos kits ficam prontos ao mesmo tempo (1 na garagem, 2 na troca de elo: trocar de um para o outro não refaz desenho nenhum)
export function conjunto(T3,LZ,kits=1){const UL=luzes(T3,LZ),grupo=new T3.Group(),F=folhas(T3,kits),tab=tabela(T3),uK={uKit:{value:tab},uFolha:{value:F.t},uNF:{value:kits}};
  const B=bonecos(T3,1,LZ,F,tab),b=B.L[0];b.x=PX;b.z=PZ;b.y=0;b.gira=PY;b.luz=1;grupo.add(B.malha);
  const dk=kart(.24),gk=new T3.BufferGeometry(),A=(g,n,a,k)=>g.setAttribute(n,new T3.BufferAttribute(a,k));A(gk,'position',dk.pos,3);A(gk,'normal',dk.nor,3);A(gk,'uv',dk.uv,2);A(gk,'aM',dk.mat,2);gk.setIndex(new T3.BufferAttribute(dk.ind,1));
  const tPneu=telaTex(T3,64,128,pneu,{aniso:4});tPneu.wrapS=T3.RepeatWrapping;
  const pal=[],par=[],cr=new T3.Color();for(let i=0;i<15;i++){pal.push(new T3.Vector4(.02,.02,.02,0));par.push(new T3.Vector2(.6,0))}
  for(const[i,c,m,a,v]of MK){cr.set(c);pal[i].set(cr.r,cr.g,cr.b,m);par[i].set(a,v)}
  const uElo={value:new T3.Vector2()},mKart=new T3.Mesh(gk,new T3.ShaderMaterial({uniforms:{...UL,...uK,uElo,uPal:{value:pal},uPar:{value:par},uPneu:{value:tPneu}},vertexShader:VK,fragmentShader:FK(),side:T3.DoubleSide}));mKart.name='kart';
  const gK=new T3.Group();gK.position.set(KX,0,KZ);gK.rotation.y=KY;gK.scale.setScalar(ESC);gK.add(mKart);grupo.add(gK);
  const da=adesivos(),uLinha={value:0};let mAde=null;
  if(da){const ga=new T3.BufferGeometry();A(ga,'position',da.pos,3);A(ga,'normal',da.nor,3);A(ga,'uv',da.uv,2);ga.setIndex(new T3.BufferAttribute(da.ind,1));
    mAde=new T3.Mesh(ga,new T3.ShaderMaterial({uniforms:{...UL,...uK,uLinha},vertexShader:VA,fragmentShader:FA,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));mAde.renderOrder=2;mAde.name='adesivos';gK.add(mAde)}
  const vagas=[];let atual=-1;
  const usa=i=>{const v=vagas[i];if(!v||i===atual)return;atual=i;const l=linhaDe(v);B.pinta(b,l,i,v.dono);uElo.value.set(l??0,l==null?1:0);uLinha.value=i};
  // prepara o kit na vaga i (desenha a folha de adesivos) sem mostrar; usa(i) mostra. d = {nome, kart, elo, dono (versão da skin do dono), liso}. Devolve uma promessa se ainda falta chegar a imagem de um patrocinador
  const prepara=(i,d)=>{vagas[i]=d;if(i===atual)atual=-1;return F.pinta(i,d)};
  return{grupo,UL,B,b,gK,mKart,mAde,da,usa,prepara,veste:d=>{const p=prepara(0,d);usa(0);return p},texturas:[F.t,tab,tPneu,LZ.ref].filter(Boolean)}}
