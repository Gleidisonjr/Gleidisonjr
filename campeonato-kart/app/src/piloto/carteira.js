// Carteirinha de piloto ('carteira:Nome'; sem nome abre a minha). Cartão em canvas: frente com rosto, kit do elo, degrau da carreira e kart mais usado; verso com a carreira.
import{registra,acao,tela,nave,S,e,ic,cor,foto,aviso,tm}from'../base.js';
import{carteira,carta,tempo,icone,kartDe}from'./fonte.js';
import{skinDe}from'./dono.js';
import{SKINS,imgSkin}from'./../cena/dono.js';
import{prepara,img,pintaCarteira,CW,CH,texto,dataBr}from'./desenho.js';
import{liga3d}from'./gesto.js';
import{arq,paraBlob,atalhos,acoesCarta,marcaVerso}from'./carta.js';

const FORMA='inset(0 round 3.75% / 5.95%)';
const mod=c=>({nome:c.nome,cor:cor(c.nome),foto:foto(c.nome),elo:c.elo||{i:0,nome:''},ex:!!S.ex,temp:tempo(),kit:kartDe(c.nome),degrau:Number.isInteger(c.carreira?.i)?[c.carreira.i+1,S.K.CAR?.length||8]:null});
// a figura do kit vem da `cena` (img/kit<i>.webp); sem ela, o desenho usa o emblema
const pronta=async(d,semFoto)=>{const[p,kitImg]=await Promise.all([prepara(d,semFoto),img(skinDe(d.nome)?imgSkin(skinDe(d.nome)):S.N?.kitDoElo?.(d.elo.i)?.imagem||`img/kit${d.elo.i}.webp`)]);return{...p,kitImg,kitDono:!!skinDe(d.nome)}};
const chave=(c,d)=>[c.nome,d.kit?.kart,d.kit?.modelo,d.kit?.vezes,c.codigo,c.desde,c.validade,c.elo?.i,c.carreira?.nome,c.baterias,c.vitorias,c.podios,c.voltasRapidas,c.melhorVolta,c.titulos,c.exemplo?1:0,d.cor.join(''),skinDe(d.nome)||'',d.foto?d.foto.length+d.foto.slice(-12):''].join('|');
const cvs=(lado,k,fala)=>`<canvas class="pi-cv" width="1280" height="${Math.round(1280*CH/CW)}" data-lado="${lado}" data-k="${e(k)}" role="img" aria-label="${e(fala)}"></canvas>`;
function monta(ctx){const T='Carteirinha',a=ctx.args[0],nome=a||S.eu;
  if(!nome)return tela(T,`<div class="pi-vazio pi-vzc"><div class="pi-cart0" aria-hidden="true"><i></i><b></b><b></b><b></b></div><h1 class="T">Carteirinha de piloto</h1><p>Diga quem você é e a sua aparece aqui, com o kit do seu elo e a sua carreira.</p><button class="bt" data-a="folha" data-v="eusou">${ic('eu')}Dizer quem sou</button></div>`,{fundo:'am'});
  const c=carteira(nome);if(!c)return tela(T,`<div class="pi-vazio pi-vzc"><div class="pi-cart0" aria-hidden="true"><i></i><b></b><b></b><b></b></div><h1 class="T">Sem carteirinha</h1><p>${e(nome)} ainda não está entre os pilotos desta temporada.</p><button class="bt" data-a="folha" data-v="temporada">${ic('cal')}Trocar de temporada</button></div>`,{fundo:'am'});
  const d=mod(c),k=chave(c,d),sk=skinDe(nome),kf=sk?`Skin exclusiva`:S.N?.kitDoElo?.(d.elo.i)?.frase||'',mv=c.melhorVolta?tm(c.melhorVolta):'sem tempo';
  const f1=`Carteira de piloto de ${c.nome}. Elo ${texto(c.elo?.nome)}, degrau da carreira ${texto(c.carreira?.nome)}${d.kit?`, kart mais usado ${d.kit.kart} ${d.kit.modelo||''}`:''}. Piloto desde ${dataBr(c.desde)}, válida até ${dataBr(c.validade)}. Código ${texto(c.codigo)}.`,
    f2=`Carreira de ${c.nome}: ${c.baterias} baterias, ${c.vitorias} vitórias, ${c.podios} pódios, ${c.voltasRapidas} melhores voltas, melhor volta ${mv}, ${c.titulos} títulos.`;
  return tela('Carteirinha de '+nome,`<section class="pi-cp">
    <div class="pi-cena pi-cc" data-nome="${e(nome)}"><div class="pi-c3 pi-cart" style="--forma:${FORMA}"><div class="pi-fr">${cvs('frente',k,f1)}<i class="pi-br"><b></b></i></div><div class="pi-vs" aria-hidden="true">${cvs('verso',k,f2)}<i class="pi-br"><b></b></i></div></div></div>
    ${kf?`<p class="pi-kf"><b class="T">${sk?'Manto Real':'Kit '+e(d.elo.nome)}</b><span>${e(kf)}${/[.!?]$/.test(kf)?'':'.'}</span></p>`:''}
    ${acoesCarta('pi-salvac','','b')}
    <p class="pi-toq">Toque na carteirinha para virar. Arraste de lado para inclinar.</p>
    ${atalhos([carta(nome)&&['carta:'+nome,icone('carta','grade'),'Carta de '+nome]])}</section>`,{fundo:'am'})}
function liga(el){const cena=el.querySelector('.pi-cena');if(!cena)return;const nome=cena.dataset.nome,c=carteira(nome),bt=el.querySelector('[data-a="pi-vira"]');if(!c)return;
  pronta(mod(c)).then(d=>{el.pi={c,d};cena.querySelectorAll('canvas').forEach(q=>{if(q.isConnected){pintaCarteira(q,q.dataset.lado,c,d);q.classList.add('pi-ok')}})}).catch(er=>console.error(er));
  return liga3d(cena,{ry:22,rx:18,aoVirar:v=>{marcaVerso(bt,v)}})}
// imagem para salvar: frente e verso, um em cima do outro (1080×1350)
async function imagem(c,d){const o=document.createElement('canvas');o.width=1080;o.height=1350;const x=o.getContext('2d');x.fillStyle='#24272c';x.fillRect(0,0,1080,1350);
  ['frente','verso'].forEach((l,i)=>{const t=document.createElement('canvas');t.width=1000;t.height=Math.round(1000*CH/CW);pintaCarteira(t,l,c,d);x.drawImage(t,40,40+i*(t.height+8))});return paraBlob(o)}
acao('pi-salvac',async(_,b)=>{const p=b.closest('.corte')?.pi;if(!p)return aviso('A carteirinha ainda está carregando.');let x=null;
  try{x=await imagem(p.c,p.d)}catch(_){try{x=await imagem(p.c,{...await prepara({...p.d,foto:null},true),emb:null,mold:null,kitImg:null})}catch(er){console.error(er)}}
  if(x)nave.card(x,`carteirinha-${arq(p.c.nome)}.jpg`);else aviso('Não consegui montar a imagem agora.',1)});

registra({rota:'carteira',titulo:'Carteirinha',tipo:'tela',monta,liga,
  entrada:{area:'pilotos',secao:'pilotos',sub:'A sua credencial de piloto',ordem:14,icone:icone('cracha','eu'),curto:'Carteirinha',dado:()=>{const c=S.eu&&carteira(S.eu);return c?texto(c.carreira?.nome):'Diga quem você é'}},fotos:['carteira:Mauro','carteira:Juca','anon:carteira','teste:carteira:Mauro','vazio:carteira:Mauro']});
// na ficha não há mais botão: a Carteirinha é uma das abas de dentro da Ficha (faixa da casca)
