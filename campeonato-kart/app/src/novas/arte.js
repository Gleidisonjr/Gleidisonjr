// Desenho das imagens para mandar (kit do anunciante e cartaz da etapa): fontes do app, texto que encolhe para caber, cortes de 12°,
// capacete do piloto, placa de patrocinador e carimbo de exemplo. Tudo em canvas, sem pedir nada à rede.
import{S,foto,data}from'../base.js';

export const AM='#ffd500',PRETO='#0b0b0c',ASF='#24272c',CINZA='#b4bac3',COTA={ouro:'#c29510',prata:'#6a9de0',bronze:'#ad5c34'};
export const I=n=>`italic 900 ${Math.round(n)}px b-ec`,B=n=>`750 ${Math.round(n)}px b-ec`,T=(n,p=600)=>`${p} ${Math.round(n)}px b-s`;
export const fontes=async()=>{try{await Promise.all([I(80),B(40),T(34),T(34,800)].map(f=>document.fonts.load(f)))}catch(_){}};
const hex=v=>/^#[0-9a-f]{3,8}$/i.test(v||'')?v:null;
export const fig=src=>new Promise(ok=>{if(!src)return ok(null);const i=new Image();i.onload=()=>ok(i.naturalWidth?i:null);i.onerror=()=>ok(null);i.src=src});
// imagem de arquivo do app (o kart recortado): numa página aberta de arquivo solto o navegador não deixa exportar a tela pintada com ela.
// Confere antes, uma vez, e devolve null se não puder: o desenho segue sem a figura.
const limpas={};
export const figApp=src=>limpas[src]??=fig(src).then(im=>{if(!im)return null;try{const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.drawImage(im,0,0,2,2);x.getImageData(0,0,1,1);return im}catch(_){return null}});
// rosto do piloto: a foto salva pelo organizador (redonda) ou o capacete nas cores dele
export const rosto=async(n,w=240)=>{const f=foto(n);if(f&&/^data:image\//.test(f)){const im=await fig(f);if(im)return{im,foto:true}}const im=await fig('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(S.K.helm(n,w)));return im?{im,foto:false}:null};

export function quadro(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const t=(s,X,Y,f,co='#fff',al='left')=>{x.font=f;x.fillStyle=co;x.textAlign=al;x.textBaseline='alphabetic';x.fillText(String(s),X,Y)};
  const mede=(s,f)=>{x.font=f;return x.measureText(String(s)).width};
  // tamanho de letra em que o texto cabe na largura (nunca maior que n)
  const cabe=(s,f,n,larg)=>{const m=mede(s,f(n));return m>larg?n*larg/m:n};
  const pol=(co,...p)=>{x.fillStyle=co;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()};
  const ret=(co,X,Y,W,H)=>{x.fillStyle=co;x.fillRect(X,Y,W,H)};
  // faixa com os lados inclinados a 12°, como as tarjas do app
  const tarja=(co,X,Y,W,H,esq=true,dir=true)=>{const d=H*.2126;pol(co,[X+(esq?d:0),Y],[X+W,Y],[X+W-(dir?d:0),Y+H],[X,Y+H])};
  // texto em várias linhas, quebrando entre palavras
  const quebra=(s,f,larg)=>{x.font=f;const o=[];let l='';String(s).split(/\s+/).forEach(p=>{const q=l?l+' '+p:p;if(l&&x.measureText(q).width>larg){o.push(l);l=p}else l=q});if(l)o.push(l);return o};
  // letras espaçadas (rótulos pequenos em caixa alta)
  const rot=(s,X,Y,n,co=CINZA,al='left',esp=.09)=>{try{x.letterSpacing=(n*esp).toFixed(1)+'px'}catch(_){}t(String(s).toUpperCase(),X,Y,T(n,800),co,al);try{x.letterSpacing='0px'}catch(_){}};
  // desenha o rosto dentro de uma caixa (foto em círculo; capacete inteiro)
  const cara=(r,X,Y,W)=>{if(!r)return;try{if(r.foto){x.save();x.beginPath();x.arc(X+W/2,Y+W/2,W/2,0,7);x.clip();const s=Math.max(W/r.im.naturalWidth,W/r.im.naturalHeight),a=r.im.naturalWidth*s,b=r.im.naturalHeight*s;x.drawImage(r.im,X+(W-a)/2,Y+(W-b)/2,a,b);x.restore()}else x.drawImage(r.im,X,Y+W*.03,W,W*.94)}catch(_){}};
  return{c,x,t,mede,cabe,pol,ret,tarja,quebra,rot,cara}}

// placa de patrocinador, como no app: fundo e letra do anúncio, logo quando houver, nome em itálico condensado, segunda linha se couber
export async function placaC(P,a,X,Y,W,H,sub=true){const{x,t,cabe,ret}=P,pf=hex(a?.fundo)||AM,pc=hex(a?.cor)||'#000';ret(pf,X,Y,W,H);x.strokeStyle='#ffffff3d';x.lineWidth=2;x.strokeRect(X+1,Y+1,W-2,H-2);let tx=X+H*.26,lw=W-H*.52;
  if(a?.img&&/^data:image\//.test(a.img)){const im=await fig(a.img);if(im)try{const h=H*.7,w=Math.min(W*.3,im.naturalWidth*h/im.naturalHeight);x.drawImage(im,tx,Y+(H-h)/2,w,h);tx+=w+H*.2;lw-=w+H*.2}catch(_){}}
  const nome=String(a?.texto||'').trim(),s2=sub?String(a?.sub||'').trim():'',dois=!!s2&&H>=84,fs=cabe(nome,I,H*(dois?.5:.62),lw);
  t(nome,tx,Y+H*(dois?.5:.5)+fs*(dois?.1:.3),I(fs),pc);if(dois){x.globalAlpha=.86;t(s2,tx+2,Y+H*.8,T(cabe(s2,n=>T(n),H*.2,lw)),pc);x.globalAlpha=1}}
// marcas por cota dentro de uma caixa: ouro maior (até 2 por linha), prata média (até 3 por linha), bronze em linha de texto
export async function apoio(P,patros,X,Y,W,H,tinta='#fff',rotulo='Apoio'){const o=(patros?.ouro||[]).filter(a=>a?.texto),p=(patros?.prata||[]).filter(a=>a?.texto),b=(patros?.bronze||[]).filter(a=>a?.texto);if(!o.length&&!p.length&&!b.length)return false;
  const g=10,ro=Math.ceil(o.length/2),rp=Math.ceil(p.length/3),un=ro+rp*.66+(b.length?.4:0),folgas=(ro+rp+(b.length?1:0)-1)*g,rt=30,u=Math.min(124,(H-rt-folgas)/Math.max(.4,un));let y=Y+rt;
  P.rot(rotulo,X,Y+20,22,tinta);
  for(let i=0;i<ro;i++){const L=o.slice(i*2,i*2+2),w=L.length===1&&o.length===1?Math.min(W,u*5.2):(W-g)/2;for(let j=0;j<L.length;j++)await placaC(P,L[j],X+j*(w+g),y,w,u);y+=u+g}
  for(let i=0;i<rp;i++){const L=p.slice(i*3,i*3+3),w=(W-2*g)/3,h=u*.66;for(let j=0;j<L.length;j++)await placaC(P,L[j],X+j*(w+g),y,w,h,false);y+=h+g}
  if(b.length){const s=b.map(a=>String(a.texto).trim()).join('  ·  '),h=u*.4,n=P.cabe(s,q=>T(q,700),Math.min(34,h*.74),W);P.t(s,X,y+h*.5+n*.34,T(n,700),tinta)}
  return true}
// marca de exemplo: uma fita preta no canto de cima, à direita, com a palavra em amarelo (aparece sobre o amarelo e sobre o preto sem tampar o cartaz)
export function fitaExemplo(P,W,tam=1){const x=P.x;x.save();x.translate(W,0);x.rotate(Math.PI/4);const a=118*tam,h=78*tam,m=320*tam;x.fillStyle='#000';x.fillRect(-m,a,2*m,h);x.fillStyle=AM;x.fillRect(-m,a+5*tam,2*m,4*tam);x.fillRect(-m,a+h-9*tam,2*m,4*tam);
  try{x.letterSpacing=(4*tam).toFixed(1)+'px'}catch(_){}P.t('EXEMPLO',0,a+h*.5+18*tam,I(52*tam),AM,'center');try{x.letterSpacing='0px'}catch(_){}x.restore()}

// ───── textos de data, hora e valor (sem HTML: aqui é desenho)
export const quando=d=>{const o=data(d),ok=o.mes&&o.sem&&o.d>0;return{ok,dia:ok?String(o.d).padStart(2,'0'):'',mes:o.mes||'',sem:o.sem||'',feira:/^(s[áa]bado|domingo)$/.test(o.sem)?o.sem:(o.sem||'')+'-feira',num:ok?String(o.d).padStart(2,'0')+'.'+String(o.m).padStart(2,'0'):'',ano:o.y}};
export const horaTx=h=>{const m=/^(\d{1,2}):(\d\d)$/.exec(String(h||'').trim());return m?m[1].padStart(2,'0')+'h'+(m[2]==='00'?'':m[2]):''};
export const reais=v=>{if(v==null||v==='')return'';if(typeof v==='number')return'R$ '+(Number.isInteger(v)?v.toLocaleString('pt-BR'):v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}));const s=String(v).replace(/^\s*R\$\s*/i,'').trim();return/\d/.test(s)?'R$ '+s:''};
export const arquivo=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
