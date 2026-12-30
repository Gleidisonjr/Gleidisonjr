// Troca de elo em 3D: o piloto e o kart com o kit do elo antigo; uma faixa de luz varre os dois e, por onde passa, fica o kit do elo novo
// (kart, macacão, luvas e, por último, o capacete). Subida: a faixa sobe do chão, estoura em festa (raios, confete, piloto de braços para cima).
// Queda: a faixa desce devagar do capacete ao chão, luz fria, piloto parado, sem festa.
// A troca é um corte de tela (tesoura): enquanto a faixa anda, a cena é desenhada em duas metades, uma com cada kit. Nada de malha a mais nem de sombreador próprio;
// fora desse segundo e pouco, desenha uma vez só. A metade de cima deixa de desenhar o kart quando a faixa já passou dele.
// A cena é função do tempo: a tela (elo.js) é dona do relógio e chama poe(t); assim pular, pausar e fotografar um instante dão sempre o mesmo quadro.
import{conjunto,KX,KZ,PX,PZ,ESC}from'./conjunto.js';
import{fazPose,mistura}from'./boneco.js';
import{telaTex,sua,lerp}from'./tres.js';
import{tomDe}from'./kit.js';

// tempos (s): T1 a faixa começa, T2 o kit novo está inteiro, TF acaba
export const TEMPOS=sobe=>sobe?{T1:1.35,T2:2.55,TF:5.8}:{T1:1.35,T2:2.75,TF:4.9};
const DX=.06; // o conjunto, um tico para o lado, fica no meio do quadro
const YB=-.06,YA=1.98; // altura (m) em que a faixa começa e termina na subida

const fundo=(x,w,h,sobe,cor)=>{x.fillStyle='#050608';x.fillRect(0,0,w,h);
  let g=x.createRadialGradient(w/2,h*.46,0,w/2,h*.46,w*.75);g.addColorStop(0,cor);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=sobe?.42:.26;x.fillStyle=g;x.fillRect(0,0,w,h);x.globalAlpha=1;
  x.save();x.transform(1,0,-.2126,1,0,0);for(let i=-2;i<16;i++){x.fillStyle=i%2?(sobe?'rgba(255,213,0,.075)':'rgba(255,255,255,.035)'):'rgba(255,255,255,.02)';x.fillRect(i*w/7+h*.2,0,w/14,h)}x.restore();
  g=x.createRadialGradient(w/2,h*.46,w*.25,w/2,h*.5,w*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.85)');x.fillStyle=g;x.fillRect(0,0,w,h)};
const raios=(x,w)=>{const c=w/2;x.translate(c,c);for(let i=0;i<14;i++){x.rotate(Math.PI*2/14);const g=x.createLinearGradient(0,0,0,-c);g.addColorStop(0,'rgba(255,225,120,0)');g.addColorStop(.3,'rgba(255,225,120,.42)');g.addColorStop(1,'rgba(255,213,0,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(-c*(i%2?.05:.085),-c);x.lineTo(c*(i%2?.05:.085),-c);x.fill()}};
// chão: disco de luz e as sombras de contato do kart e do piloto (parados: quem anda é a câmera)
const LP=5,chao=(x,w)=>{const m=w/LP,c=w/2,P=(X,Z)=>[c+(X+DX)*m,c+Z*m];x.clearRect(0,0,w,w);let g=x.createRadialGradient(c,c,m*.2,c,c,m*2.4);g.addColorStop(0,'rgba(96,98,108,.95)');g.addColorStop(.5,'rgba(48,50,57,.85)');g.addColorStop(1,'rgba(10,11,14,0)');x.fillStyle=g;x.fillRect(0,0,w,w);
  x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=.02*m;x.beginPath();x.arc(c,c,m*1.72,0,7);x.stroke();
  x.save();x.translate(...P(KX,KZ));x.rotate(-.66);x.filter=`blur(${Math.round(m*.1)}px)`;x.fillStyle='rgba(0,0,0,.7)';x.beginPath();x.roundRect(-.5*m*ESC,-.9*m*ESC,m*ESC,1.8*m*ESC,m*.16);x.fill();x.filter=`blur(${Math.round(m*.045)}px)`;x.fillStyle='rgba(0,0,0,.8)';for(const[a,b,pw,pl]of[[.5,.45,.14,.28],[-.5,.45,.14,.28],[.53,-.58,.2,.3],[-.53,-.58,.2,.3]]){x.beginPath();x.roundRect((a-pw/2)*m*ESC,(b-pl/2)*m*ESC,pw*m*ESC,pl*m*ESC,m*.03);x.fill()}x.restore();
  x.save();x.translate(...P(PX,PZ));x.scale(1,.7);x.filter=`blur(${Math.round(m*.07)}px)`;g=x.createRadialGradient(0,0,0,0,0,m*.4);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.6,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,m*.4,0,7);x.fill();x.restore();x.filter='none'};
// reflexo de palco (mapa esférico): painéis de luz em cima, chão claro embaixo (os capacetes de metal não podem ficar pretos), luz de lado amarela na subida e neutra na queda
const reflexoElo=(T3,sobe)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#6a7486');g.addColorStop(.38,'#2c323d');g.addColorStop(.62,'#1b1e24');g.addColorStop(1,sobe?'#5a4a1e':'#3a3d44');x.fillStyle=g;x.fillRect(0,0,256,256);
  x.filter='blur(7px)';x.fillStyle='#fff';x.beginPath();x.roundRect(46,24,110,36,10);x.fill();x.fillStyle='#e6eeff';x.beginPath();x.roundRect(168,40,48,22,8);x.fill();
  x.filter='blur(12px)';x.fillStyle=sobe?'#ffd500':'#dfe6f2';x.beginPath();x.ellipse(244,150,15,72,0,0,7);x.fill();x.fillStyle='#9fc0ff';x.beginPath();x.ellipse(10,138,13,62,0,0,7);x.fill();
  x.filter='blur(18px)';x.fillStyle=sobe?'#a08638':'#7d838f';x.beginPath();x.ellipse(128,246,100,20,0,0,7);x.fill();x.filter='none';const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.generateMipmaps=true;return t};
const easeOut=u=>1-(1-u)**3,cl=u=>Math.min(1,Math.max(0,u));

// ───── poses: de pé (as duas), braços para cima (subida), cabeça baixa olhando a roupa (o meio da troca)
const pernas={coxaE:[1.58,0,.02],pernaE:[-.68,0,0],peE:[-.04,0,0],coxaD:[1.58,0,-.02],pernaD:[-.68,0,0],peD:[-.04,0,0]};
const solto={bracoE:{dir:[.2,-.96,.03]},antE:{dir:[.1,-.93,.32]},bracoD:{dir:[-.2,-.96,.03]},antD:{dir:[-.1,-.93,.32]}};
const DESC={pe:{bacia:[.36,0,0],coluna:[.02,0,0],peito:[-.06,0,0],cabeca:[-.3,.1,0],...pernas,...solto},
  olha:{bacia:[.36,0,0],coluna:[.05,0,0],peito:[.02,0,0],cabeca:[.02,.05,0],...pernas,bracoE:{dir:[.3,-.93,.12]},antE:{dir:[.22,-.7,.62]},bracoD:{dir:[-.3,-.93,.12]},antD:{dir:[-.22,-.7,.62]}},
  v1:{bacia:[.33,0,0],coluna:[-.02,0,0],peito:[-.12,0,0],cabeca:[-.36,0,0],...pernas,bracoE:{dir:[.5,.86,.08]},antE:{dir:[.22,.97,.02]},bracoD:{dir:[-.5,.86,.08]},antD:{dir:[-.22,.97,.02]}},
  v2:{bacia:[.35,0,0],coluna:[0,0,0],peito:[-.1,0,0],cabeca:[-.34,0,0],...pernas,bracoE:{dir:[.62,.76,.14]},antE:{dir:[.4,.9,.1]},bracoD:{dir:[-.62,.76,.14]},antD:{dir:[-.4,.9,.1]}}};

// M = {de, para (0 a 9), subiu, nome, kart (número do kart da bateria, ou null)}
export function cenaElo(P,M){const T3=P.T3,R=P.R,S=P.cena(new T3.Scene()),C=new T3.PerspectiveCamera(30,1,.1,40);R.setClearColor(0x050608,1);
  const k3=(c,k)=>new T3.Color(c).multiplyScalar(k),tRefS=reflexoElo(T3,1),tRefQ=reflexoElo(T3,0),LZ={ref:tRefS,frente:[[-.15,.65,.75],'#fff3dc',1.5],contraA:[[-.85,.4,-.5],'#ffd500',1.3],contraB:[[.85,.5,-.45],'#b8d0ff',1.2],ceu:['#8d9cc0',.46],chao:['#7a6830',.34]};
  const Q=conjunto(T3,LZ,2),{UL,B,b}=Q;Q.grupo.position.x=DX;S.add(Q.grupo);const PO={};for(const k in DESC)PO[k]=fazPose(T3,B.piv,DESC[k]);
  // fundo, raios, chão, faixa de luz e confete
  const mb=(t,x={})=>new T3.MeshBasicMaterial({map:t,...x}),som=x=>({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,...x});
  const cF=document.createElement('canvas');cF.width=512;cF.height=1024;const xF=cF.getContext('2d'),tF=new T3.CanvasTexture(cF);tF.colorSpace=T3.SRGBColorSpace;tF.generateMipmaps=false;tF.minFilter=T3.LinearFilter;
  const mF=new T3.Mesh(new T3.PlaneGeometry(1,2),mb(tF,{depthWrite:false,depthTest:false}));mF.renderOrder=-3;S.add(mF);
  const mR=new T3.Mesh(new T3.PlaneGeometry(6,6),mb(telaTex(T3,256,256,x=>raios(x,256),{semMip:1}),som()));mR.renderOrder=-2;S.add(mR);
  const tCh=telaTex(T3,512,512,x=>chao(x,512),{aniso:4}),mCh=new T3.Mesh(new T3.PlaneGeometry(LP,LP).rotateX(-Math.PI/2),mb(tCh,{transparent:true,depthWrite:false}));mCh.renderOrder=-1;S.add(mCh);
  // faixa: um traço claro com halo, sempre de frente para a câmera
  const mL=new T3.Mesh(new T3.PlaneGeometry(1,1),mb(telaTex(T3,64,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.38,'rgba(255,255,255,.12)');g.addColorStop(.485,'rgba(255,255,255,.7)');g.addColorStop(.5,'rgba(255,255,255,1)');g.addColorStop(.515,'rgba(255,255,255,.7)');g.addColorStop(.62,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-in';const k=x.createLinearGradient(0,0,w,0);k.addColorStop(0,'rgba(0,0,0,0)');k.addColorStop(.2,'#000');k.addColorStop(.8,'#000');k.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=k;x.fillRect(0,0,w,h)},{semMip:1}),som({depthTest:false})));mL.renderOrder=6;S.add(mL);
  // anel que abre no chão quando o kit novo fica inteiro
  const mA=new T3.Mesh(new T3.RingGeometry(.96,1,64).rotateX(-Math.PI/2),new T3.MeshBasicMaterial(som({color:0xffd500,side:T3.DoubleSide})));mA.position.y=.02;S.add(mA);
  const NC=130,gC=new T3.InstancedBufferGeometry();gC.setAttribute('position',new T3.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));gC.setIndex([0,1,2,0,2,3]);
  {const s=new Float32Array(NC*4),c=new Float32Array(NC*3),cs=[[1,.84,0],[1,.84,0],[1,1,1],[.93,.93,.93],[.08,.08,.09]];let r=777;const rn=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<NC;i++){s[i*4]=rn();s[i*4+1]=rn();s[i*4+2]=rn();s[i*4+3]=rn();c.set(cs[i%cs.length],i*3)}gC.setAttribute('aS',new T3.InstancedBufferAttribute(s,4));gC.setAttribute('aCor',new T3.InstancedBufferAttribute(c,3));gC.instanceCount=NC}
  const uT={value:0};
  const mC=new T3.Mesh(gC,new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:{uT},
    vertexShader:`attribute vec4 aS;attribute vec3 aCor;uniform float uT;varying vec3 vC;varying float vL;
void main(){float t=max(uT-aS.w*.35,0.),ang=aS.x*6.2832,v=.6+aS.z*.9;vec3 c=vec3(cos(ang)*v*(1.-exp(-t*1.6))*1.7,.8+(1.1+aS.y*1.5)*(1.-exp(-t*2.2))-.42*t*t*(.6+aS.z*.5),-.5+sin(ang)*v*(1.-exp(-t*1.6))*.9);
float a=t*(3.+aS.x*4.)+aS.y*6.,b=t*(2.+aS.y*5.);vec3 p=position*vec3(.06,.037,1.);p=vec3(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a),0.);p=vec3(p.x,p.y*cos(b),p.y*sin(b));
float on=step(1e-4,uT)*step(.02,c.y);vL=.55+.45*abs(cos(b));vC=aCor;gl_Position=projectionMatrix*viewMatrix*vec4(c+p*on,1.);}`,
    fragmentShader:'varying vec3 vC;varying float vL;void main(){gl_FragColor=vec4(vC*vL,1.);\n#include <colorspace_fragment>\n}'}));mC.frustumCulled=false;mC.visible=false;S.add(mC);

  let Mx=M,TT=TEMPOS(M.subiu),tAt=0;const livre={t:.12,b:.36,b0:.1};
  function troca(m){Mx=m;TT=TEMPOS(m.subiu);const d={nome:m.nome,kart:m.kart};Q.prepara(0,{...d,elo:m.de});Q.prepara(1,{...d,elo:m.para});xF.setTransform(1,0,0,1,0,0);fundo(xF,512,1024,m.subiu,tomDe(m.para));tF.needsUpdate=true;
    const fria=!m.subiu;UL.uRef.value=B.U.uRef.value=fria?tRefQ:tRefS;for(const[k,q,f,ff]of[['uC1','#ffd500',1.3,1],['uC0','#fff3dc',1.5,1.35]]){const v=k3(fria?(k==='uC1'?'#9fb4d8':'#eef2f8'):q,fria?ff:f);UL[k].value.copy(v);B.U[k].value.copy(v)}
    mL.material.color.set(fria?0x9fb6e0:0xffe680);mA.material.color.set(0xffd500)}
  // câmera: o conjunto (com folga para os braços erguidos) cabe na faixa livre da tela
  const vd=new T3.Vector3(),v1=new T3.Vector3(),alvo=[0,.9,0];
  const poeCam=t=>{const s=Mx.subiu,kb=sua(TT.T2-.25,TT.T2+.5,t),lb=lerp(livre.b0,livre.b,kb),asp=P.w/P.h,tf=Math.tan(15*Math.PI/180),f=Math.max(.25,1-livre.t-lb),hh=lerp(1.06,s?1.24:1.06,kb),d=Math.max(1.5/(tf*asp),hh/(tf*f))*(1+.1*(1-sua(0,TT.T1,t))),oy=(lb-livre.t)*d*tf,yaw=lerp(.2,.42,sua(0,TT.TF,t)),pit=.1,cp=Math.cos(pit);alvo[1]=lerp(.9,s?1.06:.9,kb);
    const cy=alvo[1]-oy;C.aspect=asp;C.position.set(Math.sin(yaw)*cp*d,Math.max(.12,cy+Math.sin(pit)*d),Math.cos(yaw)*cp*d);C.lookAt(0,cy,0);C.updateProjectionMatrix();C.updateMatrixWorld();
    // o fundo cobre a tela com folga, de frente para a câmera; os raios ficam atrás do conjunto
    C.getWorldDirection(vd);const df=d+3,h2=2*df*tf*1.04;mF.position.copy(C.position).addScaledVector(vd,df);mF.quaternion.copy(C.quaternion);mF.scale.set(Math.max(h2/2,h2*asp),h2/2,1);v1.set(0,1.05,0).addScaledVector(vd,1.6);mR.position.copy(v1);mR.quaternion.copy(C.quaternion);return d};
  const eu=new T3.Euler(),qt=new T3.Quaternion();
  // um quadro no instante t (s)
  function poe(t){tAt=t;const s=Mx.subiu,{T1,T2}=TT,u=cl((t-T1)/(T2-T1)),dp=Math.max(0,t-T2),festa=s&&t>=T2;
    // pose: parado → olha a roupa enquanto troca → festa (subida) ou volta a olhar para a frente (queda)
    const ol=sua(T1-.25,T1+.2,t);if(festa){const w=.5-.5*Math.cos(dp/.62*Math.PI),e=sua(0,.32,dp),z=sua(2.3,3.1,dp);mistura(b,PO.v1,PO.v2,w);for(let i=0;i<16;i++){b.q[i].slerp(PO.olha[i],1-e);b.q[i].slerp(PO.pe[i],z)}b.sobe=.05*Math.abs(Math.sin(dp/.62*Math.PI))*e*(1-z)}
    else{mistura(b,PO.pe,PO.olha,s?ol:ol*(1-sua(T2+.2,T2+.9,t)));b.sobe=0}
    eu.set(.012*Math.sin(t*1.7),.03*Math.sin(t*.6),0);b.q[1].multiply(qt.setFromEuler(eu));
    const lz=sua(0,.5,t)*(s?1:t<T1?1:.92)+(festa?.55*Math.exp(-dp*4.5):0);UL.uLz.value=lz;b.luz=lz;B.escreve(b);
    mF.material.color.setScalar(sua(0,.6,t)*(t<T2?.62:s?1:.6)+(festa?.35*Math.exp(-dp*3):0));mCh.material.color.setScalar(.25+.75*sua(0,.5,t));
    poeCam(t);mR.visible=festa;if(festa){mR.material.opacity=.5*sua(0,.35,dp)*(.75+.25*Math.exp(-dp));mR.rotateZ(.12*dp);mR.scale.setScalar(.8+.2*easeOut(cl(dp/.5)))}
    const pu=cl(dp/.8);mA.visible=t>=T2&&s&&pu<1;if(mA.visible){mA.scale.setScalar(1+1.6*easeOut(pu));mA.material.opacity=.8*(1-pu)}
    mC.visible=festa;uT.value=dp;
    // faixa e corte
    const anda=u>0&&u<1,y=s?lerp(YB,YA,u*u*(3-2*u)):lerp(YA,YB,u*u*(3-2*u));mL.visible=anda;
    if(!anda){Q.usa(t<T1||u<=0?0:1);Q.gK.visible=true;R.render(S,C);return}
    // altura da faixa na tela, medida no plano do piloto
    v1.set(PX+DX,y,PZ);mL.position.set(.0,y,.9);const p0=v1.clone().project(C).y;v1.copy(mL.position).project(C);v1.y=p0;v1.unproject(C);mL.position.copy(v1);mL.quaternion.copy(C.quaternion);mL.scale.set(3.3,.5,1);
    const W=P.w,H=P.h,py=Math.round(H*(.5+.5*p0)); // px do pé da tela até a faixa
    const parte=(y0,h,novo,kart)=>{if(h<=0)return;R.setScissor(0,y0,W,h);Q.usa(novo?1:0);Q.gK.visible=kart;R.render(S,C)};
    v1.set(KX+DX+.3,.92,KZ+.3).project(C);const pk=H*(.5+.5*v1.y),q=Math.min(H,Math.max(0,py));
    R.setScissorTest(true);parte(0,q,s,true);parte(q,H-q,!s,q<pk);R.setScissorTest(false);Q.gK.visible=true}
  troca(M);poeCam(0);
  // a tela avisa a faixa livre (frações do alto e de baixo cobertas por texto)
  const area=(t,b,b0=.1)=>{livre.t=Math.min(.4,Math.max(0,t));livre.b=Math.min(.62,Math.max(0,b));livre.b0=Math.min(livre.b,Math.max(0,b0))};
  P.aoMedir=()=>poe(tAt);
  mL.material.userData.outras=[tRefS,tRefQ]; // as duas entram na conta da memória e são soltas ao fechar
  return{cena:S,camera:C,poe,troca,area,texturas:[tF,tCh,mR.material.map,mL.material.map,...Q.texturas,tRefQ]}}
