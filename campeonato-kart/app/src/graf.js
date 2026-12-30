import{S,e,mede}from'./base.js';
// Gráfico de linha para toque: arraste o dedo e a leitura muda em cima, sem balão que tampa a linha.
// o:{series:[{v,c,tr}],inv,min,max,fmt,rot:[rótulos],marcas}
export function linha(o){const W=mede()-16,H=o.h||196,L=34,R=12,T=12,B=26,N=o.n,vs=o.series.flatMap(s=>s.v).filter(v=>v!=null);let lo=o.min??Math.min(...vs),hi=o.max??Math.max(...vs);if(hi===lo){hi++;lo--}
  const X=i=>N<2?(L+W-R)/2:L+8+i*(W-L-R-8)/(N-1),Y=v=>o.inv?T+(v-lo)/(hi-lo)*(H-T-B):H-B-(v-lo)/(hi-lo)*(H-T-B);let h='';
  (o.grade||[lo,(lo+hi)/2,hi]).forEach(g=>h+=`<path d="M${L} ${Y(g)}H${W}" stroke="#ffffff24"/><text x="${L-7}" y="${Y(g)+4.5}" text-anchor="end">${o.gf?o.gf(g):g}</text>`);
  o.rot.forEach(([i,t])=>h+=`<text x="${X(i)}" y="${H-5}" text-anchor="middle">${e(t)}</text>`);
  [...o.series].reverse().forEach(s=>{let d='',on=false;s.v.forEach((v,i)=>{if(v==null){on=s.liga?on:false;return}d+=(on?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);on=true});h+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w||3}" stroke-linejoin="round" stroke-linecap="round"/>`;
    if(s.pt!==false)s.v.forEach((v,i)=>{if(v!=null)h+=`<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${s.c}" stroke="${o.fundo||'#000'}" stroke-width="2"/>`})});
  o.nc?.forEach((b,i)=>{if(b)h+=`<text x="${X(i)}" y="${H-B-6}" text-anchor="middle" style="fill:#fff;font-weight:700">NC</text>`});
  const id='gf_'+ ++nid;graf[id]={...o,X,Y,W,H,N};
  return`<div class="lei" id="${id}l" aria-live="polite">${o.le(o.ini??N-1)}</div><svg class="graf" id="${id}" data-graf viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${e(o.alt||'')}">${h}<g class="cur"></g></svg>`}
export const graf={};let nid=0;
const cursor=(sv,o,i)=>{sv.querySelector('.cur').innerHTML=`<path d="M${o.X(i)} 6V${o.H-22}" stroke="#ffffff70" stroke-width="1"/>`+o.series.map(s=>s.v[i]==null?'':`<circle cx="${o.X(i)}" cy="${o.Y(s.v[i])}" r="7.5" fill="${s.c}" stroke="${o.fundo||'#000'}" stroke-width="3"/>`).join('')};
export function ligaGraf(el){el.querySelectorAll('[data-graf]').forEach(sv=>{const o=graf[sv.id];if(!o||sv.ligado)return;sv.ligado=1;delete graf[sv.id];const lei=el.querySelector('#'+sv.id+'l');cursor(sv,o,o.ini??o.N-1);
  const mv=ev=>{if(ev.type==='pointermove'&&ev.pointerType==='mouse'&&!ev.buttons)return;const r=sv.getBoundingClientRect(),x=(ev.clientX-r.left)*o.W/r.width,i=o.N<2?0:Math.max(0,Math.min(o.N-1,Math.round((x-42)/((o.W-54)/(o.N-1)))));if(i===sv.i)return;sv.i=i;cursor(sv,o,i);lei.innerHTML=o.le(i)};
  sv.addEventListener('pointerdown',mv);sv.addEventListener('pointermove',mv)})}
