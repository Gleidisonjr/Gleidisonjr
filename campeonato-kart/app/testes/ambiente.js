// Monta o app sem navegador: lib.js + dados.js + nucleo.js num contexto isolado, com relógio, armazenamento e claude.ai falsos.
const vm=require('vm'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const ler=f=>fs.readFileSync(path.join(R,f),'utf8');
class Banco{ // imita a capacidade db: snapshots congelados, regras por caminho, update exige documento
  constructor(d={}){this.d=structuredClone(d);this.ou=[];this.escritas=[];this.falha=null}
  visao(quem){const B=this,pode=p=>{const[c,i]=p.split('/');return c==='pessoas'?quem.nivel==='admin'||(quem.nivel!=='view'&&i===quem.uid):quem.nivel==='admin'};
    const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v&&Object.freeze(structuredClone(v)),metadata:{fromCache:false}});
    const col=c=>({docs:Object.entries(B.d[c]||{}).map(([i,v])=>snap(i,v)),metadata:{fromCache:false,hasPendingWrites:false}});
    const esc=async(p,f)=>{if(B.falha){const e=B.falha;B.falha=null;throw e}if(!pode(p))throw{code:'invalid_argument'};const[c,i]=p.split('/');f(B.d[c]??={},i);B.escritas.push(p);B.ou.filter(o=>o.c===c).forEach(o=>o.f(col(c)))};
    const junta=(a,b)=>{for(const k in b)a[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])?junta({...(a[k]||{})},b[k]):b[k];return a};
    return{collection:c=>({onSnapshot(f){const o={c,f};B.ou.push(o);setTimeout(()=>f(col(c)),1);return()=>B.ou.splice(B.ou.indexOf(o),1)}}),
      doc:p=>({get:async()=>snap(p.split('/')[1],B.d[p.split('/')[0]]?.[p.split('/')[1]]),set:v=>esc(p,(o,i)=>o[i]=structuredClone(v)),update:v=>esc(p,(o,i)=>{if(!o[i])throw{code:'invalid_argument'};o[i]=junta({...o[i]},structuredClone(v))})})}}
}
async function abre({agora='2026-12-25T15:00:00Z',banco,uid='u1',nivel='admin',sample=null,semBanco=false,local=false,guardado={},exemplo=true,publicado=null}={}){
  let t=Date.parse(agora);const mem={...guardado},erros=[];
  const w={console:{...console,error:(...a)=>erros.push(a)},setTimeout:(f,n,...a)=>{const h=setTimeout(f,n,...a);if(n>3000)h.unref();return h},clearTimeout,matchMedia:()=>({matches:false}),structuredClone,
    localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=String(v),removeItem:k=>delete mem[k]},createImageBitmap:async()=>({width:4000,height:3000,close(){}}),btoa,
    document:{head:{insertAdjacentHTML(){}},body:{insertAdjacentHTML(){}},createElement:()=>({getContext:()=>({drawImage(){}}),toBlob(f,tipo){f(new Blob(['x'.repeat(500)],{type:tipo}))}})}};
  w.window=w;
  if(!local){const cap={user:{canEdit:async()=>nivel==='admin',id:async()=>uid,can:async()=>nivel==='view'?false:true},db:semBanco?null:(banco??=new Banco()).visao({uid,nivel}),sample,downloads:{save:async()=>{}}};w.claude={use:async n=>cap[n]??null}}
  const c=vm.createContext(w);vm.runInContext('globalThis.__r={t:0};Date.now=()=>__r.t',c);w.__r.t=t;
  if(exemplo)w.KART_ELO_ANTIGO=true;
  vm.runInContext(ler('lib.js')+';window.K=K',c);if(exemplo)vm.runInContext(ler('testes/exemplo.js'),c);if(publicado)w.KART_PUBLICADO=publicado;vm.runInContext(ler('dados.js'),c);vm.runInContext(ler('nucleo.js'),c);
  await w.NUCLEO.pronto;await new Promise(r=>setTimeout(r,5));
  return{N:w.NUCLEO,KIT:w.KIT,K:w.K,B:w.KART_DADOS,w,banco,mem,erros,relogio:s=>w.__r.t=Date.parse(s)}}
module.exports={abre,Banco};
