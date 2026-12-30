// Utilidades, estado, registro de telas e identidade dos pilotos. As telas novas (src/novas) importam só daqui.
export const S={raiz:null,D:null,temp:'',eu:'',KIT:null,K:null,N:null,org:false,ex:false,vivo:false};
export const SOLTA='cubic-bezier(.2,.78,.2,1)';
export const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const P={
casa:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
lista:'<path d="M11 5h10"/><path d="M11 12h10"/><path d="M11 19h10"/><path d="M4 4h1v5"/><path d="M4 9h2"/><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"/>',
band:'<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
grade:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
volta:'<path d="m15 18-6-6 6-6"/>',vai:'<path d="m9 18 6-6-6-6"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',baixo:'<path d="m6 9 6 6 6-6"/>',
play:'<path fill="currentColor" d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
manda:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
d3:'<path d="m15.194 13.707 3.814 1.86-1.86 3.814"/><path d="M16.472 7.528A5 10 0 1 0 13 21.798"/><path d="M21.798 11A10 5 0 1 0 19 15.57"/>',
eu:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
mais:'<path d="M5 12h14"/><path d="M12 5v14"/>',ok:'<path d="M20 6 9 17l-5-5"/>',troca:'<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
crono:'<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
fora:'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
cal:'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
lapis:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
lixo:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
foto:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
trofeu:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
raio:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
megafone:'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
voto:'<path d="m9 12 2 2 4-4"/><path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z"/><path d="M22 19H2"/>',
cadeado:'<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
sino:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
olho:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
baixa:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
desfaz:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
alerta:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
sobe:'<path d="m18 15-6-6-6 6"/>',
// ───── ícones da rodada 5 (menus e funções novas)
escudo:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
medalha:'<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
barras:'<path d="M3 3v18h18"/><path d="M8 17v-5"/><path d="M13 17V7"/><path d="M18 17v-8"/>',
grafico:'<path d="M3 3v18h18"/><path d="m7 15 4-5 4 3 5-7"/>',
coroa:'<path d="M4 18h16"/><path d="m4 15-1.5-9 5.5 4 4-6 4 6 5.5-4L20 15z"/>',
espadas:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="m5 14 4 4"/><path d="m7 17-3 3"/><path d="m3 19 2 2"/>',
volante:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 14.2V21"/><path d="M3.4 9.6 9.9 11.4"/><path d="m20.6 9.6-6.5 1.8"/>',
carro:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
livro:'<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8.5 7h7"/>',
filme:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M17 3v18"/><path d="M3 12h18"/><path d="M3 7.5h4"/><path d="M3 16.5h4"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>',
carta:'<rect x="4" y="5.5" width="11" height="15.5" rx="1.6" transform="rotate(-8 9.5 13.2)"/><path d="m12.9 3.3 6.4 1.2a1.6 1.6 0 0 1 1.3 1.9l-2.3 12.2a1.6 1.6 0 0 1-1.2 1.3"/><path d="m9.4 10.3 1.9 2.7-1.9 2.7-1.9-2.7z"/>',
hash:'<path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3 8 21"/><path d="m16 3-2 18"/>',jogo:'<path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3 8 21"/><path d="m16 3-2 18"/>',
cracha:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.5-1.4 1.6-2 3-2s2.5.6 3 2"/><path d="M14.5 10h4.5"/><path d="M14.5 14h3"/>',
estante:'<path d="M3 3v18"/><path d="M21 3v18"/><path d="M3 11h18"/><path d="M3 20h18"/><path d="M7 8V5.5h4V8a2 2 0 0 1-4 0z"/><path d="M9 10v1"/><path d="M14 17v-2.5h4V17a2 2 0 0 1-4 0z"/><path d="M16 19v1"/>',
taca:'<path d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10"/><path d="M17 5h3v1.5a3.5 3.5 0 0 1-3.5 3.5"/><path d="M12 14v4"/><path d="M8 21h8"/><path d="M9.5 18h5"/>',
podio:'<path d="M9 21V8h6v13"/><path d="M9 13H3v8"/><path d="M15 16h6v5"/><path d="M2 21h20"/><path d="M12 3v2"/>',
presente:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
alvo:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/>',
estrela:'<path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/>',
busca:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
menu:'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
pessoas:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
capacete:'<path d="M3 14a9 9 0 0 1 18 0v2a2 2 0 0 1-2 2h-5.5L11 14z"/><path d="M11 14h10"/><path d="M3 14v1a3 3 0 0 0 3 3h2"/>',
chave:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
painel:'<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
fita:'<path d="M6 3h12l-2.5 6.5a4 4 0 0 1-7 0z"/><circle cx="12" cy="15" r="5"/><path d="M12 13v4"/>',
moeda:'<circle cx="12" cy="12" r="9.5"/><path d="M15 9.2c-.5-1-1.6-1.7-3-1.7-1.8 0-3 1-3 2.3 0 3 6 1.4 6 4.4 0 1.3-1.2 2.3-3 2.3-1.5 0-2.7-.7-3.2-1.8"/><path d="M12 5.5v2"/><path d="M12 16.5v2"/>',
placa:'<rect x="2" y="5" width="20" height="10" rx="1"/><path d="M7 15v5"/><path d="M17 15v5"/><path d="M7 10h10"/>',
cubo:'<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
gira:'<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-4.5"/><path d="M12 8h.01"/>',
sai:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
// ───── ícones da rodada 6 (garagem, subida de elo, cartas especiais, filme do campeonato, kit e cartaz)
garagem:'<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><path d="M6 22V10h12v12"/>',
sobedesce:'<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
brilho:'<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
cartaestrela:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="m12 7.2 1.35 2.75 3.05.45-2.2 2.15.5 3.05L12 14.15 9.3 15.6l.5-3.05-2.2-2.15 3.05-.45z"/><path d="M9.5 18.6h5"/>',
claquete:'<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
maleta:'<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
cartaz:'<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M8.5 7h7"/><path d="M8.5 10.5h7"/><path d="M8.5 17.5h2.5"/><path d="M13 17.5h2.5"/><path d="M8.5 14h7"/>',
riso:'<circle cx="12" cy="12" r="9.5"/><path d="m7.5 10 1.7-1.5L10.9 10"/><path d="m13.1 10 1.7-1.5L16.5 10"/><path d="M7.5 13.5h9a4.5 4.5 0 0 1-9 0z"/>',
historia:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
interroga:'<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9a3 3 0 0 1 5.830 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'};
export const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
export const temIc=n=>!!P[n];
export const e=v=>S.K.esc(v);
export const pl=(n,a,b)=>n+' '+(n===1?a:b);
export const mil=v=>Math.round(v).toLocaleString('pt-BR');
export const carro=i=>`car/${i}.webp`;
const CH=[299,255,254,249,189,186,203,183];
export const cimg=(i,x='')=>`<img src="car/${i}.webp" width="820" height="${CH[i]||250}" alt="" ${x}>`;
export const piloto=n=>S.D.P[n];
export const euP=()=>S.D.P[S.eu]||null;
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],SEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
export const data=d=>{const[y,m,k]=String(d).split('-').map(Number),o=new Date(y,m-1,k);return{y,m,d:k,mes:MES[m-1]||'',sem:SEM[o.getDay()]||'',t:o.getTime()}};
export const curta=d=>e(String(d).slice(8,10)+'/'+String(d).slice(5,7));
export const longa=d=>{const o=data(d);return o.d+' de '+o.mes};
export const hora=t=>e(String(t||'').replace(':','h'));
export const etapaDe=r=>{const m=/Etapa (\d+)/i.exec(r.title||'');return m?+m[1]:null};
export const batDe=r=>{const m=/[Bb]ateria (\d+)/.exec(r.title||'');return m?+m[1]:S.D.R.filter(q=>q.date===r.date).indexOf(r)+1||1};
// nome do dia de corrida: "Etapa 3", ou o nome livre que o organizador deu ("GP de Verão")
export const nomeEt=r=>{const n=etapaDe(r);return n?'Etapa '+n:S.temp==='teste'?'Pré-temporada':e(String(r.title||'Corrida').replace(/,?\s*bateria\s*\d+/i,'').trim()||'Corrida')};
export const tmo=v=>v?tm(v):'–';
// letra que encolhe para o nome caber: n letras numa largura (expressão CSS), entre mín e máx px
export const cabe=(nome,larg,max,min=16,em=.47)=>`font-size:clamp(${min}px,calc(${larg} / ${(Math.max(3,String(nome).length)*em).toFixed(2)}),${typeof max==='number'?max+'px':max})`;
// nome comprido em duas linhas, cortado no espaço mais perto do meio; a letra se ajusta à linha maior
export const duas=(nome,larg,max,min=20)=>{const n=String(nome),m=n.length/2;let b=-1;if(n.length>12)[...n].forEach((c,i)=>{if(c===' '&&(b<0||Math.abs(i-m)<Math.abs(b-m)))b=i});const p=b<0?[n]:[n.slice(0,b),n.slice(b+1)];return{c:b<0?'':' g2',s:cabe(p.reduce((x,y)=>x.length>y.length?x:y),larg,max,min),h:p.map(e).join('<br>')}};
// nunca deixa um pedaço com dado torto derrubar a tela inteira
export const seguro=(f,alt='')=>{try{return f()}catch(er){console.error(er);return typeof alt==='function'?alt(er):alt}};
// rola só o rolador da tela (scrollIntoView empurrava a caixa inteira do app)
export const rolaPara=el=>{const r=el?.closest('.rol,.co');if(!r)return;const a=el.getBoundingClientRect(),b=r.getBoundingClientRect();r.scrollTo({top:Math.max(0,r.scrollTop+a.top-b.top-(r.clientHeight-a.height)/2),behavior:calmo()?'auto':'smooth'})};
// dias de corrida, do mais novo para o mais antigo
export const dias=()=>{const o=[];S.D.R.forEach(r=>{let d=o.find(q=>q.date===r.date);if(!d)o.push(d={date:r.date,rs:[],n:etapaDe(r)});d.rs.push(r)});return o.reverse()};
export const corrida=id=>S.D.R.find(r=>r.id===id);
export const pts=v=>pl(v,'ponto','pontos');
export const tm=v=>S.K.tm(v).replace('.',',');
export const mede=()=>S.raiz.clientWidth;

// ───── identidade do piloto: cor própria e estável (ninguém repete), foto quando houver
const PAL=[['#e10600','#ffffff'],['#0a5cff','#ffd500'],['#00a651','#ffffff'],['#ff6a00','#14171c'],['#7a2bd6','#7ef0c5'],['#00b8d9','#0a2540'],['#e6007e','#ffffff'],['#1f2a44','#ff6a00'],['#8a5a2b','#ffe2a8'],['#6b7785','#e10600'],['#a6c800','#14171c'],['#ff8fa3','#7a0019'],['#0e7c7b','#ffd500'],['#9b1b30','#f3d9c4'],['#c8a2ff','#3a0ca3']];
export const PAL_=PAL;let PIN={},CAP={},pn=0;
const hsh=n=>{let h=5381;for(const c of n)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return(h^h>>>13)>>>0};
const HEX=/^#[0-9a-f]{6}$/i;
// recebe os nomes na ordem em que apareceram no campeonato: quem chegou antes nunca muda de cor. Capacete salvo pelo organizador manda.
export function pinta(nomes){const us=new Set(Object.values(PIN).map(c=>c[2]));nomes.forEach(n=>{if(PIN[n])return;let i=hsh(n)%PAL.length,k=0;while(us.has(i)&&k++<PAL.length)i=(i+1)%PAL.length;const v=pn++>=PAL.length;us.add(i);PIN[n]=[PAL[i][0],v?(PAL[i][1]==='#14171c'?'#ffffff':'#14171c'):PAL[i][1],i]});
  const l={};CAP={};for(const n in PIN){let c=null;try{c=S.N?.capacete?.(n)}catch(_){}if(c&&HEX.test(c.a||'')&&HEX.test(c.b||''))CAP[n]=[c.a,c.b];const q=CAP[n]||PIN[n];l[n]={a:q[0],b:q[1],n:c?.n||''}}S.K.look(l)} // o motor (capacete, moldura, card) usa as mesmas cores
export const cor=n=>{if(!PIN[n])pinta([n]);return CAP[n]||PIN[n]};
export const cores=n=>{const c=cor(n);return`--ca:${c[0]};--cb:${c[1]}`};
export const foto=n=>{try{return S.N?.foto?.(n)||null}catch(_){return null}};
export const capa=(n,w=48)=>{const f=foto(n);return f?`<svg class="rosto" viewBox="0 0 64 60" width="${w}" height="${Math.round(w*.94)}" role="img" aria-label="${e(n)}"><circle cx="32" cy="30" r="29" fill="${cor(n)[0]}"/><image href="${e(f)}" x="5.5" y="3.5" width="53" height="53" preserveAspectRatio="xMidYMid slice" clip-path="circle(50%)"/></svg>`:S.K.helm(n,w)};
export const av=p=>{const el=S.K.elo(p.elo),f=foto(p.name);return`<span class="av"><span class="in${f?' ft':''}"${f?` style="background-image:url('${e(f)}')"`:''}>${f?'':S.K.helm(p.name,64)}</span><img src="img/f${el.i}.webp" width="610" height="551" alt="" decoding="async"></span>`};

// ───── versões para o dono escolher (provisório): guarda no aparelho, com memória se o aparelho não deixar gravar
const OPC={};
export const opcao=(k,p=null)=>{if(!(k in OPC)){let v;try{const t=localStorage.getItem('kart.op.'+k);if(t!=null)v=JSON.parse(t)}catch(_){}OPC[k]=v}return OPC[k]===undefined?p:OPC[k]};
export const setOpcao=(k,v)=>{OPC[k]=v==null?undefined:v;try{v==null?localStorage.removeItem('kart.op.'+k):localStorage.setItem('kart.op.'+k,JSON.stringify(v))}catch(_){}return v};
// número fixo do piloto: saiu do app na rodada 7. Devolve sempre vazio até os outros pacotes tirarem as chamadas; depois some.
export const nro=()=>'';

// nome de um prêmio com o patrocinador, quando houver ('Melhor volta Oficina do Zé'); sem patrocinador devolve o padrão
export const premio=(id,pad)=>{try{return String(S.N?.tituloPremio?.(id,pad,S.temp||undefined)||pad)}catch(_){return pad}};
// ───── seletor de proposta (provisório), um só para o app inteiro: uma linha discreta ("Proposta: Torre, 1 de 2") que abre ao toque.
// proposta(chave, opcoes, o): opcoes = [['torre','Torre'],…] ou [{v,nome}]; guarda em opcao(chave). o = {nome:'Visual do filme', atual, padrao, acao}.
// Sem `acao`, escolher grava a opção e refaz a tela sozinho; com `acao:'nv-fver'`, o toque chama a ação do pacote (data-v = valor) e quem grava é ela.
const PAB={};
export const abreProposta=k=>PAB[k]=!PAB[k];
export const proposta=(k,ops,o={})=>{const L=ops.map(x=>Array.isArray(x)?{v:String(x[0]),nome:x[1]}:{...x,v:String(x.v)});if(L.length<2||!S.org)return'';const v=String(o.atual??opcao(k,o.padrao??L[0].v)),at=L.find(x=>x.v===v)||L[0],ab=!!PAB[k];
  return`<div class="prp${ab?' ab':''}" data-k="${e(k)}"><button class="prl" data-a="prp" data-v="${e(k)}" aria-expanded="${ab}"><span>${e(o.nome||'Proposta de visual')}: <b>${e(at.nome)}</b></span><small>${L.indexOf(at)+1} de ${L.length}</small>${ic('baixo')}</button><div class="prv"${ab?'':' hidden'}><p>Escolha provisória: qual fica melhor?</p><div class="seg" role="group" aria-label="Escolher a versão">${L.map(x=>`<button data-a="${o.acao?e(o.acao):'prpv'}" data-k="${e(k)}" data-v="${e(x.v)}" aria-pressed="${x===at}">${e(x.nome)}</button>`).join('')}</div></div></div>`};
// escolha recolhida (ordenar por, mostrar): um botão que diz o que está valendo e abre a folha com as opções
export const escolha=(rot,val,folha)=>`<button class="esb toc" data-a="folha" data-v="${e(folha)}"><span>${e(rot)}</span><b>${e(val)}</b>${ic('baixo')}</button>`;
// ───── revelação do pódio: as baterias ainda não vistas do dia de corrida mais recente ficam escondidas de verdade (N.ocultar: ranking, ficha, recordes e copas
// calculam sem elas) até a pessoa assistir ao pódio ou tocar em "Ver direto". S.tp = corridas cruas tampadas, na ordem de revelar (bateria 1 primeiro); S.tpd = todas as do dia.
// No exemplo, só a última bateria; de verdade, só com até 14 dias. Organizador não tem nada oculto em temporada de verdade (no exemplo ele vê a tampa, para conhecer a função). Sem a rota `podio` (pacote do 3D não carregou) nada é tampado.
const nBat=c=>{const m=/[Bb]ateria (\d+)/.exec(c.title||'');return m?+m[1]:0};
export function tampas(){const N=S.N;let L=[],dia=[];try{
    if(REG.r.podio&&(!S.org||S.ex)&&S.temp!=='teste'&&['ocultar','ocultas','visto','marcarVisto','corridas'].every(k=>typeof N[k]==='function')){
      const C=(N.corridas(S.temp)||[]).map((c,i)=>({c,i})).filter(x=>x.c&&x.c.id&&/^\d{4}-\d\d-\d\d$/.test(x.c.date||'')).sort((a,b)=>a.c.date<b.c.date?-1:a.c.date>b.c.date?1:String(a.c.start||'').localeCompare(String(b.c.start||''))||nBat(a.c)-nBat(b.c)||a.i-b.i).map(x=>x.c),u=C[C.length-1];
      if(u){dia=C.filter(c=>c.date===u.date);if(S.ex)L=[u];else{const h=N.hoje?.(S.temp);if(h&&(Date.parse(h)-Date.parse(u.date))/864e5<=14)L=dia}
        L=L.filter(c=>(c.results||[]).some(x=>x&&x.pos)&&!N.visto('podio:'+c.id))}}
  }catch(er){console.error(er);L=[]}
  S.tp=L;S.tpd=L.length?dia:[];try{if(typeof N.ocultar==='function')N.ocultar(L.map(c=>c.id))}catch(er){console.error(er)}return L}
// esta bateria (objeto de S.D.R ou corrida crua) está tampada?
export const tampada=r=>!!r&&(S.tp||[]).some(c=>c.id===r.id);
// número da bateria no dia, também para a corrida crua (que não está em S.D.R enquanto está escondida)
export const batT=c=>nBat(c)||(S.tpd||[]).findIndex(q=>q.id===c.id)+1||1;

// ───── movimento
const revela=typeof IntersectionObserver==='function'?new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vi');conta(x.target);revela.unobserve(x.target)}}),{threshold:.08}):null;
export const observa=el=>el.querySelectorAll('[data-vi]').forEach(x=>revela?revela.observe(x):x.classList.add('vi'));
// número que corre até o valor
export function conta(el){if(calmo())return;el.querySelectorAll('[data-n]').forEach(x=>{if(x.dataset.f)return;x.dataset.f=1;const to=+x.dataset.n,de=+(x.dataset.de||0),t0=performance.now(),D=+(x.dataset.t||520);
  const f=t=>{if(!x.isConnected||!S.vivo)return;const k=Math.min(1,(t-t0)/D),q=1-(1-k)**4;x.textContent=mil(de+(to-de)*q);if(k<1)requestAnimationFrame(f)};x.textContent=mil(de);requestAnimationFrame(f)})}
export const num=(v,x='')=>`<span data-n="${Math.round(v)}" ${x}>${mil(v)}</span>`;
export const aviso=(t,ruim,ac)=>{let a=S.raiz.querySelector('.aviso');if(!a){a=document.createElement('div');a.className='aviso';a.setAttribute('role','status');S.raiz.append(a)}a.textContent=t;if(ac){const b=document.createElement('button');b.textContent=ac.t;b.onclick=()=>{a.classList.remove('on');ac.f()};a.append(b)}a.classList.toggle('ruim',!!ruim);void a.offsetWidth;a.classList.add('on');clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.classList.remove('on'),ac?7000:ruim?4600:2600)};

// ───── pedaços de tela
// marca única de dado simulado: aparece no cabeçalho de toda tela, folha e cartão enquanto a temporada em tela é a de exemplo
export const selo=()=>S.ex?'<i class="ex" title="Temporada de exemplo: dados simulados">exemplo</i>':'';
export const cab=(t,c='#000',s=selo())=>`<header class="cab" style="--cc:${c}"><button class="ib" data-a="volta" aria-label="Voltar">${ic('volta')}</button><b class="T">${t}</b>${s}</header>`;
export const cabR=t=>cab(t); // tela que costuma ser raiz: o botão de voltar some sozinho quando ela é a primeira da aba (classe .rz)
export const tela=(t,corpo,o={})=>`<div class="rol ${o.fundo||'cz'}">${cab(e(t),o.cab||(/esc|asf/.test(o.fundo)?'#fff':'#000'),o.selo===false?'':selo())}${corpo}</div>${o.fixo?`<div class="fixo">${o.fixo}</div>`:''}`;

// ───── registro de telas, ações, encaixes e peças (contrato em NOTAS_APP.md)
export const REG={r:{},a:{},x:{},p:{}};
// entrada no menu: {area:'campeonato'|'pilotos'|'pista'|'clube', curto (até 12 letras), icone (nome do ic()), sub, ordem, so:'organizador', dado?:()=>texto curto vivo}. `secao` antiga é convertida.
const AREA={campeonato:1,pilotos:1,pista:1,clube:1};
export const registra=o=>{const n=o.entrada;if(n&&typeof n==='object')n.area=AREA[n.area]?n.area:n.secao==='grupo'?'clube':AREA[n.secao]?n.secao:'campeonato';REG.r[o.rota]=o};
export const acao=(n,f)=>{REG.a[n]=f};
export const encaixa=(l,f)=>{(REG.x[l]??=[]).push(f)};
export const encaixes=(l,c)=>(REG.x[l]||[]).map(f=>{try{return f(c)}catch(er){console.error(er);return null}}).filter(Boolean);
export const encaixe=(l,c)=>encaixes(l,c).join('');
export const peca=(n,f)=>{REG.p[n]=f};
export const usa=(n,...a)=>{try{return REG.p[n]?REG.p[n](...a):null}catch(er){console.error(er);return null}};
export const nave={};
// ───── ajuda (rodada 7). O pacote `guia` preenche REG.ajuda(rota) → true quando a tela tem ajuda, e REG.abreAjuda(rota).
// O "?" entra sozinho no cabeçalho (.cab, .topo ou .capt) de toda tela e na faixa de abas. Tela cheia com cabeçalho próprio põe botaoAjuda(rota) onde quiser.
export const temAjuda=rota=>{try{return!!REG.ajuda?.(rota)}catch(er){console.error(er);return false}};
export const botaoAjuda=rota=>temAjuda(rota)?`<button class="ib ajd" data-a="ajuda" data-v="${e(rota)}" data-guia="ajuda" aria-label="Ajuda desta tela"><i>?</i></button>`:'';
// o menu de verdade, já enxuto: [{area,nome,itens:[{rota,nome,curto,icone,dentro}]}]; dentro = rota da tela mãe, ou null. Quem preenche é menu.js.
export const mapa=()=>{try{return REG.mapa?REG.mapa():[]}catch(er){console.error(er);return[]}};
// os arranjos de menu em proposta: {atual, lista:[{n,nome,linha,desenho}]}. Troca com nave.menu(n).
export const menus=()=>{try{return REG.menus?REG.menus():{atual:1,lista:[]}}catch(er){console.error(er);return{atual:1,lista:[]}}};
// ───── conquistas (rodada 6): zoeira leva um selinho de riso; a secreta já descoberta leva um cadeado aberto.
// SECRETA, REGRA ÚNICA (revisão da rodada 6): decide quem OLHA. Quem está no aparelho e ainda não ganhou nunca vê nome, desenho nem motivo, em tela nenhuma;
// vê a medalha fechada e, quando ela é de outro piloto, "Fulano descobriu". Sem "Eu sou", toda secreta fica fechada. Vale para todos os pacotes: secretaFechada(c).
// Para mostrar medalha use medSvg(b,nível,vezes) e medNome(b) em vez de K.svg e b.name; no data-v vai medRef(b) (a fechada não leva o id de verdade ao HTML).
const ADZ='<g><circle cx="22" cy="40" r="15.5" fill="#14060a" stroke="#fff" stroke-width="2.5"/><path d="M13.6 37.4l3.7-3.4 3.7 3.4M23 37.4l3.7-3.4 3.7 3.4" fill="none" stroke="#ffd61f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 42.4h16a8 8 0 0 1-16 0z" fill="#ffd61f"/></g>',
ADS='<g><circle cx="118" cy="40" r="15.5" fill="#14060a" stroke="#fff" stroke-width="2.5"/><rect x="110" y="39.5" width="16" height="11.5" rx="2" fill="#ffd61f"/><path d="M113.6 39.5v-4.8a4.4 4.4 0 0 1 8.6-1.3" fill="none" stroke="#ffd61f" stroke-width="2.8" stroke-linecap="round"/></g>',
FECH='<svg viewBox="-3 0 146 150" role="img" aria-label="Conquista secreta"><path d="M42 4h22l14 44H58zM98 4H76L62 48h20z" fill="#3a3e46"/><path d="M42 4h7l15 44h-6zM98 4h-7L76 48h6z" fill="#fff" opacity=".16"/><circle cx="70" cy="85" r="57" fill="#000" opacity=".35"/><circle cx="70" cy="80" r="57" fill="#5b616b"/><circle cx="70" cy="80" r="50" fill="none" stroke="#0006" stroke-width="2"/><circle cx="70" cy="80" r="46" fill="#15171b"/><circle cx="70" cy="80" r="39.5" fill="none" stroke="#ffd500" stroke-width="2.6" stroke-dasharray="3 7.34" stroke-linecap="round"/><path d="M26 66a46 46 0 0 1 88 0z" fill="#fff" opacity=".07"/><text x="68.5" y="105" text-anchor="middle" font-family="b-ec,Arial Narrow,Arial" font-style="italic" font-weight="900" font-size="72" fill="#ffd500">?</text></svg>';
const ADT='<g><circle cx="118" cy="40" r="15.5" fill="#ffd500" stroke="#14060a" stroke-width="2.5"/><path d="m110.6 40.4 5 5 9.4-10.2" fill="none" stroke="#14060a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>';
export const ehZoa=b=>!!b&&(!!b.zoeira||b.f==='zoa');
// secretas que quem está no aparelho ganhou em OUTRA temporada de verdade (a da tela é olhada direto); refeito no máximo a cada 4 s
let JT={eu:null,tp:null,t:0,o:{}};
const jaTive=()=>{const ag=Date.now();if(JT.eu===S.eu&&JT.tp===S.temp&&ag-JT.t<4000)return JT.o;const o={};try{for(const t of S.N.temporadas()){if(t.exemplo||t.vazia||t.id==='teste'||t.id===S.temp)continue;const p=S.N.dados(t.id)?.P?.[S.eu];if(p&&p.c)for(const b of S.K.ALL)if(b.secreta&&p.c[b.id])o[b.id]=1}}catch(er){console.error(er)}JT={eu:S.eu,tp:S.temp,t:ag,o};return o};
// c = a conquista (objeto de K.ALL) ou o id dela. true = quem está no aparelho ainda não ganhou esta secreta: mostre fechada, sem nome, desenho nem motivo.
export const secretaFechada=c=>{const b=typeof c==='string'?S.K.ALL.find(q=>q.id===c):c;if(!b||!b.secreta)return false;if(!S.eu)return true;const m=S.D&&S.D.P&&S.D.P[S.eu];if(m&&m.c&&m.c[b.id])return false;return!jaTive()[b.id]};
export const medAberta=b=>!secretaFechada(b);
// medalha fechada; dele=true põe o visto amarelo ("este piloto já descobriu")
export const medFechada=dele=>dele?FECH.replace('aria-label="Conquista secreta"','aria-label="Conquista secreta, já descoberta por este piloto"').replace(/<\/svg>$/,ADT+'</svg>'):FECH;
export const medSvg=(b,t,c)=>secretaFechada(b)?medFechada(c>0):String(S.K.svg(b,t,c)).replace(/<\/svg>$/,(ehZoa(b)?ADZ:'')+(b.secreta?ADS:'')+'</svg>');
export const medNome=b=>secretaFechada(b)?'Conquista secreta':b.name;
// o que vai no HTML para abrir o detalhe: o id, ou um apelido sem sentido quando a secreta está fechada; medDe desfaz
const apelido=b=>'sx'+hsh('kart:'+b.id).toString(36);
export const medRef=b=>secretaFechada(b)?apelido(b):b.id;
export const medDe=r=>S.K.ALL.find(q=>q.id===r)||S.K.ALL.find(q=>q.secreta&&apelido(q)===r)||null;
// uma medalha que saiu numa bateria (item de K.gained: {b,p,t,c}), pronta para lista: s = desenho, n = nome, d = linha de baixo (já escapada), r = referência para o detalhe
export const medSaiu=q=>secretaFechada(q.b)?{s:medFechada(true),n:'Conquista secreta',d:e(q.p.name)+' descobriu',r:medRef(q.b)}:{s:medSvg(q.b,q.t,q.c),n:q.b.name,d:`${e(q.p.name)}, ${q.c===1?'1ª vez':'nível '+(q.t+1)}${q.b.secreta?'<i class="tgs">secreta</i>':''}`,r:q.b.id};
// as medalhas que saíram numa bateria (K.gained), das que mais importam para as que menos: rara no grupo e primeira vez do piloto na frente, depois nível alto;
// subida de nível baixo de medalha que todo mundo tem fica por último. Não olha se é secreta. TETO = quantas as telas mostram antes do "Ver as N".
export const MED_TETO=6;
export const medOrdem=g=>{const L=S.D.L,n=Math.max(2,L.length),m={},rar=b=>m[b.id]??=1-(Math.max(1,L.filter(q=>q.c[b.id]).length)-1)/(n-1);
  return g.map((q,i)=>({q,i,v:34*rar(q.b)+13*q.t+(q.c===1?12+22*rar(q.b):0)+(q.b.nova?3:0)})).sort((a,b)=>b.v-a.v||b.q.t-a.q.t||(a.q.p.rank||99)-(b.q.p.rank||99)||a.i-b.i).map(x=>x.q)};
// aoAbrir(fn): fn roda UMA vez por abertura do app, depois da primeira tela desenhada, dos dados carregados e da vinheta sair, e só com nada aberto por cima (folha, tela cheia, gaveta).
// Com mais de uma na fila, a seguinte espera a anterior fechar o que abriu (fn pode devolver Promise). Nunca roda sozinha em teste automático (navigator.webdriver): nos testes, chame APP.abre().
export const ABRE={fila:[],bomba:null};
export const aoAbrir=fn=>{if(typeof fn!=='function')return;ABRE.fila.push(fn);try{ABRE.bomba?.()}catch(er){console.error(er)}};
