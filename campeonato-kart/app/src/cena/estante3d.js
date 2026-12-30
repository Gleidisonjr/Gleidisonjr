// Estante 3D da sala de troféus. Peças feitas por código (torno e extrusão), metal por "matcap" desenhado em canvas (uma leitura de textura por pixel),
// uma chamada por tipo de peça (instâncias, cor do metal por instância). Sem sombra real: mancha escura sob cada peça.
// Só desenha quando algo muda (arrasto, inércia, entrada): parada, a cena não gasta nada.
import{telaTex,sua,lerp}from'./tres.js';
import{forma}from'./pecas.js';

const TINTA={ouro:'#ffc832',prata:'#dfe4ea',bronze:'#d08a4e'},NIVEL=['#c77a45','#b9c0ca','#f3bd1d','#8fdcd2','#76bfff','#ff7a1f'],FAMILIA={gloria:'#c30f18',reg:'#1f63c4',evo:'#0b8579',zoa:'#ffd61f'};
const PRAT=[1.44,.78,.12],ESP=.036,ZF=.17,ZT=-.22,TOPO=2.1; // altura do tampo de cada prateleira (0 = a de cima), espessura, frente, fundo
// tamanho de cada forma: passo na prateleira, raio e altura da base, altura total (para o toque e a sombra)
const TAM={taca:{p:.31,rb:.088,hb:.075,h:.44},copa:{p:.25,rb:.07,hb:.05,h:.4},vitoria:{p:.2,rb:.056,hb:.035,h:.3},eleito:{p:.2,rb:.05,hb:.03,h:.3},volta:{p:.2,rb:.05,hb:.03,h:.31},recorde:{p:.26,rb:.085,hb:.022,h:.2}};

// reflexo de metal polido (mapa esférico em tons de cinza; a cor vem da instância)
const metal=(x,w)=>{let g=x.createRadialGradient(w*.4,w*.34,w*.02,w*.5,w*.5,w*.62);g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#c9c9c9');g.addColorStop(.6,'#6c6c6c');g.addColorStop(1,'#1c1c1c');x.fillStyle=g;x.fillRect(0,0,w,w);
  x.filter=`blur(${w*.025}px)`;x.fillStyle='rgba(16,16,16,.8)';x.beginPath();x.ellipse(w*.5,w*.77,w*.6,w*.05,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(w*.5,w*.86,w*.42,w*.03,0,0,7);x.fill();
  x.filter=`blur(${w*.02}px)`;x.fillStyle='#fff';x.beginPath();x.ellipse(w*.36,w*.25,w*.13,w*.07,-.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(w*.8,w*.5,w*.03,w*.2,0,0,7);x.fill();x.filter='none'};
const fosco=(x,w)=>{const g=x.createRadialGradient(w*.4,w*.3,w*.02,w*.5,w*.5,w*.6);g.addColorStop(0,'#5a5d66');g.addColorStop(.4,'#26282d');g.addColorStop(1,'#0b0c0e');x.fillStyle=g;x.fillRect(0,0,w,w)};
const parede=(x,w,h)=>{x.fillStyle='#0c0d10';x.fillRect(0,0,w,h);x.save();x.transform(1,0,-.2126,1,0,0);for(let i=-1;i<9;i++){x.fillStyle=i%2?'rgba(255,213,0,.05)':'rgba(255,255,255,.022)';x.fillRect(i*w/4+h*.2126,0,w/8,h)}x.restore();
  // clarão da fita de LED embaixo de cada prateleira
  for(const y of[TOPO,...PRAT.slice(0,2)]){const Y=h*(1-(y-ESP)/2.3),g=x.createLinearGradient(0,Y,0,Y+h*.2);g.addColorStop(0,'rgba(255,220,90,.42)');g.addColorStop(.35,'rgba(255,213,0,.12)');g.addColorStop(1,'rgba(255,213,0,0)');x.fillStyle=g;x.fillRect(0,Y,w,h*.2)}};
const mancha=(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(0,0,0,.7)');g.addColorStop(.5,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,w)};

export function cenaEstante(P,D,o={}){const T3=P.T3,R=P.R,S=P.cena(new T3.Scene()),C=new T3.PerspectiveCamera(32,1,.3,40);R.setClearColor(0x08090b,1);
  const V2=(a,b)=>new T3.Vector2(a,b),torno=(p,n=24)=>new T3.LatheGeometry(p.map(q=>V2(q[0],q[1])),n);
  // junta geometrias (posição e normal) numa só
  const junta=L=>{const gs=L.map(g=>{const n=g.index?g.toNonIndexed():g;if(n!==g)g.dispose();return n});let n=0;gs.forEach(g=>n+=g.attributes.position.count);const p=new Float32Array(n*3),nr=new Float32Array(n*3);let k=0;gs.forEach(g=>{p.set(g.attributes.position.array,k*3);nr.set(g.attributes.normal.array,k*3);k+=g.attributes.position.count;g.dispose()});
    const r=new T3.BufferGeometry();r.setAttribute('position',new T3.BufferAttribute(p,3));r.setAttribute('normal',new T3.BufferAttribute(nr,3));return r};
  const ext=(sh,d,b=.003)=>new T3.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:6,steps:1});
  // ───── formas (metros; y = 0 é o topo da base)
  const det=(n,a,b,c)=>n>24?c:n>12?b:a; // muitas peças iguais → menos segmentos por peça (teto de triângulos da cena)
  const FORMA={
    taca(){const a=new T3.TorusGeometry(.05,.0078,6,12,3.5).rotateZ(-1.75).translate(.098,.262,0);return junta([torno([[0,0],[.06,0],[.062,.012],[.032,.03],[.015,.05],[.015,.105],[.027,.12],[.015,.135],[.03,.152],[.074,.19],[.098,.25],[.106,.335],[.11,.345],[.101,.338],[.092,.262],[.06,.2],[0,.178]],28),a,a.clone().rotateY(Math.PI)])},
    copa(n){return torno([[0,0],[.052,0],[.053,.009],[.014,.03],[.012,.13],[.022,.142],[.012,.154],[.03,.17],[.068,.21],[.088,.285],[.084,.345],[.078,.34],[.081,.285],[.052,.215],[0,.19]],det(n,26,18,14))},
    vitoria(n){return torno([[0,0],[.036,0],[.036,.012],[.023,.022],[.023,.118],[.036,.128],[.036,.14],[.02,.15],[.05,.18],[.063,.245],[.066,.256],[.059,.25],[.046,.19],[0,.172]],det(n,22,16,12))},
    eleito(){const s=new T3.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.037:.088;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
      return junta([ext(s,.02,.005).translate(0,.185,-.01),new T3.CylinderGeometry(.007,.01,.11,8).translate(0,.055,0),new T3.CylinderGeometry(.016,.016,.008,12).translate(0,.004,0)])},
    volta(n){const y=.185;return junta([new T3.TorusGeometry(.068,.012,det(n,8,6,5),det(n,26,20,14)).translate(0,y,0),new T3.CylinderGeometry(.058,.058,.008,det(n,24,18,14)).rotateX(Math.PI/2).translate(0,y,-.002),new T3.BoxGeometry(.007,.044,.005).translate(0,y+.02,.006),new T3.BoxGeometry(.007,.032,.005).translate(0,.014,0).rotateZ(-2.1).translate(0,y,.006),
      new T3.CylinderGeometry(.011,.011,.03,10).translate(0,y+.09,0),new T3.CylinderGeometry(.02,.02,.01,12).translate(0,y+.108,0),new T3.CylinderGeometry(.007,.01,.11,8).translate(0,.055,0),new T3.CylinderGeometry(.016,.016,.008,12).translate(0,.004,0)])},
    recorde(){const s=new T3.Shape(),w=.1,h=.068,r=.012;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
      const seta=x=>{const c=new T3.Shape();c.moveTo(x,-.036);c.lineTo(x+.034,0);c.lineTo(x,.036);c.lineTo(x+.022,.036);c.lineTo(x+.056,0);c.lineTo(x+.022,-.036);return ext(c,.006,.0015).translate(0,0,.012)};
      return junta([ext(s,.01).translate(0,0,0),seta(-.062),seta(-.012)].map(g=>g.rotateX(-.3).translate(0,.086,-.012)).concat([new T3.BoxGeometry(.14,.012,.05).translate(0,.006,-.006)]))}};
  const nPecas=D.grupos.reduce((a,g)=>a+g.itens.length,0),gBase=torno([[0,0],[1,0],[1,.8],[.93,1],[0,1]],det(nPecas,22,16,12));
  const tMetal=telaTex(T3,256,256,x=>metal(x,256)),tFosco=telaTex(T3,64,64,x=>fosco(x,64)),mMetal=new T3.MeshMatcapMaterial({matcap:tMetal}),mBase=new T3.MeshMatcapMaterial({matcap:tFosco,color:0xffffff});

  // ───── arrumação: cada grupo começa onde o anterior da mesma prateleira acabou
  const pecas=[],rot=[],fim=[.12,.12,.12],ppm=Math.max(90,P.h/2.2),larR=g=>((g.nome.length+(g.itens.length>1?String(g.itens.length).length+1:0))*6.6+14)/ppm; // px por metro na tela; largura do rótulo em metros
  for(const g of D.grupos){const ini=fim[g.prat];g.itens.forEach(it=>{const f=forma(it.tipo),t=TAM[f],e=it.tipo==='campeao'?1.12:it.tipo==='terceiro'?.93:1;pecas.push({it,f,t,e,x:fim[g.prat]+t.p*e/2,y:PRAT[g.prat],z:-.02,pulo:0});fim[g.prat]+=t.p*e});fim[g.prat]=Math.max(fim[g.prat],ini+larR(g));rot.push({nome:g.nome,n:g.itens.length,x:ini+.02,x1:fim[g.prat],y:(g.prat?PRAT[g.prat-1]:TOPO)-ESP-.012,p:g.prat});fim[g.prat]+=.1}
  const LP=Math.max(1.36,...fim.map(v=>v+.02)),NM=D.medalhas.length,COL=NM>30?6:NM>12?5:4,PM=.158,LQ=NM?COL*PM+.16:0,X0Q=LP+.2,LT=NM?X0Q+LQ+.1:LP; // largura das prateleiras, quadro das medalhas, largura total
  // ───── móvel: prateleiras, laterais, fitas de LED e moldura do quadro numa malha só (cor no vértice)
  {const p=[],c=[],ix=[],cx=(x0,y0,z0,x1,y1,z1,ct,cf,cl)=>{const f=(a,b,d,e,co)=>{const n=p.length/3;p.push(...a,...b,...d,...e);const k=new T3.Color(co);for(let i=0;i<4;i++)c.push(k.r,k.g,k.b);ix.push(n,n+1,n+2,n,n+2,n+3)};
      f([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],ct);f([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],cf);f([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],cl||cf);f([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],cl||cf);f([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],'#08090a')};
    for(const y of PRAT){cx(-.06,y-ESP,ZT,LP+.06,y,ZF,'#2b2d33','#141518');cx(-.06,y-ESP-.012,ZF-.03,LP+.06,y-ESP,ZF-.012,'#ffd500','#ffd500')}
    cx(-.06,TOPO-ESP,ZT,LP+.06,TOPO,ZF,'#1c1d21','#141518');cx(-.06,TOPO-ESP-.012,ZF-.03,LP+.06,TOPO-ESP,ZF-.012,'#ffd500','#ffd500');
    cx(-.1,0,ZT,-.06,TOPO,ZF,'#1c1d21','#1b1c20','#101114');cx(LP+.06,0,ZT,LP+.1,TOPO,ZF,'#1c1d21','#1b1c20','#101114');cx(-.1,-.3,ZT,LP+.1,PRAT[2]-ESP,ZF+.02,'#1c1d21','#0e0f11');
    if(NM){const lin=Math.ceil(NM/COL),hq=lin*PM+.18,y1=Math.min(TOPO,PRAT[2]+hq+.36),y0=y1-hq,x1=X0Q+LQ,b=.022;D.quadro={x0:X0Q,x1,y0,y1};
      cx(X0Q,y0,ZT,x1,y1,ZT+.03,'#101114','#0f1013');cx(X0Q-b,y1,ZT,x1+b,y1+b,ZT+.05,'#ffd500','#d4b000');cx(X0Q-b,y0-b,ZT,x1+b,y0,ZT+.05,'#ffd500','#d4b000');cx(X0Q-b,y0,ZT,X0Q,y1,ZT+.05,'#ffd500','#d4b000');cx(x1,y0,ZT,x1+b,y1,ZT+.05,'#ffd500','#d4b000');rot.push({nome:'Medalhas',n:NM,x:X0Q-b,x1:x1,y:y1+b+.075,q:1,p:9})}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.setIndex(ix);S.add(new T3.Mesh(g,new T3.MeshBasicMaterial({vertexColors:true})))}
  {const t=telaTex(T3,512,512,parede,{aniso:2});t.wrapS=T3.RepeatWrapping;const L=LT+8;t.repeat.set(L/2.3,1);const m=new T3.Mesh(new T3.PlaneGeometry(L,2.3),new T3.MeshBasicMaterial({map:t}));m.position.set(LT/2,1.15,ZT-.002);S.add(m)}
  // ───── peças por instância
  const o3=new T3.Object3D(),cor=new T3.Color(),lotes={};let nTris=0;
  const poe=(m,i,x,y,z,sx,sy,sz)=>{o3.position.set(x,y,z);o3.scale.set(sx,sy,sz);o3.rotation.set(0,0,0);o3.updateMatrix();m.setMatrixAt(i,o3.matrix)};
  if(pecas.length){const mB=new T3.InstancedMesh(gBase,mBase,pecas.length),mS=new T3.InstancedMesh(new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({map:telaTex(T3,64,64,x=>mancha(x,64),{semMip:1}),transparent:true,depthWrite:false}),pecas.length);mS.renderOrder=1;
    pecas.forEach((q,i)=>{poe(mB,i,q.x,q.y,q.z,q.t.rb*q.e,q.t.hb*q.e,q.t.rb*q.e);poe(mS,i,q.x,q.y+.003,q.z+.01,q.t.rb*q.e*3.4,1,q.t.rb*q.e*2.9);q.i=(lotes[q.f]??=[]).push(q)-1});S.add(mS,mB);
    for(const f in lotes){const L=lotes[f],g=FORMA[f](L.length),m=new T3.InstancedMesh(g,mMetal,L.length);L.forEach((q,i)=>{poe(m,i,q.x,q.y+q.t.hb*q.e,q.z,q.e,q.e,q.e);m.setColorAt(i,cor.set(TINTA[q.it.metal]||TINTA.ouro))});m.instanceColor.needsUpdate=true;m.userData.f=f;lotes[f].m=m;S.add(m)}}
  // medalhas no quadro: aro na cor do nível, miolo na cor da família; a secreta que quem olha não ganhou é um disco trancado (cinza e preto), sem a cor do nível nem da família
  if(NM){const q=D.quadro,gA=torno([[1,-.5],[1,.2],[.9,.5],[.74,.5],[.74,.2]],18).rotateX(Math.PI/2),gM=new T3.CircleGeometry(.74,18).translate(0,0,.25),mA=new T3.InstancedMesh(gA,mMetal,NM),mM=new T3.InstancedMesh(gM,new T3.MeshMatcapMaterial({matcap:tMetal}),NM),r=PM*.42;
    D.medalhas.forEach((m,i)=>{const x=q.x0+.08+PM/2+(i%COL)*PM,y=q.y1-.09-PM/2-Math.floor(i/COL)*PM;poe(mA,i,x,y,ZT+.045,r,r,.026);mA.setColorAt(i,cor.set(m.fechada?'#5b616b':NIVEL[m.nivel]||NIVEL[0]));poe(mM,i,x,y,ZT+.05,r,r,.026);mM.setColorAt(i,cor.set(m.fechada?'#15171b':FAMILIA[m.b.f]||'#888'))});mA.instanceColor.needsUpdate=mM.instanceColor.needsUpdate=true;S.add(mA,mM)}

  // ───── câmera: percorre a estante de lado a lado; nas pontas (ou com pouca coisa) o arrasto gira
  const st={x:0,vx:0,yaw:-.3,alvo:null,t:0,suja:true,hw:1};let x0=0,x1=0;
  const limites=()=>{const tf=Math.tan(16*Math.PI/180),asp=P.w/P.h,hh=1.1,hw=hh*asp;st.hw=hw;st.d=hh/tf;const a=-.14+hw,b=LT+.14-hw;if(a<b){x0=a;x1=b}else x0=x1=LT/2};
  limites();st.x=x0;
  const poeCam=()=>{C.aspect=P.w/P.h;C.fov=32;const y=1.04;C.position.set(st.x+Math.sin(st.yaw)*st.d,y+.06,Math.cos(st.yaw)*st.d);C.lookAt(st.x,y,0);C.updateProjectionMatrix();C.updateMatrixWorld()};
  const v=new T3.Vector3(),tela=(x,y,z)=>{v.set(x,y,z).project(C);return[(v.x*.5+.5)*P.w,(.5-v.y*.5)*P.h,v.z]};
  let entrada=o.calmo?1:0;if(o.calmo)st.yaw=0;
  function quadro(dt){let mexe=false;
    if(entrada<1){entrada=Math.min(1,entrada+dt/1.1);st.yaw=lerp(-.3,0,sua(0,1,entrada));mexe=true}
    if(!st.pega){if(st.alvo!=null){const d=st.alvo-st.x;st.x+=d*Math.min(1,dt*7);if(Math.abs(d)<.002)st.alvo=null;mexe=true}
      else if(Math.abs(st.vx)>.01){st.x+=st.vx*dt;st.vx*=Math.exp(-dt*4.2);mexe=true}
      if(st.x<x0){st.x=lerp(st.x,x0,Math.min(1,dt*10));st.vx=0;mexe=Math.abs(st.x-x0)>.001||mexe}else if(st.x>x1){st.x=lerp(st.x,x1,Math.min(1,dt*10));st.vx=0;mexe=Math.abs(st.x-x1)>.001||mexe}
      if(entrada>=1&&Math.abs(st.yaw)>.002&&st.livre!==true){st.yaw*=Math.exp(-dt*5);mexe=true}}
    // pulo da peça tocada
    for(const q of pecas)if(q.pulo>0){q.pulo=Math.max(0,q.pulo-dt/.42);const k=Math.sin((1-q.pulo)*Math.PI),m=lotes[q.f].m,e=q.e*(1+.1*k);poe(m,q.i,q.x,q.y+q.t.hb*q.e+.035*k,q.z,e,e,e);m.instanceMatrix.needsUpdate=true;mexe=true}
    if(mexe||st.suja){st.suja=false;poeCam();R.render(S,C);o.desenhou?.()}
    if(!mexe&&!st.pega)P.pausa(true)}
  const acorda=()=>{st.suja=true;P.pausa(false)};
  P.aoMedir=()=>{limites();st.x=Math.min(x1,Math.max(x0,st.x));acorda()};
  P.laco(quadro);
  // gesto: dx em pixels do canvas; fora dos limites vira giro
  const mPx=()=>2*st.hw/P.w;
  return{cena:S,camera:C,pecas,rotulos:rot,largura:LT,
    pega(){st.pega=true;st.vx=0;st.alvo=null;acorda()},
    arrasta(dx){const m=-dx*mPx(),nx=st.x+m;if(nx<x0||nx>x1){st.x=Math.min(x1,Math.max(x0,nx));st.yaw=Math.max(-.42,Math.min(.42,st.yaw+(nx<x0?-1:1)*Math.abs(dx)*.0035))}else{st.x=nx;st.yaw*=.9}acorda()},
    solta(vpx){st.pega=false;st.vx=Math.max(-6,Math.min(6,-vpx*mPx()));acorda()},
    // toque em (px,py) do canvas → peça, 'quadro' ou null
    toca(px,py){poeCam();let m=null,md=1e9;for(const q of pecas){const h=q.t.h*q.e,a=tela(q.x,q.y+h*.5,q.z),b=tela(q.x,q.y+h,q.z),r=Math.max(24,Math.abs(a[1]-b[1])*1.15),d=Math.hypot(px-a[0],(py-a[1])*.8);if(d<r&&d<md){md=d;m=q}}
      if(m){m.pulo=1;acorda();return m.it}
      if(D.quadro){const a=tela(D.quadro.x0,D.quadro.y1,ZT),b=tela(D.quadro.x1,D.quadro.y0,ZT);if(px>Math.min(a[0],b[0])-8&&px<Math.max(a[0],b[0])+8&&py>a[1]-8&&py<b[1]+8)return'quadro'}return null},
    // onde está cada rótulo de grupo na tela (para os nomes em HTML): [x, y, visível]
    onde(r){const a=tela(r.x,r.y,r.q?ZT+.05:ZF-.02),b=tela(r.x1,r.y,r.q?ZT+.05:ZF-.02);return[a[0],a[1],a[2]<1&&a[0]<P.w+40&&b[0]>70,b[0]]},
    vaiPara(x){st.alvo=Math.min(x1,Math.max(x0,x));acorda()},get pos(){return st.x},get lim(){return[x0,x1]},mede:()=>{acorda();P.um()}}}
