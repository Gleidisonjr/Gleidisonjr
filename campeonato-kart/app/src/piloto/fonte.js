// De onde vêm os números das telas do piloto: sempre do núcleo (window.NUCLEO). Função ausente ou com erro vira "não tem", nunca quebra a tela.
import{S,cor,foto}from'../base.js';
import{skinDe}from'./dono.js';
const A=()=>S.N?.analises;
const tenta=(f,alt)=>{try{const v=f();return v==null?alt:v}catch(er){console.error(er);return alt}};
export const carta=n=>tenta(()=>A()?.carta?.(n,S.temp),null);
export const cartas=()=>(tenta(()=>A()?.cartas?.(S.temp),[])||[]).filter(c=>c&&c.notas?.length);
export const carteira=n=>tenta(()=>S.N?.carteira?.(n,S.temp),null);
// kart mais usado na temporada: {kart, modelo, vezes} ou null
export const kartDe=n=>tenta(()=>S.N?.garagem?.(n,S.temp)?.kartMaisUsado,null);

// versões para o dono escolher: usa opcao/setOpcao da casca quando existirem; senão, guarda aqui e no aparelho
const UI=()=>window.__UI?.base||{},mem={};
export const opcao=(k,p)=>{const f=UI().opcao;if(f)return tenta(()=>f(k,p),p);if(mem[k])return mem[k];try{return localStorage.getItem('kart:op:'+k)||p}catch(_){return p}};
export const setOpcao=(k,v)=>{const f=UI().setOpcao;if(f)return void tenta(()=>f(k,v));mem[k]=v;try{localStorage.setItem('kart:op:'+k,v)}catch(_){}};

// ícone novo da casca, com reserva enquanto ele não existir
export const icone=(n,alt)=>{const f=UI().temIc;return f&&tenta(()=>f(n),false)?n:alt};
// temporada escrita para a carta e a carteirinha
export const tempo=()=>S.temp==='teste'?'Pré-temporada 2026':'Temporada '+(S.ex?'2027':String(S.temp||''));
export const eloDe=n=>{const p=S.D.P[n],el=S.K.elo(p?p.elo:1000);return{i:el.i,nome:el.name}};
// tudo o que o desenho da carta precisa, a partir da carta do núcleo
export const ESTILOS=[['tv','Transmissão'],['metal','Metal'],['cromo','Cromo']];
export const estilo=()=>{const v=opcao('carta','tv');return ESTILOS.some(q=>q[0]===v)?v:'tv'};
// `lista` = cartas() já ordenadas: a posição no álbum é a ordem da geral (o `pos` do núcleo é a do campeonato)
export function modelo(c,lista=cartas()){const i=lista.findIndex(q=>q.nome===c.nome);return{nome:c.nome,geral:c.geral,notas:(c.notas||[]).slice(0,6),elo:eloDe(c.nome),temp:tempo(),pos:i<0?null:i+1,total:lista.length,n:c.n,amostra:c.amostra,ex:!!S.ex,cor:cor(c.nome),foto:foto(c.nome),dono:skinDe(c.nome)}}
// muda quando qualquer coisa desenhada muda: vai no HTML para a casca saber que precisa remontar
export const chave=m=>[m.nome,m.geral,m.notas.map(q=>q.v).join('.'),m.elo.i,m.temp,m.pos,m.total,m.cor.join(''),m.foto?m.foto.length+m.foto.slice(-12):'',m.ex?1:0,m.dono||''].join('|');

// ───── cartas especiais (rodada 6): vitória, piloto do dia e recorde da pista. O núcleo entrega da mais nova para a mais antiga.
import{corrida}from'../base.js';
import{dataBr}from'./desenho.js';
let mE=null; // a lista vale para uma montagem de tela inteira; no próximo quadro pergunta de novo ao núcleo
const todasE=()=>{if(!mE){mE=(tenta(()=>A()?.especiais?.(undefined,S.temp),[])||[]).filter(x=>x&&x.id!=null&&x.nome);const z=()=>{mE=null};typeof queueMicrotask==='function'?queueMicrotask(z):setTimeout(z)}return mE};
export const especiais=n=>n?todasE().filter(x=>x.nome===n):todasE();
export const especial=id=>todasE().find(x=>String(x.id)===String(id))||null;
// selo "nova": só as do dia de corrida mais recente que a pessoa ainda não abriu (senão, na primeira vez, o álbum inteiro seria "novo")
const visto=id=>tenta(()=>typeof S.N?.visto==='function'?!!S.N.visto('esp:'+id):true,true);
export const maisNovo=()=>todasE().reduce((m,x)=>String(x.data||'')>m?String(x.data):m,'');
export const ehNova=(x,dia=maisNovo())=>!!x&&!!dia&&x.data===dia&&!visto(x.id);
export const novas=()=>{const d=maisNovo();return todasE().filter(x=>ehNova(x,d))};
export const marcaVista=id=>{if(visto(id))return false;tenta(()=>S.N.marcarVisto('esp:'+id));return true};
// "Etapa 8, bateria 2": o título da bateria quando ela está na temporada em tela; senão, o que vem depois de "na" no título do feito
export const ondeE=x=>{const r=tenta(()=>corrida(x.corrida),null);return String(r?.title||String(x.titulo||'').replace(/^.*?\s(?:na|no)\s+/,'')||'')};
// a quantas anda: "9ª vitória de Juca" (conta as do mesmo tipo, da mais antiga para esta)
export const ordemE=x=>{const L=especiais(x.nome).filter(q=>q.tipo===x.tipo),i=L.findIndex(q=>q.id===x.id);return i<0?null:L.length-i};
export function modeloE(x){return{esp:String(x.id),tipo:x.tipo,rar:x.raridade,nome:x.nome,elo:eloDe(x.nome),cor:cor(x.nome),foto:foto(x.nome),valor:String(x.valor??''),sub:String(x.sub??''),titulo:String(x.titulo??''),geral:x.geral??null,onde:ondeE(x),dia:dataBr(x.data),ex:!!x.exemplo}}
export const chaveE=m=>[m.esp,m.tipo,m.rar,m.nome,m.valor,m.sub,m.geral,m.onde,m.dia,m.elo.i,m.cor.join(''),m.foto?m.foto.length+m.foto.slice(-12):'',m.ex?1:0].join('|');
