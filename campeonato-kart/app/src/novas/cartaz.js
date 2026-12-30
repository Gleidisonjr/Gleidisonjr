// Cartaz da etapa: imagem 1080 x 1350 para mandar no grupo, com data, hora, local, valor, os três primeiros da tabela e as marcas por cota (ouro maior).
// Rota 'cartaz[:largada|noite|grid]'. Dados: NUCLEO.cartaz() (fonte.js). Três modelos para o dono escolher (opcao 'cartaz'), todos na linguagem do app.
// Organizador e piloto podem gerar. Com etapa de exemplo a imagem sai carimbada.
import{registra,acao,tela,nave,S,e,ic,temIc,pl,opcao,setOpcao,aviso,proposta}from'../base.js';
import{cartaz}from'./fonte.js';
import{cedo,lista,curto}from'./pecas.js';
import{quadro,fontes,figApp,rosto,apoio,fitaExemplo,quando,horaTx,reais,arquivo,I,B,T,AM,PRETO,ASF,CINZA}from'./arte.js';

const MODS=[['largada','Largada'],['noite','Noite'],['grid','Grid']];
const modelo=ctx=>{const a=ctx?.args.find(x=>MODS.some(m=>m[0]===x));return a||(MODS.some(m=>m[0]===opcao?.('cartaz'))?opcao('cartaz'):'largada')};
const marcas=c=>['ouro','prata','bronze'].map(k=>(c.patros?.[k]||[]).filter(a=>a&&a.texto));
// a tabela do cartaz tem data: `apos` = baterias que entraram na conta dos líderes; `porRevelar` = as que ficaram de fora porque quem está no aparelho
// ainda não viu o pódio (NUCLEO.cartaz; campos da revisão 6: ausentes, o cartaz sai como antes, sem a frase e sem o aviso)
const inteiro=v=>{const n=Array.isArray(v)?v.length:v===true?1:Math.round(+v);return n>0?n:0};
const depois=c=>{const n=inteiro(c.apos);return n?`depois de ${pl(n,'bateria','baterias')}`:''};
const porRevelar=c=>inteiro(c.porRevelar);
const naPonta=c=>'Na ponta da tabela'+(depois(c)?', '+depois(c):'');

// ───── o que os três modelos usam
async function junta(c){await fontes();const p=c.proxima,q=quando(p.data),L=(c.lideres||[]).filter(l=>l&&l.nome).slice(0,3);
  const[caps,kart]=await Promise.all([Promise.all(L.map(l=>rosto(l.nome,260))),figApp('car/0.webp')]);
  return{c,p,q,L,caps,kart,tem:marcas(c).some(v=>v.length),et:(p.etapa?'Etapa '+p.etapa:'Próxima etapa').toUpperCase(),hora:horaTx(p.hora),local:String(p.local||'').trim(),preco:reais(p.preco),rot:'Campeonato de kart'+(q.ano?' '+q.ano:'')}}
// líder em linha (tarja larga) e em coluna (capacete à esquerda, nome e pontos)
function linhaL(P,l,cap,X,Y,W,H,fundo,tinta){P.ret(fundo,X,Y,W,H);P.t(l.pos+'º',X+H*.24,Y+H*.74,I(H*.64),tinta);P.cara(cap,X+H*1.22,Y+H*.07,H*.86);const nm=curto(l.nome).toUpperCase(),pt=l.pts+' pts',wp=P.mede(pt,B(H*.5));
  P.t(nm,X+H*2.3,Y+H*.75,I(P.cabe(nm,I,H*.7,W-H*2.3-wp-52)),tinta);P.t(pt,X+W-24,Y+H*.7,B(H*.5),tinta,'right')}
function colL(P,l,cap,X,Y,W,H,tinta,fraca){const hc=Math.min(H,W*.32);P.cara(cap,X,Y+(H-hc)/2,hc);const tx=X+hc+14,lw=W-hc-18,nm=curto(l.nome).toUpperCase(),fs=P.cabe(nm,I,H*.47,lw);
  P.t(l.pos+'º',tx,Y+H*.29,I(H*.3),AM);P.t(nm,tx,Y+H*.3+fs*.84+4,I(fs),tinta);P.t(l.pts+' pts',tx,Y+H*.98,T(H*.23,600),fraca)}
const CONVITE='Confirme presença no app.';
// o pé do cartaz: líderes e marcas dividem o espaço; sem marcas, os líderes ganham tarjas largas; sem os dois, um convite para confirmar presença
async function pe(P,J,X,Y0,Y1,W,o){const{L,caps,tem,c}=J,H=Y1-Y0;
  if(L.length&&tem){const hl=Math.min(118,H*.4),w=(W-24)/3;P.rot(naPonta(c),X,Y0+20,22,o.fraca);L.forEach((l,i)=>colL(P,l,caps[i],X+i*(w+12),Y0+36,w,hl,o.tinta,o.fraca));await apoio(P,c.patros,X,Y0+36+hl+24,W,H-hl-60,o.tinta)}
  else if(L.length){P.rot(naPonta(c),X,Y0+20,22,o.fraca);const h=Math.min(118,(H-36-16)/3);L.forEach((l,i)=>linhaL(P,l,caps[i],X,Y0+36+i*(h+8),W,h,i?o.linha:AM,i?o.naLinha:'#000'))}
  else{const hc=tem?Math.min(150,H*.3):H;P.t(CONVITE,X,Y0+hc*.5+30,I(P.cabe(CONVITE,I,96,W)),o.tinta);if(tem)await apoio(P,c.patros,X,Y0+hc,W,H-hc,o.tinta)}}
const rodape=(P,J,cor)=>P.t(J.c.exemplo?'Exemplo: etapa, líderes e marcas simulados, só para mostrar como fica':'Tabela completa e confirmação de presença no app do campeonato',56,1334,T(23,500),cor);

// ───── modelo 1, "Largada": o amarelo do app, o kart ao lado do título, o dia enorme e o chão preto com o corte
async function largada(J){const P=quadro(1080,1350),{x,t,cabe,pol,ret,tarja,rot,mede}=P,{q,kart}=J;
  ret(AM,0,0,1080,1350);pol('#f4ca00',[610,0],[1080,0],[1080,720],[457,720]);
  tarja('#000',0,60,mede(J.rot.toUpperCase(),T(25,800))*1.1+120,58,false,true);rot(J.rot,56,99,25,AM);
  // o kart cabe inteiro: encosta na margem direita (a mesma do valor), fica a 24 px do título e abaixo do caminho da fita de exemplo
  const KW=430,KX=1024-KW,comKart=kart&&J.et.length<9;
  t(J.et,50,304,I(cabe(J.et,I,208,comKart?KX-74:980)),'#000');
  if(comKart)try{x.drawImage(kart,KX,172,KW,KW*kart.naturalHeight/kart.naturalWidth)}catch(_){}
  // o dia, enorme; ao lado, o mês na tarja, o dia da semana e a hora
  t(q.dia,40,672,I(396),'#000');const dx=56+mede(q.dia,I(396)),mes=q.mes.toUpperCase(),fm=cabe(mes,I,96,1000-dx-92);
  tarja('#000',dx,392,mede(mes,I(fm))+92,110,true,true);t(mes,dx+48,392+55+fm*.33,I(fm),AM);t(q.feira,dx+6,566,T(46,700),'#000');if(J.hora)t(J.hora,dx,672,I(122),'#000');
  pol('#000',[0,748],[1080,692],[1080,1350],[0,1350]);
  if(J.preco){t(J.preco,1024,822,B(68),AM,'right');t('por piloto',1024,856,T(25,600),CINZA,'right')}
  if(J.local)t(J.local,56,826,T(cabe(J.local,n=>T(n,600),42,J.preco?690:968),600),'#fff');
  await pe(P,J,56,876,1312,968,{tinta:'#fff',fraca:CINZA,linha:'#fff',naLinha:'#000'});rodape(P,J,'#8c939d');return P}

// ───── modelo 2, "Noite": preto de transmissão, bandeira quadriculada e a data na faixa amarela
async function noite(J){const P=quadro(1080,1350),{x,t,cabe,pol,ret,tarja,rot,mede}=P,{q}=J;
  ret(PRETO,0,0,1080,1350);
  // bandeira quadriculada inclinada, sumindo para baixo
  x.save();x.transform(1,0,-.2126,1,0,0);for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2===0){x.globalAlpha=.92-j*.22;ret(i===1&&j===1?AM:'#fff',650+i*70,-12+j*70,70,70)}x.restore();x.globalAlpha=1;
  tarja(AM,0,60,mede(J.rot.toUpperCase(),T(25,800))*1.1+120,58,false,true);rot(J.rot,56,99,25,'#000');
  const tw=cabe(J.et,I,268,J.et.length>8?980:620);x.lineJoin='round';x.lineWidth=20;x.strokeStyle=PRETO;x.font=I(tw);x.textAlign='left';x.strokeText(J.et,50,372);t(J.et,50,372,I(tw),'#fff');
  // a data numa faixa amarela que atravessa o cartaz, levemente inclinada
  pol(AM,[0,440],[1080,384],[1080,604],[0,660]);x.save();x.translate(56,606);x.rotate(-.0518);const dt=`${q.dia} DE ${q.mes.toUpperCase()}`;t(dt,0,0,I(cabe(dt,I,186,968)),'#000');x.restore();
  const l1=[q.feira,J.hora].filter(Boolean).join(', ').toUpperCase();t(l1,54,764,I(cabe(l1,I,100,J.preco?660:968)),'#fff');
  if(J.preco){const w=mede(J.preco,B(70))+84;tarja('#fff',1024-w,688,w,92,true,false);t(J.preco,1024-22,756,B(70),'#000','right');t('por piloto',1024,810,T(25,600),CINZA,'right')}
  if(J.local)t(J.local,58,818,T(cabe(J.local,n=>T(n,600),40,J.preco?760:966),600),CINZA);
  await pe(P,J,56,862,1312,968,{tinta:'#fff',fraca:CINZA,linha:ASF,naLinha:'#fff'});rodape(P,J,'#8c939d');return P}

// ───── modelo 3, "Grid": asfalto, a data pintada grande e os três primeiros nas vagas do grid de largada
async function grid(J){const P=quadro(1080,1350),{x,t,cabe,pol,ret,tarja,rot,mede}=P,{q,L,caps,tem,c}=J;
  ret(ASF,0,0,1080,1350);pol('#2b2f35',[0,300],[1080,180],[1080,620],[0,760]);
  for(let i=0;i<30;i++)for(let j=0;j<2;j++)ret((i+j)%2?'#fff':PRETO,i*36,j*36,36,36); // linha de chegada no alto
  const fe=cabe(J.et,I,142,600),xe=54+mede(J.et,I(fe))+34;t(J.et,54,214,I(fe),'#fff');rot(J.rot,xe,208,Math.min(23,23*(980-xe)/(mede(J.rot.toUpperCase(),T(23,800))*1.12)),CINZA);
  t(q.num,40,520,I(cabe(q.num,I,392,J.preco?720:990)),AM);
  const l1=[q.feira,J.hora].filter(Boolean).join(', ');t(l1,58,594,T(cabe(l1,n=>T(n,700),50,966),700),'#fff');if(J.local)t(J.local,58,648,T(cabe(J.local,n=>T(n,600),38,966),600),CINZA);
  if(J.preco){const w=Math.max(230,mede(J.preco,B(76))+70);tarja(AM,1024-w,388,w,112,true,false);t(J.preco,1024-24,468,B(76),'#000','right');t('por piloto',1024,534,T(26,600),CINZA,'right')}
  // vagas do grid: a linha da frente e os dois lados curtos, com a posição pintada no chão
  const Y0=704,Y1=tem?1040:1296,hv=tem?120:168,passo=Math.min(hv*1.3,(Y1-Y0-hv)/Math.max(1,L.length-1)),wv=520;
  L.forEach((l,i)=>{const X=i%2?504:56,Y=Y0+i*passo;ret('#fff',X,Y,wv,8);ret('#fff',X,Y,8,hv*.62);ret('#fff',X+wv-8,Y,8,hv*.62);
    x.globalAlpha=.16;t(l.pos,X+wv-26,Y+hv*.98,I(hv*1.12),'#fff','right');x.globalAlpha=1;P.cara(caps[i],X+26,Y+hv*.2,hv*.72);
    const nm=curto(l.nome).toUpperCase(),tx=X+26+hv*.72+18,fs=cabe(nm,I,hv*.44,wv-(tx-X)-30);t(nm,tx,Y+hv*.2+fs*.84,I(fs),'#fff');t(`${l.pos}º na tabela, ${l.pts} pts`,tx,Y+hv*.86,T(Math.min(28,hv*.2),600),CINZA)});
  if(L.length&&depois(c))rot('Tabela '+depois(c),1024,Y0+30,20,CINZA,'right');
  if(!L.length)t(CONVITE,56,(Y0+Y1)/2+30,I(cabe(CONVITE,I,96,968)),'#fff');
  if(tem){ret(PRETO,0,1066,1080,284);ret(AM,0,1066,1080,6);await apoio(P,c.patros,56,1090,968,222,'#fff')}
  rodape(P,J,'#8c939d');return P}
const DES={largada,noite,grid};

// ───── desenhar e guardar (o último fica pronto para não piscar quando a tela se refaz)
const ULT={k:'',c:null};let aberta=null,fila=0;
const chave=(c,m)=>m+'|'+S.temp+'|'+JSON.stringify([c.exemplo,c.proxima,c.lideres,inteiro(c.apos),marcas(c).map(v=>v.map(a=>[a.id,a.texto,a.sub,a.cor,a.fundo,(a.img||'').length]))]);
export async function imagem(c,m){const J=await junta(c),P=await(DES[m]||largada)(J);if(c.exemplo)fitaExemplo(P,1080);return P.c}
const nomeArq=c=>`cartaz-${arquivo(c.proxima?.etapa?'etapa-'+c.proxima.etapa:'proxima-etapa')}.jpg`;

function monta(ctx){const T0='Cartaz da etapa',c=cartaz(),p=c.proxima,q=p?quando(p.data):null;
  if(!p||!q.ok)return tela(T0,cedo('Falta marcar a próxima etapa','Com o dia marcado, o cartaz sai pronto para mandar no grupo: data, hora, local, valor, os líderes da tabela e as marcas de quem apoia.',S.org?`<button class="bt" data-ir="proxima">${ic('cal')}Marcar a próxima etapa</button>`:'<p class="nv-kzq">Quem marca o dia é o organizador.</p>',3),{fundo:'am',selo:false});
  const m=modelo(ctx),M=marcas(c),L=(c.lideres||[]).filter(l=>l&&l.nome).slice(0,3),hr=horaTx(p.hora),pr=reais(p.preco),et=p.etapa?'Etapa '+p.etapa:'Próxima etapa',nM=M.reduce((s,v)=>s+v.length,0),nR=porRevelar(c),tp0=(S.tp||[])[0];
  // bateria por revelar: a tabela do cartaz é a de antes dela. Avisa antes de gerar e oferece o pódio; quem quiser manda assim mesmo (a imagem diz depois de quantas baterias)
  const falta=nR?`<div class="nv-kzav" role="note"><b class="T">${pl(nR,'bateria por revelar','baterias por revelar')}</b><p>${L.length?`O cartaz sai com a tabela ${depois(c)||'de antes'}, sem ${nR===1?'a última':'as '+nR+' últimas'}.`:'O cartaz sai sem os líderes da tabela.'} Revele o pódio antes e ele sai em dia.</p>${tp0?.id?`<button class="bt a nv-larga" data-ir="podio:${e(tp0.id)}">${ic('play')}Revelar no pódio</button>`:''}</div>`:'';
  const topo=`<section class="tit esc nv-kzh" data-vi><h1 class="T">Cartaz<br>da etapa</h1><p class="s">Pronto para mandar no grupo.${c.exemplo&&!S.ex?' Etapa de exemplo.':''}</p></section>`;
  const pre=`<section class="nv-kzp"><div class="nv-kzc" data-m="${m}" role="img" aria-label="Cartaz da ${e(et)}: ${e(q.feira)}, ${q.dia} de ${e(q.mes)}${hr?', '+e(hr):''}${p.local?', '+e(p.local):''}"><span class="nv-kze">Montando o cartaz…</span></div>
  ${falta}<button class="bt ${nR?'g':'a'} nv-larga" data-a="nv-kzsalva">${ic('baixa')}${nR?'Mandar assim mesmo':'Salvar ou mandar'}</button>${c.exemplo?'<p class="nv-kzn">Etapa de exemplo: a imagem sai carimbada, para ninguém confundir com a de verdade.</p>':''}</section>${proposta('cartaz',MODS,{nome:'Modelo do cartaz',atual:m,acao:'nv-kzmod'})}`;
  const info=`<section class="bk asf nv-kzi"><h2>O que vai nele</h2><dl><div><dt>Quando</dt><dd>${e(q.feira)}, ${q.dia} de ${e(q.mes)}${hr?', '+e(hr):''}</dd></div>${p.local?`<div><dt>Onde</dt><dd>${e(p.local)}</dd></div>`:''}${pr?`<div><dt>Valor</dt><dd>${e(pr)} por piloto</dd></div>`:''}
  <div><dt>Na ponta</dt><dd>${L.length?lista(L.map(l=>e(l.nome)))+(depois(c)?', '+depois(c)+'.':''):nR?'Entra quando o pódio for revelado.':'Entra depois da primeira bateria.'}</dd></div><div><dt>Marcas</dt><dd>${nM?lista(M.map((v,i)=>v.length?`${v.length} ${['ouro','prata','bronze'][i]}`:'').filter(Boolean))+', a ouro maior.':'Nenhuma ainda. Quando houver, entram sozinhas, a ouro maior.'}</dd></div></dl>
  ${S.org?`<div class="nv-lk"><button data-ir="proxima">${ic('cal')}<span>Mudar dia, hora ou local<span>O cartaz se refaz sozinho</span></span>${ic('vai')}</button></div>`:''}</section>`;
  return tela(T0,topo+pre+info,{fundo:'esc',cab:'#fff',...(c.exemplo?{}:{selo:false})})}
function liga(el,ctx){const eu={ctx,el};aberta=eu;const box=el.querySelector('.nv-kzc');if(!box)return()=>{if(aberta===eu)aberta=null};let vivo=true;const c=cartaz(),m=box.dataset.m,k=chave(c,m),vez=++fila;
  const poe=cv=>{if(vivo&&box.isConnected)box.replaceChildren(cv)};
  if(ULT.k===k&&ULT.c)poe(ULT.c);else imagem(c,m).then(cv=>{if(vez===fila||!ULT.c){ULT.k=k;ULT.c=cv}poe(cv)}).catch(er=>{console.error(er);if(vivo&&box.isConnected)box.innerHTML='<span class="nv-kze">Não consegui montar o cartaz agora.</span>'});
  return()=>{vivo=false;if(aberta===eu)aberta=null}}
acao('nv-kzmod',v=>{if(!MODS.some(m=>m[0]===v))return;setOpcao?.('cartaz',v);const a=aberta;if(a){a.ctx.args=a.ctx.args.filter(x=>!MODS.some(m=>m[0]===x));a.ctx.refaz()}});
let salvando=false;
acao('nv-kzsalva',async(_,b)=>{if(salvando)return;salvando=true;b.disabled=true;try{const c=cartaz(),m=aberta?.el.querySelector('.nv-kzc')?.dataset.m||modelo(aberta?.ctx),k=chave(c,m);if(!c.proxima)throw new Error('sem etapa');
    const cv=ULT.k===k&&ULT.c?ULT.c:await imagem(c,m);await nave.card(cv,nomeArq(c))}catch(er){console.error(er);aviso('Não consegui montar o cartaz agora.',1)}b.disabled=false;salvando=false});
registra({rota:'cartaz',titulo:'Cartaz da etapa',tipo:'tela',monta,liga,
  entrada:{area:'clube',secao:'grupo',curto:'Cartaz',icone:temIc?.('cartaz')?'cartaz':'foto',sub:'A próxima etapa, pronta para mandar no grupo',ordem:38,dado:()=>{try{const p=cartaz().proxima;return p?.etapa?'Etapa '+p.etapa:''}catch(_){return''}}},
  fotos:['cartaz','cartaz:noite','cartaz:grid','org:cartaz']});
