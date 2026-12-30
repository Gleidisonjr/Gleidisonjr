// Empacota a interface em dois arquivos:
//   app.js   = casca, telas base, organizador, pista (dono: ui)
//   novas.js = telas novas de src/novas (dono: novas); a casca carrega depois de abrir. Se este quebrar, o app abre sem as telas novas.
// As telas novas importam ../base.js, ../graf.js e ../resumo.js: aqui esses três viram ponte para os módulos já carregados (window.__UI), sem cópia.
import{createRequire}from'node:module';import{statSync}from'node:fs';
const esbuild=createRequire(import.meta.url)('esbuild'),R=new URL('../',import.meta.url).pathname;
const comum={bundle:true,format:'iife',minify:true,charset:'utf8',target:'es2021',logLevel:'warning'};
const ponte={name:'ponte',setup(b){
  b.onResolve({filter:/^\.\.\//},a=>{const m=/^\.\.\/(base|graf|resumo)\.js$/.exec(a.path);return m?{path:m[1],namespace:'ui'}:{errors:[{text:`As telas novas só importam ../base.js, ../graf.js e ../resumo.js (veio ${a.path})`}]}});
  b.onLoad({filter:/.*/,namespace:'ui'},a=>({contents:`module.exports=window.__UI.${a.path}`,loader:'js'}))}};
let ruim=0;const kb=f=>{try{return(statSync(R+f).size/1000).toFixed(1)+' kB'}catch(_){return'não existe'}};
// Pacotes (rodada 5): cada dono empacota só o seu com `sh src/monta.sh <alvo>`; sem alvo, empacota todos.
//   app (dono: casca) · novas (dono: camp) · piloto (dono: piloto) · cena (dono: cena)
const alvo=process.argv[2]||'tudo',PACOTES=[['app','src/app.js','app.js',[]],['novas','src/novas/index.js','novas.js',[ponte]],['piloto','src/piloto/index.js','nv_piloto.js',[ponte]],['cena','src/cena/index.js','nv_cena.js',[ponte]],['guia','src/guia/index.js','nv_guia.js',[ponte]]];
if(alvo!=='tudo'&&!PACOTES.some(q=>q[0]===alvo)){console.error('Alvo desconhecido: '+alvo+' (use app, novas, piloto, cena ou guia)');process.exit(2)}
for(const[n,ent,sai,pl]of PACOTES){if(alvo!=='tudo'&&alvo!==n)continue;try{await esbuild.build({...comum,entryPoints:[R+ent],outfile:R+sai,plugins:pl})}catch(e){ruim=1;console.error(`ERRO: ${sai} não foi empacotado (o arquivo antigo continua no lugar; o app abre mesmo assim).`)}}
console.log(['app.js','novas.js','nv_piloto.js','nv_cena.js','estilo.css','novas.css','nv_piloto.css','nv_cena.css'].map(f=>f+' '+kb(f)).join(' · '));
process.exit(ruim?1:0);
