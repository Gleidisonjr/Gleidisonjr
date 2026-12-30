// De onde vêm os números das telas novas: NUCLEO.analises quando existe; senão, o cálculo local (calc.js) no mesmo formato.
import{S,cor}from'../base.js';
import*as C from'./calc.js';
const A=()=>S.N?.analises||null;
const tenta=(f,alt)=>{try{const v=f();if(v!==undefined)return v}catch(er){console.warn('[novas] núcleo não respondeu, uso o cálculo local:',er?.message||er)}return alt()};
// guarda enquanto os dados em tela forem os mesmos (o ui troca S.D a cada mudança)
let memo={},dono=null,ouve=null;
const guarda=(k,f)=>{if(S.N&&ouve!==S.N){ouve=S.N;try{S.N.aoMudar(()=>{memo={}})}catch(_){}} // regras, próxima etapa e votos mudam sem trocar S.D
  if(dono!==S.D){dono=S.D;memo={}}return k in memo?memo[k]:(memo[k]=f())};
export const chave=()=>S.temp+'|'+S.D.R.length+'|'+(S.D.R[S.D.R.length-1]?.id||'');
export const regras=()=>tenta(()=>S.N?S.N.regras():undefined,()=>S.KIT.rules);
export const hoje=()=>tenta(()=>S.N?S.N.hoje(S.temp):undefined,()=>S.KIT.HOJE||'');
export const ano=()=>S.ex?'2027':/^\d{4}$/.test(S.temp)?S.temp:(S.D.R[0]?.date||hoje()).slice(0,4);
export const nomeTemp=()=>S.temp==='teste'?'pré-temporada 2026':ano();
export const valeTitulo=()=>S.temp!=='teste'&&S.temp!=='tudo';

// ───── título
// baterias que faltam, com o semestre de cada uma (mesma regra do núcleo: metade das baterias do ano em cada semestre)
export const faltas=()=>guarda('falt',()=>{if(!valeTitulo())return[];const R=regras(),D=S.D,a=ano(),h=hoje();if(h>a+'-12-31')return[];
  let n=Math.max(0,(R.etapas||0)-D.R.length);const nu=tenta(()=>A()?.titulo(S.temp)?.restantes,()=>undefined);if(nu!=null)n=nu;if(!n)return[];
  // só valem etapas futuras da temporada em tela (no exemplo, uma etapa real já marcada não entra na conta do exemplo)
  const fut=(tenta(()=>S.N?S.N.futuras(S.temp):undefined,()=>S.KIT.futuras)||[]).filter(f=>f&&f.date&&(f.real!=null?f.real===!S.ex:!!f.exemplo===!!S.ex)),px=fut[0],s=S.K.half(px&&px.date.slice(0,4)===a?px.date:h<a?a+'-01-01':h),f1=D.R.filter(r=>S.K.half(r.date)===a+'-1').length,q=s===a+'-1'?Math.max(1,Math.ceil((R.etapas||0)/2)-f1):0;
  // rótulos: etapas marcadas quando houver; senão, numeração seguida
  const ult=D.R[D.R.length-1],m=ult&&/Etapa (\d+)/i.exec(ult.title||''),o=[];let et=m?+m[1]:0,k=0;const uso=ult?D.R.filter(r=>r.date===ult.date).length:2;
  if(ult&&m&&uso<2)o.push({etapa:et,bat:2,date:ult.date});
  while(o.length<n){const f=fut[k++],ok=f&&+f.etapa>et;et=ok?+f.etapa:et+1;for(let b=1;b<=2&&o.length<n;b++)o.push({etapa:et,bat:b,date:ok?f.date:''})}
  o.forEach((x,i)=>{x.sem=i<q?a+'-1':a+'-2';x.rot=`Etapa ${x.etapa}, bateria ${x.bat}`});return o});
// o simulador usa um motor só (calc.titulo); aqui ele é conferido contra o núcleo e avisa no console se divergir
export const confere=(q,sim=[])=>{const an=A();if(!an)return null;try{const o=sim.length?an.simular(sim,S.temp):an.titulo(S.temp),d=q.linhas.filter(l=>{const x=o.linhas.find(y=>y.nome===l.nome);return!x||x.pontos!==l.pontos||x.max!==l.max||x.min!==l.min||x.pos!==l.pos});if(d.length)console.warn('[novas] simulador diverge do núcleo em',d.map(l=>l.nome).join(', '));return d.length}catch(er){return null}};
export const quadro=(sim=[])=>sim.length?C.titulo(S.D,S.K,regras(),faltas(),sim):guarda('quadro',()=>{const q=C.titulo(S.D,S.K,regras(),faltas(),[]);confere(q);return q});
export const chances=()=>guarda('chances',()=>{const n=faltas().length;if(!n||!S.D.L.length)return[];return tenta(()=>A()?.chances(S.temp),()=>S.K.sim(S.D,n,regras().points,1500).map(s=>({nome:s.p.name,chance:s.champ})).sort((a,b)=>b.chance-a.chance))});

// ───── confronto, freguesia, karts
// total oficial de um piloto depois de cada bateria (com o descarte de cada semestre): o último valor é p.tot
export const acumulado=p=>guarda('acum'+p.name,()=>C.acumulado(S.D,S.K,regras(),p));
export const confronto=(a,b)=>tenta(()=>A()?.confronto(a,b,S.temp),()=>C.confronto(S.D,S.K,a,b));
export const freguesia=()=>guarda('freg',()=>tenta(()=>A()?.freguesia(S.temp),()=>C.freguesia(S.D)));
export const pares=()=>guarda('pares',()=>C.pares(S.D));
// resposta oficial única (NUCLEO.analises.karts): `rapidos` e `lentos` são os destaques; quem não trouxer os dois ganha pela mesma regra
export const karts=()=>guarda('karts',()=>{const k=tenta(()=>A()?.karts(S.temp),()=>C.karts(S.D,S.K));if(k&&!k.rapidos){const bom=[...k.karts].sort((a,b)=>a.efeito-b.efeito).filter(x=>x.amostra!=='pouca');k.rapidos=bom.filter(x=>x.efeito<0).slice(0,5);k.lentos=bom.filter(x=>x.efeito>0).reverse().slice(0,5)}return k});

// ───── temporadas que entram nos recordes e no hall: as reais juntas (com o teste); o exemplo fica sozinho
const temporadas=()=>{const N=S.N;if(!N||S.ex||S.temp==='teste')return[{id:S.temp,nome:nomeTemp(),D:S.D,semTitulo:S.temp==='teste'}];
  const ts=tenta(()=>N.temporadas().filter(t=>!t.exemplo&&!t.vazia),()=>[]),o=[{id:'teste',nome:'pré-temporada 2026',D:tenta(()=>N.dados('teste'),()=>null),semTitulo:true},...ts.filter(t=>t.id!=='teste').map(t=>({id:t.id,nome:t.id,D:t.id===S.temp?S.D:tenta(()=>N.dados(t.id),()=>null)}))].filter(t=>t.D?.R.length);
  return o.sort((a,b)=>a.D.R[0].date.localeCompare(b.D.R[0].date))};
export const escopo=()=>S.ex||S.temp==='teste'||!S.N?S.temp:'tudo';
// recordes: listas do núcleo + o que só o cálculo local traz (quanto cada recorde baixou, por modelo, as dez voltas)
export const recordes=()=>guarda('rec',()=>{const loc=C.recordes(temporadas()),nu=tenta(()=>A()?.recordes(escopo()),()=>null);if(!nu?.pistas?.length)return loc;
  return{...loc,...nu,pistas:nu.pistas.map(p=>{const l=loc.pistas.find(x=>x.pista===p.pista)||{};return{...l,...p,evolucao:(p.evolucao||[]).map((x,i,v)=>({...x,baixou:i?v[i-1].tempo-x.tempo:null})),quase:(p.quase||[]).slice(0,5)}}).sort((a,b)=>(b.top?.length||0)-(a.top?.length||0))}});
export const hall=()=>guarda('hall',()=>{const loc=C.hall(temporadas(),S.K,S.temp,hoje(),regras()),nu=tenta(()=>A()?.hall(S.temp),()=>null);if(!nu)return loc;
  return{campeoes:nu.campeoes||[],emDisputa:loc.emDisputa||nu.emDisputa?{...(loc.emDisputa||{}),...(nu.emDisputa||{lider:null})}:null,lideres:{...loc.lideres,...nu.lideres}}});
export const retro=n=>guarda('retro'+n,()=>{const loc=C.retro(S.D,S.K,n,S.temp);if(!loc)return null;const nu=tenta(()=>A()?.retro(n,S.temp),()=>null),o=nu?{...loc,...nu,km:loc.km}:{...loc,melhorCorrida:loc.melhorCorrida&&{...loc.melhorCorrida,ganhou:null}}; // km = voltas contadas x pista (o núcleo soma a volta punida: daria "305 voltas, 306 km")
  // a melhor corrida escolhida pelo núcleo ganha os detalhes da própria bateria
  const p=S.D.P[n],mc=o.melhorCorrida,i=mc?p.runs.findIndex(u=>u.r.id===mc.corrida):-1;if(i>=0){const u=p.runs[i],a=p.runs[i-1];o.melhorCorrida={...mc,pontos:u.x.p,de:u.r.xs.length,subiu:a?.x.pos&&u.x.pos?a.x.pos-u.x.pos:0,volta:u.fast}}return o});
export const apelido=n=>guarda('ap'+n,()=>C.apelido(S.D,S.K,n,S.temp==='teste'));

// ───── votação "piloto do dia"
const local={}; // sem núcleo (arquivo solto): voto só na memória, e só na temporada de exemplo
const nada=m=>({apuracao:[],total:0,meu:null,aberta:false,fecha:null,pode:false,motivo:m,vencedores:[],registrado:null,exemplo:false});
export function votos(id){const N=S.N;if(N?.votos)try{return N.votos(id)}catch(er){return{...nada(er?.message||'Votação indisponível.'),erro:true}}
  const r=S.D.R.find(q=>q.id===id),ult=S.D.R[S.D.R.length-1];if(!r||!S.ex)return nada('A votação está encerrada.');
  const aberta=r.date===ult.date,ap=C.votosExemplo(S.D,r,S.eu),meu=local[id]||null;if(meu){const x=ap.find(a=>a.nome===meu);x?x.n++:ap.push({nome:meu,n:1});ap.sort((a,b)=>b.n-a.n)}
  return{apuracao:ap,total:ap.reduce((a,x)=>a+x.n,0),meu,aberta,fecha:aberta?(local.t0??=Date.now())+31*36e5:null,pode:aberta&&!!S.eu,motivo:aberta?(S.eu?'':'Escolha primeiro quem você é.'):'A votação está encerrada.',vencedores:aberta||!ap.length?[]:ap.filter(a=>a.n===ap[0].n).map(a=>a.nome),registrado:null,exemplo:true}}
export async function votar(id,nome){const N=S.N;if(N?.votar)return N.votar(id,nome);local[id]=nome;return votos(id)}
export const historico=()=>{const N=S.N;if(N?.historicoVotos)try{return N.historicoVotos(S.temp)}catch(_){}
  const g={},eleitos=[];[...S.D.R].reverse().forEach(r=>{const v=votos(r.id);if(!v.vencedores.length)return;v.vencedores.forEach(n=>g[n]=(g[n]||0)+1);eleitos.push({corrida:r.id,titulo:r.title,data:r.date,vencedores:v.vencedores,n:v.apuracao[0].n,total:v.total})});
  return{eleitos,ranking:Object.entries(g).map(([nome,n])=>({nome,n})).sort((a,b)=>b.n-a.n||a.nome.localeCompare(b.nome))}};

// ───── anúncios, cotas e contagem (tudo tolera o núcleo sem a função: lista vazia, cota prata, contagem muda)
export const anuncios=()=>{try{return(S.N?.anuncios?.()||[]).filter(a=>a&&a.texto)}catch(_){return[]}};
// o que se mostra: os de verdade; sem nenhum e com o exemplo na tela, os simulados do núcleo (vêm com exemplo:true, a tela leva o selo e nada é contado)
export const vitrine=()=>{const L=anuncios();if(L.length||!S.ex)return L;try{return(S.N?.anunciosExemplo?.()||[]).filter(a=>a&&a.texto)}catch(_){return[]}};
export const anuncio=id=>vitrine().find(a=>a.id&&a.id===id)||null;
const COTAS0=[{id:'ouro',nome:'Ouro',peso:3,onde:[]},{id:'prata',nome:'Prata',peso:2,onde:[]},{id:'bronze',nome:'Bronze',peso:1,onde:[]}];
export const cotas=()=>{const c=S.N?.COTAS;return Array.isArray(c)&&c.length?c:COTAS0};
export const cotaDe=a=>{const c=cotas();return c.find(q=>q.id===(a?.cota||'prata'))||c.find(q=>q.id==='prata')||c[0]};
// da cota mais alta para a mais baixa, sem mexer na ordem que o organizador deu dentro de cada uma
export const porPeso=L=>L.map((a,i)=>[a,i]).sort((x,y)=>(cotaDe(y[0]).peso||0)-(cotaDe(x[0]).peso||0)||x[1]-y[1]).map(x=>x[0]);
export const visto=(id,onde='app')=>{try{if(id)S.N?.anuncioVisto?.(id,onde)}catch(_){}};
export const tocado=(id,onde='app')=>{try{if(id)S.N?.anuncioToque?.(id,onde)}catch(_){}};
export const metricas=()=>{try{return S.N?.metricas?.()||null}catch(er){console.warn('[novas] contagem dos anúncios indisponível:',er?.message||er);return null}};

// ───── copas paralelas e prêmios com patrocinador
export const copas=()=>guarda('copas',()=>{try{return S.N?.analises?.copas?.(S.temp)||[]}catch(er){console.warn('[novas] copas indisponíveis:',er?.message||er);return[]}});
// patrocinador simulado só vale com a temporada de exemplo na tela (no teste e nos anos reais o prêmio fica com o nome de sempre)
export const premios=()=>{try{return(S.N?.premios?.()||[]).map(p=>p.exemplo&&!S.ex?{...p,patro:null,titulo:p.nome,exemplo:false}:p)}catch(_){return[]}};
export const patroDe=id=>{try{return S.N?.patroDe?.(id,S.temp)||null}catch(_){return null}};
// nome do prêmio como aparece para todos: "Melhor volta Oficina do Zé" (sem patrocinador, o nome de sempre)
export const tituloPremio=(id,padrao='')=>{try{return S.N?.tituloPremio?.(id,padrao,S.temp)||padrao}catch(_){return padrao}};

// ───── filme do campeonato: a classificação oficial depois de cada bateria (NUCLEO.analises.filme; sem ela, a mesma conta feita aqui, no mesmo formato)
function filmeLocal(){const D=S.D,R=regras(),dias=[],quadros=[],viradas=[],H={},W={},pos={},ja=new Set();let ant=null;
  const etapas=D.R.map(r=>{if(!dias.includes(r.date))dias.push(r.date);return{corrida:r.id,titulo:r.title,curto:`E${dias.length} B${D.R.filter(q=>q.date===r.date).indexOf(r)+1}`,data:r.date}});
  D.R.forEach((r,k)=>{const s=S.K.half(r.date);r.xs.forEach(x=>{if(H[x.who])return;H[x.who]={};W[x.who]=[];D.R.slice(0,k).forEach(q=>(H[x.who][S.K.half(q.date)]??=[]).push(0))});
    for(const n in H){const x=r.xs.find(q=>q.who===n);(H[n][s]??=[]).push(x?.p||0);if(x?.pos)W[n][x.pos]=(W[n][x.pos]||0)+1}
    const q=Object.keys(H).map(n=>({nome:n,pts:C.total(H[n],R),w:W[n]})).sort((a,b)=>{let d=b.pts-a.pts;for(let i=1;!d&&i<21;i++)d=(b.w[i]||0)-(a.w[i]||0);return d||a.nome.localeCompare(b.nome)}).map((x,i)=>({nome:x.nome,pos:i+1,pts:x.pts,antes:pos[x.nome]??null}));
    quadros.push(q);const l=q[0]?.nome;if(l&&l!==ant)viradas.push({corrida:r.id,texto:k?`${l} ${ja.has(l)?'retoma':'toma'} a ponta${ant?' de '+ant:''}`:`${l} abre na ponta`});if(l){ja.add(l);ant=l}q.forEach(x=>pos[x.nome]=x.pos)});
  return{exemplo:!!S.ex,etapas,pilotos:D.L.map(p=>({nome:p.name,cor:cor(p.name).slice(0,2)})),quadros,viradas,local:true}}
export const filme=()=>guarda('filme',()=>{let f=null;try{f=S.N?.analises?.filme?.(S.temp)}catch(er){console.warn('[novas] filme indisponível no núcleo, uso a conta local:',er?.message||er)}
  return f&&Array.isArray(f.quadros)&&Array.isArray(f.etapas)&&Array.isArray(f.viradas)?f:filmeLocal()});

// ───── kit do anunciante e cartaz da etapa (NUCLEO.kit / salvarKit / cartaz; sem o núcleo, o que dá para saber daqui: sem preço, vaga nem contato)
// grupo do kit: o que já foi corrido (fato) separado do plano do ano. Campos da revisão 6: bateriasCorridas, etapasCorridas, bateriasPrevistas, etapasNoAno;
// de um núcleo mais antigo vêm só baterias / bateriasNoAno, que valem como corridas / previstas (etapas corridas ficam sem número)
const num0=v=>Number.isFinite(+v)&&+v>0?Math.round(+v):0;
const grupoKit=g=>({pilotos:num0(g.pilotos),bateriasCorridas:num0(g.bateriasCorridas??g.baterias),etapasCorridas:num0(g.etapasCorridas),bateriasPrevistas:num0(g.bateriasPrevistas??g.bateriasNoAno),etapasNoAno:num0(g.etapasNoAno)});
export const kit=()=>{try{const q=S.N?.kit?.();if(q&&Array.isArray(q.cotas)&&q.grupo)return{...q,grupo:grupoKit(q.grupo)}}catch(er){console.warn('[novas] kit indisponível no núcleo:',er?.message||er)}
  // conta de reserva, igual à do núcleo: o ano é regra (12 etapas, uma por mês), não projeção do que já foi corrido
  const m=metricas(),A=vitrine(),n=S.D.R.length,dias=new Set(S.D.R.map(r=>r.date)).size,E=regras().etapas||0;
  return{exemplo:!!S.ex,local:true,grupo:grupoKit({pilotos:S.D.L.length,bateriasCorridas:n,etapasCorridas:dias,bateriasPrevistas:Math.max(n,E),etapasNoAno:Math.max(dias,12)}),etapas:null,
    alcance:m?{pessoas:m.pessoas,visoes:m.total?.v||0,toques:m.total?.t||0,dias:30,exemplo:!!m.exemplo,motivo:m.cobertura?.motivo||''}:{pessoas:0,visoes:0,toques:0,dias:30,exemplo:false,motivo:''},
    cotas:cotas().map(c=>({id:c.id,nome:c.nome,onde:[...(c.onde||[])],preco:null,vagas:null,ocupadas:A.filter(a=>cotaDe(a).id===c.id)})),contato:''}};
export const podeSalvarKit=()=>typeof S.N?.salvarKit==='function';
export const salvarKit=async k=>{if(!podeSalvarKit())throw new Error('Ainda não dá para salvar o kit. Tente de novo em instantes.');return S.N.salvarKit(k)};
export const cartaz=()=>{try{const c=S.N?.cartaz?.();if(c&&typeof c==='object'&&'proxima'in c)return{...c,lideres:c.lideres||[],patros:c.patros||{}}}catch(er){console.warn('[novas] cartaz indisponível no núcleo:',er?.message||er)}
  let p=null;try{p=S.N?S.N.proxima():S.KIT.proxima}catch(_){}const A=vitrine(),ex=p?!!p.exemplo:!!S.ex;
  return{exemplo:ex,local:true,proxima:p?{etapa:p.etapa,data:p.date,hora:p.time,local:p.place,preco:p.price}:null,
    lideres:ex===!!S.ex&&valeTitulo()?S.D.L.filter(x=>x.tot>0).slice(0,5).map(x=>({pos:x.rank,nome:x.name,pts:x.tot})):[],patros:Object.fromEntries(cotas().map(c=>[c.id,A.filter(a=>cotaDe(a).id===c.id)]))}};
