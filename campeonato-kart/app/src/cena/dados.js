// Dados das cenas, já conferidos e sem nada inventado: pódio de uma bateria, troféus de um piloto, garagem de um piloto e mudanças de elo.
// Vêm do núcleo (S.N.paraPodio, S.N.analises.trofeus, S.N.garagem, S.N.analises.elos); se a função faltar, o pódio, a garagem e as mudanças saem de S.D e a estante abre vazia.
import{S,cor,longa,data,secretaFechada}from'../base.js';
import{NOMES as ELOS}from'./kit.js';
const HEX=/^#[0-9a-f]{6}$/i,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b?v:null;

export function podioDe(id){const D=S.D;if(!D||!D.R.length)return null;const r=id?D.R.find(q=>q.id===id):D.R[D.R.length-1];if(!r)return null;let p=null;
  try{p=S.N?.paraPodio?.(r.id)||null}catch(er){console.error(er)}
  if(!p){ // núcleo sem a função: monta do que a tela já tem
    p={id:r.id,titulo:r.title,data:r.date,exemplo:!!S.ex,destaques:r.f?[{premio:'volta',titulo:'Melhor volta',nome:r.f.who,valor:r.f.best?S.K.tm(r.f.best).replace('.',','):''}]:[],
      linhas:r.xs.map(x=>{const q=D.P[x.who],e=q&&q.eh&&q.eh[r.id]!=null?S.K.elo(q.eh[r.id]).i:null;
        return{pos:x.pos||null,nome:x.who,elo:e,cor:cor(x.who),pontos:x.p||0,dif:null,melhor:x.best||null,voltaRapida:!!(r.f&&r.f.who===x.who),eleito:false,classificado:!!x.pos}})}}
  const L=(p.linhas||[]).filter(l=>l&&l.nome).map(l=>{const c=Array.isArray(l.cor)&&HEX.test(l.cor[0]||'')&&HEX.test(l.cor[1]||'')?l.cor:cor(l.nome),cl=l.classificado!==false&&int(l.pos,1,99)!=null;
    return{pos:cl?l.pos:null,nome:String(l.nome),elo:int(l.elo,0,9),cor:[c[0],c[1]],pontos:Number.isFinite(l.pontos)?l.pontos:0,dif:typeof l.dif==='string'&&l.dif?l.dif:null,melhor:Number.isFinite(l.melhor)&&l.melhor>0?l.melhor:null,voltaRapida:!!l.voltaRapida,eleito:!!l.eleito}});
  const top=[1,2,3].map(n=>L.find(l=>l.pos===n)||null),resto=L.filter(l=>!top.includes(l)).reverse(); // resto: do último ao 4º (quem não se classificou vem primeiro)
  const dt=String(p.data||r.date||''),ok=/^\d{4}-\d\d-\d\d$/.test(dt);
  return{id:r.id,titulo:String(p.titulo||r.title||'Bateria'),data:dt,dataTxt:ok?`${longa(dt)} de ${data(dt).y}`:'',exemplo:p.exemplo!=null?!!p.exemplo:!!S.ex,linhas:L,top,resto,
    destaques:(p.destaques||[]).filter(d=>d&&d.nome&&d.titulo).map(d=>({premio:String(d.premio||''),titulo:String(d.titulo),nome:String(d.nome),valor:d.valor==null?'':String(d.valor)}))}}

const TIPOS=['campeao','vice','terceiro','copa','vitoria','eleito','volta','recorde'],METAIS=['ouro','prata','bronze'];
// conquista secreta fechada = quem está no aparelho ("Eu sou") ainda não ganhou: não pode ver nome, desenho nem motivo, em tela nenhuma. A regra é uma só, da casca (secretaFechada);
// se o pacote dela ainda não tiver a função, vale a mesma conta feita aqui (sem "Eu sou", toda secreta fica fechada).
export const medFechadaPara=b=>{if(!b||!b.secreta)return false;try{if(typeof secretaFechada==='function')return!!secretaFechada(b)}catch(er){console.error(er)}const m=S.eu&&S.D&&S.D.P?S.D.P[S.eu]:null;return!(m&&m.c&&m.c[b.id])};
// sempre da temporada em tela (S.temp): 'exemplo' = só os simulados, 'teste' = só o dia de teste, ano = as temporadas reais. Nunca mistura exemplo com real.
export function trofeusDe(nome){let t=null;try{t=S.N?.analises?.trofeus?.(nome,S.temp)||null}catch(er){console.error(er)}
  const itens=(t&&Array.isArray(t.itens)?t.itens:[]).filter(i=>i&&TIPOS.includes(i.tipo)).map((i,n)=>({id:String(i.id||i.tipo+n),tipo:i.tipo,metal:METAIS.includes(i.metal)?i.metal:'ouro',titulo:String(i.titulo||''),sub:String(i.sub||''),temporada:i.temporada==null?'':String(i.temporada),data:/^\d{4}-\d\d-\d\d$/.test(i.data||'')?i.data:'',corrida:i.corrida?String(i.corrida):null,exemplo:!!i.exemplo}));
  const K=S.K,med=(t&&Array.isArray(t.medalhas)?t.medalhas:[]).map(m=>({id:String(m.id),nivel:int(m.nivel,0,5)??0,b:K.ALL.find(b=>b.id===m.id)})).filter(m=>m.b).map(m=>({...m,fechada:medFechadaPara(m.b)})); // fechada: desenhe só a medalha trancada
  const c={ouro:0,prata:0,bronze:0};itens.forEach(i=>c[i.metal]++);
  return{nome,itens,medalhas:med,contagem:c,proximo:t&&t.proximo&&t.proximo.falta?{titulo:String(t.proximo.titulo||''),falta:String(t.proximo.falta)}:null,temDados:!!t,exemplo:!!(t&&t.exemplo)||itens.some(i=>i.exemplo)}}

// ───── garagem: sempre da temporada em tela. null = piloto desconhecido. Nada inventado: sem elo fica com o kit branco. Piloto não tem número: o número que aparece é o do KART mais usado.
export function garagemDe(nome){if(!nome||!S.D)return null;const p=S.D.P?S.D.P[nome]:null;let g=null;try{g=S.N?.garagem?.(nome,S.temp)||null}catch(er){console.error(er)}
  if(!g&&!p)return null;
  if(!g){ // núcleo sem a função: o que a ficha já sabe
    const el=p.elo!=null&&p.runs&&p.runs.length?S.K.elo(p.elo):null,ca=S.K.car(p.xp||0),us={};(p.runs||[]).forEach(u=>{if(u.x&&u.x.n)us[u.x.n]=(us[u.x.n]||0)+1});const k=Object.keys(us).sort((a,b)=>us[b]-us[a])[0];
    g={nome,cor:cor(nome),elo:el?{i:el.i,nome:el.name}:null,carreira:{i:ca.i,nome:ca.name},kartMaisUsado:k?{kart:k,modelo:'',vezes:us[k]}:null,melhorVolta:p.best||null,baterias:(p.runs||[]).length,exemplo:!!S.ex}}
  const c=Array.isArray(g.cor)&&HEX.test(g.cor[0]||'')&&HEX.test(g.cor[1]||'')?g.cor:cor(nome),ei=g.elo?int(g.elo.i,0,9):null,ci=g.carreira?int(g.carreira.i,0,7):null,bat=int(g.baterias,0,9999)||0,k=g.kartMaisUsado;
  return{nome:String(g.nome||nome),cor:[c[0],c[1]],elo:bat?ei:null,eloNome:bat&&ei!=null?ELOS[ei]:'',carreira:ci,carreiraNome:g.carreira&&g.carreira.nome?String(g.carreira.nome):'',
    kart:k&&k.kart!=null&&String(k.kart)!==''?{kart:String(k.kart),modelo:String(k.modelo||''),vezes:int(k.vezes,1,9999)||1}:null,melhorVolta:Number.isFinite(g.melhorVolta)&&g.melhorVolta>0?g.melhorVolta:null,baterias:bat,exemplo:g.exemplo!=null?!!g.exemplo:!!S.ex}}

// ───── mudanças de elo, da mais nova para a mais antiga. Chave de visto: 'elo:'+id.
// número do kart que o piloto usou naquela bateria (vai na placa da cena); null se a folha não diz
const kartDa=(id,nome)=>{try{const x=S.D.R.find(r=>r.id===id)?.xs.find(x=>x.who===nome);return x&&x.n!=null&&String(x.n)!==''?String(x.n):null}catch(_){return null}};
const mud=m=>{if(!m||m.id==null||!m.nome||!m.de||!m.para)return null;const a=int(m.de.i,0,9),b=int(m.para.i,0,9);if(a==null||b==null||a===b)return null;const nome=String(m.nome),dt=/^\d{4}-\d\d-\d\d$/.test(m.data||'')?m.data:'';
  return{id:String(m.id),corrida:m.corrida?String(m.corrida):'',titulo:String(m.titulo||''),data:dt,dataTxt:dt?`${longa(dt)} de ${data(dt).y}`:'',nome,de:a,para:b,deNome:ELOS[a],paraNome:ELOS[b],subiu:b>a,exemplo:m.exemplo!=null?!!m.exemplo:!!S.ex,cor:cor(nome),kart:kartDa(m.corrida,nome)}};
// sem a função do núcleo: refaz pela força de cada um depois de cada bateria (a estreia define o elo e não conta)
const mudLocal=so=>{const D=S.D,o=[];if(!D||!D.R)return o;for(const nome in D.P){const p=D.P[nome];let ant=null;if(!p||!p.eh)continue;for(const r of D.R){if(p.eh[r.id]==null)continue;const i=S.K.elo(p.eh[r.id]).i;if(ant!=null&&i!==ant&&(!so||so===r.id))o.push({id:r.id+':'+nome,corrida:r.id,titulo:r.title,data:r.date,nome,de:{i:ant},para:{i},exemplo:!!S.ex});ant=i}}
  const ord=Object.fromEntries(D.R.map((r,i)=>[r.id,i]));return o.sort((a,b)=>ord[b.corrida]-ord[a.corrida])};
export function mudancas(){let L=null;try{L=S.N?.analises?.elos?.(S.temp)}catch(er){console.error(er)}if(!Array.isArray(L))L=seguroL(()=>mudLocal());return L.map(mud).filter(Boolean)}
// as de uma bateria (o núcleo mostra mesmo a bateria ainda escondida: serve logo depois da revelação do pódio)
export function mudancasDa(corridaId){let L=null;try{L=S.N?.analises?.elosDa?.(corridaId)}catch(er){console.error(er)}if(!Array.isArray(L))L=seguroL(()=>mudLocal(corridaId));return L.map(mud).filter(Boolean)}
const seguroL=f=>{try{return f()||[]}catch(er){console.error(er);return[]}};
export function mudanca(id){id=String(id||'');return mudancas().find(m=>m.id===id)||mudancasDa(id.split(':')[0]).find(m=>m.id===id)||null}
export const eloVisto=id=>{try{return!!S.N?.visto?.('elo:'+id)}catch(_){return false}};
export const marcaElo=id=>{try{S.N?.marcarVisto?.('elo:'+id)}catch(er){console.error(er)}};
