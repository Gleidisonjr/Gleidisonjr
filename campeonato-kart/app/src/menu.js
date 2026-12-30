// Catálogo de funções do app, o mapa enxuto (rodada 7) e os 2 arranjos de menu da proposta. Dono: casca.
// PROVISÓRIO: depois que o dono escolher o arranjo, ficam o catálogo, o mapa e o menu escolhido; saem o outro, o seletor (folha `menus`) e APP.menu.
import{S,ic,e,pl,mil,tm,pts,REG,registra,opcao,setOpcao,temIc,seguro,selo,etapaDe,batDe,batT}from'./base.js';
const K=new Proxy({},{get:(_,k)=>S.K[k]});

// ───────────── CATÁLOGO: tudo o que o app faz, por área. As telas novas chegam por registra({entrada}); aqui só ficam as da interface base.
export const AREAS=[['campeonato','Campeonato','trofeu'],['pilotos','Pilotos','capacete'],['pista','Pista','d3'],['clube','Clube','pessoas']];
const BASE=[
['ranking','Ranking','Ranking','lista','campeonato',1,'A classificação do campeonato'],
['etapas','Etapas','Etapas','band','campeonato',2,'Cada dia de corrida, bateria a bateria'],
['numeros','Números e recordes','Números','barras','campeonato',60,'Voltas, pódios e regularidade'],
['piloto','Ficha do piloto','Ficha','capacete','pilotos',1,'Pontos, elo, evolução e histórico'],
['elos','Elos','Elos','escudo','pilotos',3,'A força de cada um agora'],
['carreira','Carreira','Carreira','carro','pilotos',4,'Do kart indoor à Fórmula 1'],
['conquistas','Conquistas','Conquistas','medalha','pilotos',5,'As medalhas do grupo'],
['regras','Regras e pontuação','Regras','livro','clube',90,'Quanto vale cada posição'],
['pista','Pista 3D','Pista 3D','d3','pista',1,'Reveja as corridas no kartódromo']];
// telas da rodada 4 que ainda não mandam ícone e nome curto (as novas mandam em `entrada`)
const ANT={titulo:['alvo','Simulador'],hall:['coroa','Hall da fama'],rival:['espadas','Rivalidades'],retro:['historia','Retrospectiva'],recordes:['crono','Recordes'],karts:['volante','Karts'],voto:['voto','Piloto do dia'],patros:['megafone','Patrocinadores']};
// um nome só para cada função, igual ao título da tela dela
const UM={voto:'Piloto do dia',patros:'Patrocinadores'};
const ICA={campeonato:'trofeu',pilotos:'capacete',pista:'crono',clube:'pessoas'};
// um desenho só para cada função: se a tela nova pedir um ícone que já é de uma função base, entra o próprio dela
const PROPRIO={garagem:'garagem',elo:'sobedesce',especiais:'cartaestrela',kit:'maleta',cartaz:'cartaz'},DABASE=new Set(BASE.map(b=>b[3]));
const curtoDe=t=>{t=String(t);if(t.length<=13)return t;let o='';for(const p of t.split(' ')){if((o+' '+p).trim().length>13)break;o=(o+' '+p).trim()}return o||t.slice(0,12)};
export function cat(){const it={},ar=AREAS.map(([id,nome,icone])=>({id,nome,icone,itens:[]})),org=[];
  const poe=o=>{it[o.rota]=o;(ar.find(a=>a.id===o.area)||ar[0]).itens.push(o)};
  BASE.forEach(([rota,nome,curto,icone,area,ordem,sub])=>poe({rota,nome,curto,icone,area,ordem,sub,tipo:rota==='pista'?'acao':'tela'}));
  Object.values(REG.r).forEach(o=>{const n=o.entrada;if(!n||typeof n!=='object'||it[o.rota])return;const a=ANT[o.rota]||[],
    x={rota:o.rota,nome:String(o.titulo||o.rota),curto:String(UM[o.rota]||n.curto||a[1]||curtoDe(o.titulo||o.rota)),icone:PROPRIO[o.rota]&&(!temIc(n.icone)||DABASE.has(n.icone))?PROPRIO[o.rota]:temIc(n.icone)?n.icone:a[0]||ICA[n.area]||'vai',area:n.area,ordem:+n.ordem||50,sub:String(n.sub||''),tipo:o.tipo==='folha'||o.tipo==='cheia'?o.tipo:'tela',dado:typeof n.dado==='function'?n.dado:null};
    if(n.so){if(S.org){org.push(x);it[x.rota]=x}}else poe(x)});
  ar.forEach(a=>a.itens.sort((x,y)=>x.ordem-y.ordem));org.sort((x,y)=>x.ordem-y.ordem);
  return{ar,it,org,voce:VOCE(),orgs:S.org?[...ORGS,...org,{rota:'papel:piloto',nome:'Ver como piloto',curto:'Ver como piloto',icone:'olho',sub:'Esconde os botões de organizador',tipo:'acao'}]:[]}}
const VOCE=()=>[{rota:'eusou',nome:S.eu?'Eu sou '+S.eu:'Quem é você?',curto:S.eu?'Eu sou':'Quem é você?',icone:'eu',sub:'Muda o que aparece no início',tipo:'folha'},{rota:'temporada',nome:'Temporada',curto:'Temporada',icone:'cal',sub:'',tipo:'folha'},{rota:'menus',nome:'Menu do app',curto:'Menu do app',icone:'painel',sub:'Proposta: 2 jeitos de menu',tipo:'folha'},{rota:'creditos',nome:'Créditos',curto:'Créditos',icone:'info',sub:'Modelos 3D, fontes e ícones',tipo:'tela'},...papelDe()];
// quem pode organizar e está vendo como piloto (ou está no modo local) precisa do caminho de volta em qualquer menu
const papelDe=()=>{try{const N=S.N;if(S.org)return[];if(N.podeOrganizar())return[{rota:'papel:',nome:'Voltar a organizar',curto:'Organizar',icone:'cadeado',sub:'Você está vendo como piloto',tipo:'acao'}];if(N.estado().modo==='local')return[{rota:'papel:organizador',nome:'Organizar neste aparelho',curto:'Organizar',icone:'cadeado',sub:'Modo local, para testar',tipo:'acao'}]}catch(_){}return[]};
const ORGS=[{rota:'lancar',nome:'Lançar corrida',curto:'Lançar',icone:'mais',sub:'Pela foto da folha ou à mão',tipo:'tela'},{rota:'corridas',nome:'Corridas lançadas',curto:'Corridas',icone:'lapis',sub:'Corrigir ou apagar qualquer bateria',tipo:'tela'},{rota:'proxima',nome:'Próxima etapa',curto:'Próxima etapa',icone:'cal',sub:'Data, hora, local e valor',tipo:'tela'},{rota:'pilotos',nome:'Pilotos',curto:'Pilotos',icone:'pessoas',sub:'Nomes, apelidos, cores e o "Eu sou" de cada um',tipo:'tela'},{rota:'ajustar',nome:'Regras',curto:'Mudar regras',icone:'livro',sub:'Pontos, melhor volta e descarte',tipo:'tela'},{rota:'anuncios',nome:'Anúncios',curto:'Anúncios',icone:'megafone',sub:'As placas dos amigos na pista e no app',tipo:'tela'}];
const IVOCE={rota:'voce',nome:'Você',curto:'Você',icone:'eu',sub:'Eu sou, temporada e créditos',tipo:'tela'},IORG={rota:'org',nome:'Organizar',curto:'Organizar',icone:'chave',sub:'Lançar, corrigir, etapa e anúncios',tipo:'tela',org:1};

// ───────────── DADO VIVO de cada função (uma frase curta: [destaque, resto]). A tela pode mandar o próprio em entrada.dado.
const eu=()=>S.D.P[S.eu]||null,A=()=>S.N.analises||{};
const VIVO={
ranking(){const l=S.D.L[0];return l?[l.name,'lidera, '+pts(l.tot)]:null},
etapas(){const c=(S.tp||[])[0];if(c)return[etapaDe(c)?'Etapa '+etapaDe(c):'Bateria '+batT(c),'resultado no ar'];const R=S.D.R,r=R[R.length-1];if(!r)return null;const n=etapaDe(r),t=n?'Etapa '+n:'Bateria '+batDe(r);return[t,r.xs[0]?.pos?'venceu '+r.xs[0].who:pl(R.length,'bateria','baterias')]},
numeros(){const p=[...S.D.L].filter(q=>q.best).sort((a,b)=>a.best-b.best)[0];return p?[tm(p.best),'recorde de '+p.name]:null},
regras(){const R=S.N.regras();return[R.points[0]+' pontos','pela vitória']},
piloto(){const m=eu();return m?[m.rank+'º lugar',pts(m.tot)]:S.D.L.length?[pl(S.D.L.length,'piloto','pilotos'),'na temporada']:null},
elos(){const m=eu()||S.D.L[0];if(!m)return null;const el=K.elo(m.elo);return[el.name,m===eu()?mil(el.v)+' de força':m.name]},
carreira(){const m=eu()||[...S.D.L].sort((a,b)=>b.xp-a.xp)[0];if(!m)return null;return[K.car(m.xp).name,m===eu()?mil(m.xp)+' XP':m.name]},
conquistas(){const m=eu(),t=K.ALL.length;return m?[K.ALL.filter(b=>m.c[b.id]).length+' de '+t,'medalhas']:[t+' medalhas','para ganhar']},
titulo(){const t=A().titulo?.(S.temp);if(!t||!t.linhas?.length)return null;if(t.decidido)return[t.campeao,'campeão']; const v=t.linhas.filter(l=>l.vivo).length;return v?[v+' na briga','faltam '+pl(t.restantes,'bateria','baterias')]:null},
hall(){const h=A().hall?.(S.temp);if(!h)return null;const c=h.campeoes?.[0];return c?[c.nome,c.semestre?`campeão do ${c.semestre}º semestre`:'campeão do ano']:h.emDisputa?[h.emDisputa.lider,'na frente agora']:null},
rival(){const m=eu();if(!m)return null;const r=K.rival(S.D,m);return r?[r.q.name,'seu rival direto']:null},
retro(){const m=eu();return m?[pl(m.runs.length,'bateria','baterias'),'o seu ano']:null},
recordes(){const t=A().recordes?.(S.ex||S.temp==='teste'?S.temp:'tudo')?.pistas?.[0]?.top?.[0];return t?[tm(t.tempo),t.nome]:null},
karts(){const k=A().karts?.(S.temp)?.rapidos?.[0];return k?['Kart '+k.kart,'o mais rápido']:null},
voto(){const h=S.N.historicoVotos?.(S.temp),u=h?.eleitos?.[h.eleitos.length-1];return u?.vencedores?.length?[u.vencedores[0],'último eleito']:null},
patros(){const n=(S.N.anuncios?.()||[]).length;return n?[pl(n,'placa','placas'),'de amigos']:null},
// funções da rodada 5 (contrato do BRIEF5)
cartas(){const m=eu(),c=m&&A().carta?.(m.name,S.temp);if(c)return['Geral '+c.geral,'a sua carta'];const t=A().cartas?.(S.temp)?.[0];return t?[t.nome,'geral '+t.geral]:null},
carteira(){const c=S.eu&&S.N.carteira?.(S.eu,S.temp);return c?.codigo?[c.codigo,'']:null},
trofeus(){const m=eu(),t=m&&A().trofeus?.(m.name,S.temp);if(!t)return null;const n=(t.itens||[]).length;return[pl(n,'troféu','troféus'),'na sua estante']},
copas(){const c=(A().copas?.(S.temp)||[]).find(x=>x.emDisputa&&x.lider);return c?[c.lider,c.nome]:null},
podio(){const c=(S.tp||[])[0];if(c)return[etapaDe(c)?'Etapa '+etapaDe(c):'Bateria '+batT(c),'para revelar'];const R=S.D.R,r=R[R.length-1];return r?[etapaDe(r)?'Etapa '+etapaDe(r):'Bateria '+batDe(r),'reveja o pódio']:null},
anunciante(){const m=S.N.metricas?.();return m?.total?[mil(m.total.v)+' visões',pl(m.total.t||0,'toque','toques')]:null},
premios(){const n=(S.N.premios?.()||[]).filter(p=>p.patro).length;return n?[n+' com nome','de patrocinador']:null},
// funções da rodada 6 (contrato do BRIEF6_APP); a tela pode mandar o próprio dado em entrada.dado
garagem(){const g=S.eu&&S.N.garagem?.(S.eu,S.temp);return g?['Seu kart','em 3D']:null},
especiais(){const L=A().especiais?.(S.eu||undefined,S.temp)||[];return L.length?[pl(L.length,'carta rara','cartas raras'),S.eu?'no seu álbum':'no álbum']:null},
filme(){const f=A().filme?.(S.temp),n=f?.etapas?.length||0;return n>1?[pl(n,'bateria','baterias'),'quem subiu e quem caiu']:null},
kit(){const k=S.N.kit?.(),n=k?.cotas?.length||0;return n?[pl(n,'cota','cotas'),'para vender']:null},
cartaz(){const p=S.N.cartaz?.()?.proxima;return p?['Etapa '+p.etapa,'cartaz pronto']:null}};
// ───────────── MAPA ENXUTO (rodada 7): cada área tem no máximo 6 destinos; o que é parecido mora DENTRO da tela mãe e aparece como aba dela.
// [mãe, [de dentro], {nome no menu, nome da mãe quando vira aba}]. Tela registrada que não estiver aqui entra no fim da área que ela pediu.
export const MAPA={campeonato:[['ranking',['titulo','copas','filme'],{aba:'Tabela'}],['etapas',['podio'],{aba:'Etapas'}],['hall',['numeros','retro'],{nome:'História',curto:'História',icone:'historia',aba:'Hall'}]],
pista:[['pista',[]],['recordes',[]],['karts',[]]],
pilotos:[['piloto',['garagem','carteira'],{aba:'Ficha'}],['cartas',['especiais'],{aba:'Álbum'}],['conquistas',['trofeus'],{aba:'Medalhas'}],['elos',['elo'],{aba:'Elos e kits'}],['carreira',[]],['rival',[]]],
clube:[['voto',[]],['cartaz',[]],['patros',[]],['regras',[]],['voce',[]],['ajuda',[]]]};
const FORA=new Set(['numero']); // telas que saíram do app
// nomes curtos das abas de dentro
const ABA={titulo:'Título',copas:'Copas',filme:'Filme',podio:'Pódio 3D',numeros:'Números',retro:'Retrospectiva',garagem:'Garagem',carteira:'Carteirinha',especiais:'Especiais',trofeus:'Troféus',elo:'Trocas de elo'};
export function areas(){const c=cat(),usado=new Set(),x=r=>r==='voce'?IVOCE:c.it[r],out=AREAS.map(([id,nome,icone])=>({id,nome,icone,itens:[]}));
  out.forEach(a=>{for(const[m,f,o={}]of MAPA[a.id]||[]){const L=[m,...f].filter(r=>x(r)&&!FORA.has(r));if(!L.length)continue;L.forEach(r=>usado.add(r));const b=x(L[0]);
    a.itens.push({...b,...(L[0]===m?{nome:o.nome||b.nome,curto:o.curto||b.curto,icone:o.icone||b.icone}:{}),abas:L.length>1?L.map(r=>({...x(r),aba:r===m?o.aba||x(r).curto:ABA[r]||x(r).curto})):[]})}});
  c.ar.forEach(a=>a.itens.forEach(i=>{if(!usado.has(i.rota)&&!FORA.has(i.rota))out.find(z=>z.id===a.id).itens.push({...i,abas:[]})}));return out}
REG.mapa=()=>{const L=areas().map(a=>({area:a.id,nome:a.nome,itens:a.itens.flatMap(i=>[{rota:i.rota,nome:i.nome,curto:i.curto,icone:i.icone,dentro:null},...i.abas.slice(1).map(f=>({rota:f.rota,nome:f.nome,curto:f.aba,icone:f.icone,dentro:i.rota}))])}));
  if(S.org)L.push({area:'organizar',nome:'Organizar',itens:cat().orgs.filter(o=>o.tipo!=='acao').map(o=>({rota:o.rota,nome:o.nome,curto:o.curto,icone:o.icone,dentro:null}))});return L};
let memo={};
export function vivo(it){const ch=it.rota,agora=Date.now();if(memo.D!==S.D||memo.eu!==S.eu||memo.o!==S.org||agora-memo.t>2500)memo={D:S.D,eu:S.eu,o:S.org,t:agora,m:{}};if(ch in memo.m)return memo.m[ch];
  let v=null;try{if(ch==='podio'&&(S.tp||[])[0])v=VIVO.podio();else if(it.dado){const d=it.dado();if(d!=null&&d!=='')v=[String(d).slice(0,28),'']}else if(VIVO[ch])v=VIVO[ch]()}catch(er){console.error(er)}return memo.m[ch]=v&&v[0]!=null&&v[0]!==''?[String(v[0]),String(v[1]||'')]:null}

// a família de uma tela: as abas da faixa (mãe + de dentro), com o piloto da tela junto (garagem:Juca), ou null se ela mora sozinha
const COMPIL=new Set(['piloto','garagem','carteira','conquistas','trofeus']);
export function familia(rota){const[t,arg]=rota.split(':');if(rota.startsWith('titulo:montar'))return null;for(const a of areas())for(const i of a.itens){if(!i.abas.length||!i.abas.some(x=>x.rota===t&&x.tipo==='tela'))continue;
  const n=COMPIL.has(t)&&(arg&&S.D.P[arg]?arg:euN());return{mae:i,at:t,abas:i.abas.map(x=>({...x,vai:x.rota===t?rota:n&&COMPIL.has(x.rota)?x.rota+':'+n:x.rota}))}}return null}
const euN=()=>eu()?.name||S.D.L[0]?.name||'';
// faixa de abas de dentro: voltar, abas e "?" numa linha só. A que abre em tela cheia leva a setinha.
export const faixaHTML=(f,volta,aj)=>`${volta?`<button class="ib vt" data-a="volta" aria-label="Voltar">${ic('volta')}</button>`:'<i class="vz0"></i>'}<div class="tr" role="group" aria-label="${e(f.mae.nome)}">${f.abas.map(x=>`<button data-a="aba" data-v="${e(x.vai)}"${x.rota===f.at?' aria-current="page"':''}>${e(x.aba)}${x.tipo==='cheia'?ic('fora'):''}</button>`).join('')}</div>${aj}`;
// telas de detalhe: a área em que elas acendem a barra quando abertas por fora (foto, link, menu)
const DET={etapa:'campeonato',carta:'pilotos',especial:'pilotos',creditos:'clube',org:'clube',lancar:'clube',editar:'clube',corridas:'clube',proxima:'clube',pilotos:'clube',ajustar:'clube',anuncios:'clube',kit:'clube',premios:'clube',anunciante:'clube',patro:'clube'};
export const areaDe=t=>{if(DET[t])return DET[t];for(const a of areas())if(a.itens.some(i=>i.rota===t||i.abas.some(x=>x.rota===t)))return a.id;return null};

// ───────────── OS 2 ARRANJOS DE MENU, sobre o mesmo mapa
export const PADRAO=1;
// a escolha antiga (opcao 'menu', rodadas 5 e 6) era entre outros quatro menus: não vale mais e é apagada; a nova fica em 'menu7'
if(opcao('menu')!=null)setOpcao('menu',null);
export const menuN=()=>{const n=+opcao('menu7',PADRAO);return MENUS[n]?n:PADRAO};
const bt=(g,i,t,gu=g)=>`<button data-g="${g}" data-guia="${gu}">${ic(i)}<span>${t}</span></button>`;
export const CAPA={campeonato:'a-campeonato',pista:'kartodromo',pilotos:'a-pilotos',clube:'a-clube'};
export const MENUS={
1:{n:1,nome:'Cinco áreas',linha:'Cinco botões embaixo. Cada área abre numa capa com tudo o que tem nela.',
  abas:()=>['inicio','a-campeonato','kartodromo','a-pilotos','a-clube'],raiz:a=>a,onde:t=>t==='inicio'?'inicio':Object.values(CAPA).includes(t)?t:null,area:t=>CAPA[areaDe(t)]||null,
  barra:()=>bt('inicio','casa','Início')+bt('a-campeonato','trofeu','Campeonato','area:campeonato')+`<button data-g="kartodromo" data-guia="pista" aria-label="Pista" class="meio"><i>${ic('d3')}</i><span>Pista 3D</span></button>`+bt('a-pilotos','capacete','Pilotos','area:pilotos')+bt('a-clube','pessoas','Clube','area:clube')},
2:{n:2,nome:'Atalhos e menu',linha:'Ranking e Etapas direto na barra. O resto fica no botão Menu, com busca.',
  abas:()=>['inicio','ranking','etapas'],raiz:a=>a,onde:t=>t==='inicio'||t==='ranking'||t==='etapas'?t:null,area:()=>null,
  barra:()=>bt('inicio','casa','Início')+bt('ranking','lista','Ranking')+`<button data-a="pista" data-guia="pista" aria-label="Abrir a pista 3D" class="meio"><i>${ic('d3')}</i><span>Pista 3D</span></button>`+bt('etapas','band','Etapas')+`<button data-a="gaveta" data-guia="busca" class="gvb" aria-label="Menu com todas as funções" aria-expanded="false">${ic('grade')}${ic('x')}<span>Menu</span></button>`}};

// ───────────── MENU ABERTO (gaveta): cada destino numa linha, o que mora dentro dele ao lado; os destinos simples em pares. Com busca. É também a rota antiga `mais`.
const semAc=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// palavras que a busca também entende para cada função
const BUSCA={conquistas:'medalhas zoeira',cartas:'album',piloto:'perfil',garagem:'kart macacao capacete kit',elos:'kit kart macacao luva subiu caiu forca',patros:'anunciante cota placa',numeros:'estatisticas recordes',titulo:'simulador campeao',ajuda:'tour duvida como',voce:'eu sou temporada menu creditos',voto:'votacao enquete',cartaz:'proxima etapa imagem'};
const q=x=>e(semAc([x.nome,x.curto,x.aba,x.sub,BUSCA[x.rota]].filter(Boolean).join(' ')));
const li=(x,c='',at='')=>`<button class="gi ${c}" data-g="${e(x.rota)}" data-q="${q(x)}"${at}>${ic(x.icone)}<span>${e(x.curto)}</span></button>`;
// atalhos que só aparecem na busca: levam direto ao pedaço de uma função
const atalhos=()=>[{rota:'conquistas::secretas',nome:'Conquistas secretas',curto:'Secretas',icone:'interroga',sub:'medalha secreta escondida'},...(K.ALL.some(b=>b.nova)?[{rota:'conquistas::novas',nome:'Medalhas novas',curto:'Novas',icone:'medalha',sub:'conquistas novas'}]:[]),{rota:'eusou',nome:'Eu sou',curto:'Quem sou eu',icone:'eu',sub:'trocar piloto'},{rota:'temporada',nome:'Temporada',curto:'Temporada',icone:'cal',sub:'ano exemplo'},{rota:'menus',nome:'Menu do app',curto:'Menu do app',icone:'painel',sub:'proposta'},{rota:'creditos',nome:'Créditos',curto:'Créditos',icone:'info',sub:'licenca'}];
export function gavetaHTML(){const A=areas(),org=cat().orgs;
  const linha=i=>i.abas.length?`<div class="gl">${li(i)}<div class="gd">${i.abas.slice(1).map(x=>`<button data-g="${e(x.rota)}" data-q="${q(x)}">${e(x.aba)}</button>`).join('')}</div></div>`:'';
  const area=a=>{const com=a.itens.filter(i=>i.abas.length),sem=a.itens.filter(i=>!i.abas.length);return`<section><h3 class="T">${e(a.nome)}</h3>${com.map(linha).join('')}${sem.length?`<div class="gp">${sem.map((i,k)=>li(i,k===sem.length-1&&sem.length%2?'in':'')).join('')}</div>`:''}</section>`};
  return`<div class="pega"><h2 class="T">Menu</h2>${selo()}<button class="ib" data-a="fecha" aria-label="Fechar o menu">${ic('x')}</button></div>
  <label class="gb">${ic('busca')}<input type="search" placeholder="Buscar função" aria-label="Buscar função" autocomplete="off" autocapitalize="off" enterkeyhint="go"></label>
  <div class="co"><section hidden><h3 class="T">Direto ao ponto</h3><div class="gp">${atalhos().map(x=>li(x,'',' data-sb hidden')).join('')}</div></section>${A.map(area).join('')}${org.length?`<section class="go"><h3 class="T">Organizador</h3><div class="gp">${org.map((x,k)=>li(x,k===org.length-1&&org.length%2?'in':'')).join('')}</div></section>`:''}<p class="gn" hidden>Nenhuma função com esse nome.</p></div>`}
export function ligaGaveta(el,abre){const inp=el.querySelector('.gb input'),co=el.querySelector('.co'),bs=[...co.querySelectorAll('button')];
  const filtra=()=>{const t=semAc(inp.value.trim());let n=0;bs.forEach(b=>{const ok=b.dataset.sb!==undefined?!!t&&b.dataset.q.includes(t):!t||b.dataset.q.includes(t);b.hidden=!ok;if(ok)n++});co.querySelectorAll('.gl').forEach(s=>{s.hidden=!s.querySelector('button:not([hidden])')});co.querySelectorAll('section').forEach(s=>{s.hidden=!s.querySelector('button:not([hidden])')});co.classList.toggle('bsc',!!t);el.querySelector('.gn').hidden=n>0;co.scrollTop=0};
  inp.addEventListener('input',filtra);inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();const b=bs.find(x=>!x.hidden);if(b&&inp.value.trim())abre(b.dataset.g)}})}

// ───────────── SELETOR DA PROPOSTA (provisório): fica em Você e no fim do tour
const mini=n=>{const f='<rect x="1" y="1" width="54" height="94" rx="7" fill="#fff" stroke="#000" stroke-width="2"/>',bar=x=>`<rect x="2" y="80" width="52" height="14" fill="#000"/>${x}`,
  C={1:`<rect x="2" y="2" width="52" height="17" fill="#ffd500"/><rect x="6" y="8" width="26" height="6" fill="#000"/><rect x="5" y="23" width="46" height="24" fill="#000"/><rect x="8" y="27" width="20" height="4" fill="#ffd500"/><rect x="8" y="40" width="40" height="4" fill="#555"/><rect x="5" y="50" width="22" height="26" fill="#d3d7dc"/><rect x="29" y="50" width="22" height="26" fill="#d3d7dc"/>${bar([0,1,2,3,4].map(i=>i===2?'<rect x="23" y="77" width="10" height="10" fill="#ffd500"/>':`<rect x="${5.5+i*9.8}" y="85" width="6" height="4" fill="${i===1?'#ffd500':'#fff'}"/>`).join(''))}`,
  2:`<rect x="2" y="2" width="52" height="16" fill="#d3d7dc"/><rect x="2" y="18" width="52" height="62" fill="#111"/><rect x="6" y="23" width="44" height="7" fill="#444"/>${[0,1,2,3].map(r=>`<rect x="6" y="${35+r*11}" width="7" height="7" fill="#ffd500"/><rect x="16" y="${37+r*11}" width="14" height="3" fill="#fff"/><rect x="34" y="${37+r*11}" width="16" height="3" fill="#777"/>`).join('')}${bar([0,1,2,3,4].map(i=>i===2?'<rect x="23" y="77" width="10" height="10" fill="#ffd500"/>':`<rect x="${5.5+i*9.8}" y="85" width="6" height="4" fill="${i===4?'#ffd500':'#fff'}"/>`).join(''))}`};
  return`<svg viewBox="0 0 56 96" width="56" height="96" aria-hidden="true">${f}<clipPath id="mn${n}"><rect x="2" y="2" width="52" height="92" rx="6"/></clipPath><g clip-path="url(#mn${n})">${C[n]}</g></svg>`};
registra({rota:'menus',tipo:'folha',monta(){const at=menuN();return['Proposta: menu do app',`<p class="s" style="padding-bottom:6px">Toque num deles e o app muda na hora. Dá para trocar de novo quando quiser, na tela Você.</p><div class="mns">${Object.keys(MENUS).map(n=>+n).map(n=>`<button data-a="menu" data-v="${n}" aria-pressed="${n===at}">${mini(n)}<span><b class="T">${MENUS[n].nome}</b><span class="s">${MENUS[n].linha}</span></span>${n===at?ic('ok'):''}</button>`).join('')}</div>`]}});
REG.menus=()=>({atual:menuN(),lista:Object.values(MENUS).map(m=>({n:m.n,nome:m.nome,linha:m.linha,desenho:mini(m.n)}))});
