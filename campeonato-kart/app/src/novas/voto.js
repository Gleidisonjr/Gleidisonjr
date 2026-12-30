// Piloto do dia: votação depois de cada bateria ('voto', 'voto:<corrida>') e registro do eleito pelo organizador (folha 'votoreg:<corrida>')
import{registra,acao,encaixa,tela,S,e,ic,capa,cores,pl,aviso,longa,batDe,etapaDe,corrida,nave}from'../base.js';
import{votos,votar,historico,tituloPremio}from'./fonte.js';
import{comSelo,cedo,tarja,lista,curto,tam,soAVista}from'./pecas.js';

const doisD=v=>String(v).padStart(2,'0');
// o prêmio leva o nome de quem patrocina ("Piloto do dia Oficina do Zé"); sem patrocinador, o nome de sempre
const PD='Piloto do dia',titulo=()=>tituloPremio('eleito',PD)||PD,patro=()=>{const t=titulo();return t!==PD&&t.startsWith(PD)?t.slice(PD.length).trim():''};
const tituloH=()=>{const p=patro();if(!p)return e(titulo());const g=tam(p,11,88,6.4);return`${PD}<span class="nv-pat" style="${g.st}">${g.h}</span>`};
// quanto falta para a urna fechar: 30:59:12 (ou "2 dias" quando ainda está longe)
export const falta=ms=>{const s=Math.max(0,Math.floor((ms-Date.now())/1000)),h=Math.floor(s/3600);return h>=72?Math.floor(h/24)+' dias':`${doisD(h)}:${doisD(Math.floor(s%3600/60))}:${doisD(s%60)}`};
const faltaCurta=ms=>{const m=Math.max(0,Math.round((ms-Date.now())/6e4)),h=Math.floor(m/60);return h>=48?Math.round(h/24)+' dias':h?h+' h':m+' min'};
// a bateria que abre por padrão: do último dia, a que ainda espera o meu voto; senão, a última
const alvo=()=>{const R=S.D.R,u=R[R.length-1];if(!u)return null;return R.filter(r=>r.date===u.date).find(r=>{const v=votos(r.id);return v.aberta&&v.pode&&!v.meu})||u};
let escolha={},trocando={},votando=false; // candidato marcado antes de confirmar, por corrida
const nomeBat=r=>etapaDe(r)?`Etapa ${etapaDe(r)}, bateria ${batDe(r)}`:r.title;
const nm=(n,max,avail)=>`style="font-size:min(${tam(n,max,avail,max*.62).fs}cqw,${(max*3.9).toFixed(0)}px)"`;

function monta(ctx){const T='Piloto do dia',D=S.D;if(!D.R.length)return tela(T,cedo('A urna abre depois da bandeirada','Depois de cada bateria, o grupo escolhe aqui o piloto do dia.'),{fundo:'am'});
  const r=corrida(ctx.args[0])||alvo(),v=votos(r.id),irm=D.R.filter(q=>q.date===r.date),h=historico(),meuNaGrade=r.xs.some(x=>x.who===S.eu);
  const tr=!!trocando[r.id]&&v.aberta&&v.pode&&!!v.meu,urna=v.aberta&&v.pode&&(!v.meu||tr),mostraPlacar=!urna&&(!v.aberta||!!v.meu||!v.pode),max=Math.max(1,...v.apuracao.map(a=>a.n)),ven=v.vencedores||[];if(tr)escolha[r.id]??=v.meu;const sel=escolha[r.id];
  // topo: a bateria, o relógio da urna ou o eleito
  let palco='';
  if(v.aberta)palco=`<div class="nv-rel"><span>${v.meu?'Seu voto está na urna. Ela fecha em':'A urna fecha em'}</span><b class="n" data-fecha="${v.fecha||''}">${v.fecha?falta(v.fecha):'breve'}</b></div>`;
  else if(ven.length)palco=`<div class="nv-eleito" style="${cores(ven[0])}"><span class="nv-hm bate">${capa(ven[0],168)}</span>${ven.length>1?`<p class="nv-emp">Empate entre ${lista(ven.map(n=>e(curto(n))))}</p>`:''}</div>`;
  const topo=`<section class="tit esc nv-vt" data-vi><h1 class="T">${tituloH()}</h1>${comSelo(`${e(nomeBat(r))}, ${longa(r.date)}`)}${irm.length>1?`<div class="seg" style="margin-top:16px;max-width:260px">${irm.map(q=>`<button data-troca="voto:${e(q.id)}" aria-pressed="${q===r}">Bateria ${batDe(q)}</button>`).join('')}</div>`:''}${palco}</section>
  ${!v.aberta&&ven.length?`<div class="nv-ven">${ven.slice(0,3).map(n=>`<button class="toc" data-ir="piloto:${e(n)}">${tarja(n,v.registrado?'eleito':`${v.apuracao[0]?.n||0} de ${v.total}`)}</button>`).join('')}<span class="s">${v.registrado?'Eleito na enquete do grupo, anotado pelo organizador.':`${pl(v.total,'voto','votos')} na urna.`}</span></div>`:''}`;
  // urna: escolhe, depois confirma (o botão fica preso embaixo, no polegar)
  const cands=r.xs.filter(x=>x.who!==S.eu);
  const cedula=urna?`<section class="bk br"><h2>Quem foi o cara?</h2><p class="s">Um voto por pessoa${meuNaGrade?', e não vale votar em você':''}. Dá para trocar enquanto a urna estiver aberta.</p><div class="nv-cands" role="radiogroup" aria-label="Candidatos">${cands.map(x=>`<button role="radio" aria-checked="${sel===x.who}" aria-label="${e(x.who)}, ${x.pos?x.pos+'º lugar':'não classificou'}" data-a="nv-marca" data-v="${e(r.id)}:${e(x.who)}" style="${cores(x.who)}"><span class="nv-hm">${capa(x.who,46)}</span><b class="T N nv-nm" ${nm(curto(x.who),6.4,25)}>${e(curto(x.who))}</b><span class="s">${x.pos?x.pos+'º lugar':'não classificou'}${r.f===x?', melhor volta':''}</span></button>`).join('')}</div></section>`:'';
  // a urna do app não abre para esta pessoa: diz por quê, em uma frase, e o que acontece em vez disso
  const semEu=!S.eu||(S.N?.eu&&!S.N.eu());
  const aviso2=v.aberta&&!v.pode?`<section class="bk br"><h2>A urna do app não abre para você</h2><p class="nv-nota">${e(v.motivo||'Você não pode votar nesta bateria.')}</p>${semEu?`<button class="bt" style="margin-top:14px" data-a="folha" data-v="eusou">${ic('eu')}Dizer quem eu sou</button>`:`<p class="s" style="margin-top:12px">Se a enquete for no WhatsApp, o organizador anota o eleito aqui.</p>`}</section>`:'';
  const placar=mostraPlacar&&v.apuracao.length?`<section class="bk asf" data-vi><h2>${v.aberta?'Parcial':'Apuração'}</h2><p class="s">${pl(v.total,'voto','votos')}${v.aberta?'. Ainda dá tempo de virar.':''}</p><div class="nv-urn">${v.apuracao.map((a,i)=>`<button data-ir="piloto:${e(a.nome)}" class="${a.n===max?'nv-li':''}" style="${cores(a.nome)};--i:${i}" aria-label="${e(a.nome)}, ${pl(a.n,'voto','votos')}"><span class="nv-hm">${capa(a.nome,38)}</span><span class="nv-meio"><b class="T N nv-nm" ${nm(curto(a.nome),6.4,v.meu===a.nome?38:58)}>${e(curto(a.nome))}${v.meu===a.nome?'<i>seu voto</i>':''}</b><span class="nv-tr cresce"><i style="width:${a.n/max*100}%"></i></span></span><b class="n nv-pt">${a.n}</b></button>`).join('')}</div>${v.aberta&&v.meu&&v.pode?`<button class="fio" style="margin-top:10px;color:#ffd500" data-a="nv-troca" data-v="${e(r.id)}">Trocar meu voto ${ic('troca')}</button>`:''}</section>`
    :!v.aberta&&!ven.length?`<section class="bk br nv-semv${h.ranking.length||S.org?'':' nv-cheio'}"><h2>Sem piloto do dia nesta bateria</h2><p class="s">${v.erro?e(v.motivo):S.temp==='teste'?'As baterias de teste não tiveram urna.':'A urna fechou sem votos.'}${S.org&&!v.exemplo?'':' Se o grupo escolher alguém por fora, o organizador anota aqui.'}</p><button class="bt c" style="margin-top:16px" data-ir="etapa:${e(r.id)}">${ic('band')}Ver a bateria</button>${h.ranking.length||S.org?'':'<div class="carro kart" data-vi><img src="car/1.webp" alt=""></div>'}</section>`:'';
  // organizador: anota o eleito da enquete feita fora do app (quem só lê o app não consegue votar aqui)
  const org=!S.org?'':v.exemplo?`<section class="bk esc nv-org"><h2>Organizador</h2><p class="s">Enquete no WhatsApp? Na temporada de verdade, você anota o eleito aqui e ele entra na conta de quem mais levou.</p></section>`
    :`<section class="bk esc nv-org"><h2>Organizador</h2><p class="s">${v.registrado?`Você anotou ${e(v.registrado)} como eleito desta bateria.`:'Fizeram a enquete no WhatsApp? Anote o eleito: ele aparece para todos e fecha a urna do app.'}</p><button class="bt a" style="margin-top:14px" data-ir="votoreg:${e(r.id)}">${ic('lapis')}${v.registrado?'Trocar o eleito':'Registrar o eleito'}</button></section>`;
  const hist=h.ranking.length?`<section class="bk br" data-vi><h2>Quem mais levou</h2><p class="s">${pl(h.eleitos.length,'bateria','baterias')} com piloto do dia eleito.</p><div class="hbs">${h.ranking.slice(0,8).map((x,i)=>`<button class="${x.nome===S.eu?'eu':''}" data-ir="piloto:${e(x.nome)}" aria-label="${e(x.nome)}, ${x.n}"><span><b style="font-weight:600">${e(curto(x.nome))}</b></span><span class="cresce" style="--i:${i}"><i style="width:${x.n/h.ranking[0].n*100}%"></i></span><span class="n">${x.n}</span></button>`).join('')}</div>
    <h3 class="h2 nv-h3">Os eleitos</h3><div class="nv-elei">${h.eleitos.slice(0,12).map(x=>`<button data-troca="voto:${e(x.corrida)}" aria-current="${x.corrida===r.id}"><span class="nv-hm">${capa(x.vencedores[0],34)}</span><span><b>${x.vencedores.map(e).join(' e ')}</b><span class="s">${e(x.titulo)}</span></span><span class="n">${x.n==null?'':x.n+' de '+x.total}</span></button>`).join('')}</div></section>`:'';
  return tela(T,topo+cedula+aviso2+placar+org+hist,{fundo:'cz',cab:'#fff',fixo:urna?`<div class="nv-pf2"><button class="bt a nv-larga" data-a="nv-vota" data-v="${e(r.id)}"${sel?'':' disabled'}>${sel?`${ic('voto')}Votar em ${e(curto(sel))}`:'Escolha um piloto'}</button></div>`:''})}

acao('nv-marca',(v,b)=>{const[id,...n]=v.split(':'),nome=n.join(':');escolha[id]=nome;b.parentNode.querySelectorAll('button').forEach(q=>q.setAttribute('aria-checked',q===b));
  const bt=b.closest('.dentro,.corte')?.querySelector('.fixo .bt');if(bt){bt.disabled=false;bt.innerHTML=`${ic('voto')}Votar em ${e(curto(nome))}`}});
acao('nv-vota',async(id,b)=>{const nome=escolha[id];if(!nome||votando)return;votando=true;b.disabled=true;try{await votar(id,nome);delete escolha[id];trocando={};aviso(`Voto em ${curto(nome)} registrado.`);b.closest('.corte')?.rota===`voto:${id}`?nave.refaz():nave.troca(`voto:${id}`,true)}catch(er){b.disabled=false;aviso(er?.message||'Não deu para registrar o voto agora.',1)}votando=false});
// trocar: a cédula volta com o voto atual marcado (ele vale até confirmar o novo)
acao('nv-troca',id=>{trocando={[id]:1};votando=true;nave.refaz();votando=false});

registra({rota:'voto',titulo:'Piloto do dia',tipo:'tela',
  monta,
  // o relógio só bate com a tela à vista: para quando outra tela entra por cima ou a aba fica oculta
  liga(el){const rs=[...el.querySelectorAll('[data-fecha]')].filter(x=>+x.dataset.fecha);let para=null;
    if(rs.length)para=soAVista(el,()=>{let viva=false;rs.forEach(x=>{const f=+x.dataset.fecha;x.textContent=falta(f);if(f>Date.now())viva=true});if(!viva){setTimeout(()=>el.isConnected&&nave.refaz(),400);return false}});
    return()=>{para?.();if(!votando)trocando={}}},
  entrada:{area:'clube',secao:'grupo',curto:'Piloto do dia',icone:'voto',sub:'O grupo elege o melhor da bateria',ordem:30},
  fotos:['voto','voto:s71','voto:s70','org:voto','teste:voto','org:teste:voto']});

// ───── organizador: registrar o eleito da enquete feita fora do app
registra({rota:'votoreg',titulo:'Registrar eleito',tipo:'folha',
  monta(ctx){const r=corrida(ctx.args[0]);if(!r||!S.org)return['Registrar eleito','<p class="s">Só quem organiza registra o eleito.</p>'];const v=votos(r.id);
    return['Quem o grupo elegeu?',`<p class="s" style="margin-bottom:10px">${e(nomeBat(r))}. Vale o resultado da enquete do grupo.</p><div class="ops">${r.xs.map(x=>`<button data-a="nv-reg" data-v="${e(r.id)}:${e(x.who)}" aria-pressed="${v.registrado===x.who}">${capa(x.who,38)}<span>${e(x.who)}</span><span class="s" style="flex:none">${x.pos?x.pos+'º':'NC'}</span></button>`).join('')}${v.registrado?`<button data-a="nv-reg" data-v="${e(r.id)}:">${ic('desfaz')}<span>Tirar o registro<br><span class="s">Volta a valer a urna do app</span></span></button>`:''}</div>`]},
});
let registrando=false;
acao('nv-reg',async(v,b)=>{if(registrando)return;const[id,...n]=v.split(':'),nome=n.join(':')||null;if(!S.N?.registrarEleito)return aviso('Registrar eleito só funciona com os dados salvos.',1);registrando=true;b.closest('.ops')?.classList.add('nv-esp');
  try{await S.N.registrarEleito(id,nome);nave.fecha();aviso(nome?`${curto(nome)} registrado como piloto do dia.`:'Registro tirado. A urna do app volta a valer.');nave.refaz()}catch(er){b.closest('.ops')?.classList.remove('nv-esp');aviso(er?.message||'Não deu para registrar agora.',1)}registrando=false});

// ───── atalhos nas telas do ui
const chamada=(r,v)=>`<button class="nv-vcard toc" data-ir="voto:${e(r.id)}">${ic('voto')}<span><b class="T">${patro()?'Vote no '+e(titulo()):'Vote no piloto do dia'}</b><span>${e(nomeBat(r))}${v.fecha?`, urna aberta por mais ${faltaCurta(v.fecha)}`:''}</span></span>${ic('vai')}</button>`;
encaixa('inicio:aviso',()=>{const R=S.D.R,u=R[R.length-1];if(!u)return'';const r=R.filter(q=>q.date===u.date).find(q=>{const v=votos(q.id);return v.aberta&&v.pode&&!v.meu});return r?chamada(r,votos(r.id)):''});
encaixa('etapa:voto',({r})=>{if(!r)return'';const v=votos(r.id),ven=v.vencedores||[];if(v.aberta)return v.pode&&!v.meu?chamada(r,v):`<button class="nv-vcard toc" data-ir="voto:${e(r.id)}">${ic('voto')}<span><b class="T">${e(titulo())}</b><span>${v.meu?`Você votou em ${e(curto(v.meu))}. `:''}${pl(v.total,'voto','votos')} até agora</span></span>${ic('vai')}</button>`;
  return ven.length?`<button class="nv-vcard nv-fim toc" data-ir="voto:${e(r.id)}" style="${cores(ven[0])}"><span class="nv-hm">${capa(ven[0],44)}</span><span><b class="T">${e(titulo())}: <span class="N">${ven.map(n=>e(curto(n))).join(' e ')}</span></b><span>${v.registrado?'eleito pelo grupo':`${v.apuracao[0]?.n||0} de ${pl(v.total,'voto','votos')}`}</span></span>${ic('vai')}</button>`
    :S.org&&!v.exemplo?`<button class="nv-vcard toc" data-ir="voto:${e(r.id)}">${ic('lapis')}<span><b class="T">${e(titulo())}</b><span>Registrar o eleito da enquete do grupo</span></span>${ic('vai')}</button>`:''});
encaixa('resumo:cartao',({r})=>{if(!r)return null;const v=votos(r.id),ven=v.vencedores||[];if(v.aberta||!ven.length)return null;const g=tam(ven[0],27,91);
  return['am',`<div class="fund" style="--fc:${cores(ven[0]).split(';')[0].slice(5)}"><i></i></div><div class="mh bate" style="--i:3">${capa(ven[0],240)}</div><div class="pn"><div class="T med nv-medp">${e(titulo())}</div><div class="rev"><div class="T N gde" style="${g.st}">${g.h}</div></div><p class="tx">${v.registrado?'Eleito pelo grupo.':`Eleito com ${v.apuracao[0]?.n||0} de ${pl(v.total,'voto','votos')}.`}${ven.length>1?` Empatou com ${lista(ven.slice(1).map(n=>e(curto(n))))}.`:''}</p></div>`]});
