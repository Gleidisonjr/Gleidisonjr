// Hall da fama: campeões por temporada e semestre, e a galeria de recordistas
import{registra,encaixa,tela,S,e,ic,capa,cores,pl,mil}from'../base.js';
import{hall,valeTitulo,ano,faltas}from'./fonte.js';
import{comSelo,cedo,tarja,lista,curto,tam}from'./pecas.js';

const anoDe=c=>c.temporada==='exemplo'?'2027':c.ano||c.temporada;
const taca=c=>c.semestre?`${c.semestre}º semestre de ${anoDe(c)}`:`Temporada ${anoDe(c)}`;
const campeao=(c,i)=>`<button class="nv-camp toc" data-ir="piloto:${e(c.nome)}" style="${cores(c.nome)};--i:${i}" data-vi><i class="nv-fx"></i><span class="nv-hm bate">${capa(c.nome,150)}</span><span class="nv-oq"><b class="T">${c.semestre?'Campeão do':'Campeão de'}</b><span>${c.semestre?`${c.semestre}º semestre de ${anoDe(c)}`:anoDe(c)}</span></span>${tarja(c.nome,mil(c.pontos))}<span class="nv-pe">${mil(c.pontos)} pontos em ${pl(c.baterias,'bateria','baterias')}</span></button>`;
// recordista: o número, o que ele mede, o dono e quem vem atrás
function placa(k,v,um,varios,grande){if(!v?.length)return'';const t=v[0],emp=v.filter(x=>x.n===t.n),seg=v.filter(x=>x.n<t.n).slice(0,2);
  return`<button class="nv-rec${grande?' nv-gde':''} toc" data-ir="piloto:${e(t.nome)}" style="${cores(t.nome)}" data-vi aria-label="${t.n} ${t.n===1?um:varios}: ${e(t.nome)}"><span class="nv-hm">${capa(t.nome,grande?132:72)}</span><b class="T nv-num">${t.n}</b><span class="nv-oq">${t.n===1?um:varios}</span><b class="T N nv-nm" style="${tam(t.nome,grande?11.8:7.7,grande?86:38,grande?7:5).st}">${tam(t.nome,grande?11.8:7.7,grande?86:38,grande?7:5).h}</b><span class="nv-pe">${emp.length>1?`empatado com ${lista(emp.slice(1,3).map(x=>e(curto(x.nome))))}${emp.length>3?' e mais '+(emp.length-3):''}`:seg.length?seg.map((x,i)=>`${i+2}º ${e(curto(x.nome))}, ${x.n}`).join('<br>'):'ninguém mais chegou lá'}</span></button>`}

function monta(){const T='Hall da fama',D=S.D;if(!D.R.length)return tela(T,cedo('A galeria está vazia','Os campeões e os recordistas entram aqui conforme as baterias acontecem.'),{fundo:'am'});
  const h=hall(),em=h.emDisputa,L=h.lideres||{},an=em?.anual,F=valeTitulo()?faltas().length:0;
  const disputa=valeTitulo()&&(an||em)?`<div class="nv-disp" data-vi><div class="nv-dh"><b class="T">Temporada ${ano()}</b><span class="selo">em disputa</span></div>
    ${an?.lider?`<button class="toc" data-ir="titulo">${tarja(an.lider,mil(an.pontos))}<span class="nv-pe">${an.vice?`Na ponta, ${an.vantagem?pl(an.vantagem,'ponto','pontos')+' à frente de '+e(curto(an.vice)):'empatado com '+e(curto(an.vice))}. `:''}${F?(F===1?'Falta 1 bateria.':`Faltam ${F} baterias.`):''}</span><span class="fio">Abrir o simulador de título ${ic('vai')}</span></button>`:''}
    ${em?.semestre&&em.lider?`<p class="nv-sm"><b>${em.semestre}º semestre:</b> ${e(curto(em.lider))} lidera com ${pl(em.pontos,'ponto','pontos')}${em.vice?`, ${em.vantagem?em.vantagem+' à frente de '+e(curto(em.vice)):'empatado com '+e(curto(em.vice))}`:''}, depois de ${pl(em.baterias,'bateria','baterias')}.</p>`:em?.semestre?`<p class="nv-sm"><b>${em.semestre}º semestre:</b> ainda sem baterias.</p>`:''}</div>`:'';
  const camp=h.campeoes.length?h.campeoes.map(campeao).join(''):valeTitulo()?`<p class="nv-nota">O primeiro campeão entra aqui quando fechar o semestre. Vale semestre com três baterias ou mais.</p>`:`<p class="nv-nota">O teste de setembro não valeu título. A galeria de campeões abre com a temporada.</p>`;
  const gal=[placa('v',L.vitorias,'vitória','vitórias',1),placa('p',L.podios,'pódio','pódios'),placa('f',L.voltasRapidas,'melhor volta','melhores voltas'),placa('sv',(L.seqVitorias||[]).filter(x=>x.n>1),'vitória seguida','vitórias seguidas'),placa('sp',(L.seqPodios||[]).filter(x=>x.n>1),'pódio seguido','pódios seguidos'),(L.baterias||[]).filter(x=>x.n===L.baterias[0].n).length<3?placa('b',L.baterias,'bateria corrida','baterias corridas'):''].filter(Boolean);
  return tela(T,`<section class="tit esc nv-hh" data-vi><h1 class="T">Hall da fama</h1>${comSelo('Os nomes que ficam.')}</section>
  <section class="bk esc nv-cps"><h2>Campeões</h2>${disputa}${camp}</section>
  <section class="bk asf nv-gal"><h2>Recordistas</h2><p class="s">${S.temp==='teste'?'No teste de setembro de 2026.':S.ex?'Na temporada de exemplo.':'Em todas as temporadas.'}${D.R.length<4?` Ainda é cedo: são só ${pl(D.R.length,'bateria','baterias')}.`:''}</p><div class="nv-recs">${gal.join('')}</div>
  <button class="fio" style="margin-top:16px;color:#ffd500" data-ir="recordes">Recordes da pista ${ic('vai')}</button></section>`,{fundo:'esc',cab:'#fff'})}

registra({rota:'hall',titulo:'Hall da fama',tipo:'tela',monta,entrada:{secao:'campeonato',sub:'Campeões e recordistas',ordem:20},fotos:['hall','teste:hall']});
