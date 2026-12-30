// Dados fixos do app: os 8 pilotos do grupo (GRUPO) e as fotos deles. Nenhuma corrida: a temporada de 2027 começa do zero.
// Nada daqui vai para o banco. As regras e as temporadas reais ficam em nucleo.js.
(()=>{const ms=s=>{s=String(s??'').trim().replace(',','.');if(!s)return null;const v=s.split(':').reduce((a,x)=>a*60+Number(x),0);return isFinite(v)?Math.round(v*1000):null};
const TEST=window.KART_TEST||[]; // folhas de 2026: o dono mandou esquecer (30/12/2026); só existem nos testes
const EX=window.KART_EX||[]; // temporada simulada: só existe nos testes (testes/exemplo.js)
const HOJE='2027-08-20';   // "hoje" do protótipo: meio da temporada de exemplo (8 etapas corridas, 4 por vir)
// nomes que podem vir na folha → nome no app. "MAURO" sozinho fica de fora: são dois, quem lança escolhe
const ALIAS=window.KART_ALIAS||{'JUCA TURBO':'Juca','JUCA':'Juca','GLEIDISON':'Juca','GLEIDISON JR':'Juca','MAURO FERNANDES':'Mauro F.','MAURO SIQUEIRA':'Mauro S.','RODRIGO SILVA':'Rodrigo','ADILSON RONALDO':'Adilson','INACIO':'Inácio','INACIO MARTINS':'Inácio','INÁCIO MARTINS':'Inácio','JONAS':'Jonas','JONAS FURLANETO':'Jonas'};
const GRUPO=window.KART_GRUPO||['Juca','Mauro F.','Mauro S.','Rodrigo','Adilson','Hugo','Inácio','Jonas'];
const FOTOS={};
const rules={points:[25,18,15,12,10,8,6,4,2,1],best:1,nc:0,discard:1,min:4,etapas:24};
const key=n=>String(n||'').trim().toUpperCase().replace(/\s+/g,' '),title=k=>k.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()),who=n=>{const k=key(n);return ALIAS[k]||title(k)};
const all=()=>[...TEST,...EX.filter(r=>r.date<=HOJE)].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
const closed=s=>K.half(HOJE)>s;
const pts=(r,x,f)=>x.pos?(rules.points[x.pos-1]||0)+(f?rules.best:0):rules.nc;
const mk=f=>K.build(all().filter(f),who,pts,{discard:rules.discard,min:rules.min,closed});
const cache={};
const data=(s='2027')=>cache[s]||(cache[s]=K.career(mk(r=>r.season===s),mk(r=>s==='teste'?r.season==='teste':r.season!=='teste')));
const dt=d=>d?d.split('-').reverse().join('/'):'';
const futuras=EX.filter(r=>r.date>HOJE).filter((r,i,a)=>a.findIndex(q=>q.date===r.date)===i).map((r,i)=>({etapa:9+i,date:r.date,time:'09:30',place:'Kartódromo de Várzea Grande'}));
const proxima={...futuras[0],price:'120',conf:['Mauro','Juca','Ramon','Jonas','Rodrigo','Hugo','Valter']};
// Matéria-prima do núcleo (nucleo.js troca window.KIT pela versão viva). FOTOS: nome do piloto → arquivo local (o dono ainda vai mandar).
// Só do exemplo: número de cada um e quem faz papel de estreante (na vida real, estreante é quem nunca correu com o grupo).
const ESTREIAM=['Hugo','Luan','Vagner'];
const DONO='Juca'; // o dono do app: único com a skin exclusiva
window.KART_DADOS={DONO,ESTREIAM,TEST,EX,HOJE,ALIAS,DEF:rules,FOTOS,GRUPO,VALOR:proxima.price,CONF:proxima.conf};
window.KIT={K,TEST,HOJE,rules,who,all,data,dt,pts,proxima,futuras,temporadas:['2027','teste'],
  img:{carro:i=>'img/c'+i+'.jpg',carroMini:i=>'img/t'+i+'.jpg',moldura:i=>'img/f'+i+'.webp',emblema:i=>'img/h'+i+'.webp'},
  pista3d:'https://claude.ai/artifact/3PQAi6AYcpD2PGaYfYK5hv'};})();
