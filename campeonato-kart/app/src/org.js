// Organizador: lançar, corrigir e apagar bateria (com leitura da foto da folha), próxima etapa, anúncios, pilotos, piloto do dia e regras.
import{S,ic,e,pl,tela as tela0,registra,acao,nave,aviso,usa,capa,cor,PAL_,tm,longa,pts,seguro,rolaPara}from'./base.js';
const tela=(t,c,o)=>tela0(t,c,{...o,selo:false}); // telas de organizador mexem em dado de verdade: sem o selo de exemplo
const N=()=>S.N,so=(t,x)=>tela(t,`<div class="tit am"><h1 class="T">Só para quem organiza</h1><p>${x||'Esta parte é do organizador do campeonato.'}</p></div>`);
const soF=['Só para quem organiza','<p>Esta parte é do organizador do campeonato.</p>'];
const cp=(rot,attr,val,er,x='')=>`<label ${x}>${rot}<input ${attr} value="${e(val??'')}"><small class="er" data-er="${er}"></small></label>`;
const tempoBom=v=>{const m=N().tempo(v);return m==null?String(v??''):tm(m)};
const tl=b=>b.closest('.corte'),DIA=864e5;
const quando=(t,em='')=>{const d=new Date(t),h=d.getHours()+'h'+String(d.getMinutes()).padStart(2,'0'),z=x=>new Date(x).setHours(0,0,0,0),n=Math.round((z(Date.now())-z(t))/DIA);return n<=0?'hoje às '+h:n===1?'ontem às '+h:em+longa(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)};

// ───────────── RASCUNHOS
// Só existe rascunho se a pessoa mexeu em algo. Ele guarda quando foi mexido e a versão do que estava salvo (base).
// Ao reabrir: recente e com a mesma base, volta sozinho e avisa; velho (mais de 24 h) ou com a base mudada por outra pessoa, pergunta antes.
const sessao=()=>({d:null,k:'',base:'',sujo:false,at:0,rec:0,pend:null,perg:0,ab:'',ctx:null,t:0,
  pega(k,vq,nova){const base=vq?N().versao(vq).versao:'';if(this.d&&this.k===k&&this.ab===k&&base===this.base&&(!this.sujo||Date.now()-this.at<DIA))return; // a mesma tela ainda aberta e nada mudou por fora
    if(this.d&&this.k===k&&this.sujo)this.grava();this.k=k;this.vq=vq;this.sujo=false;this.rec=0;this.pend=null;this.perg=0;this.base=base;this.d=nova();if(!this.d)return;
    const r=N().rascunho.ler(k);if(r&&r.d&&r.at){const mudou=(r.base||'')!==this.base;if(mudou||Date.now()-r.at>DIA)this.pend={...r,mudou};else{this.d=r.d;this.rec=r.at;this.sujo=true}}else if(r)N().rascunho.apagar(k)},
  toca(){this.sujo=true;this.at=Date.now();clearTimeout(this.t);this.t=setTimeout(()=>this.grava(),350)},
  grava(){clearTimeout(this.t);if(this.sujo&&this.d)N().rascunho.gravar(this.k,{d:this.d,at:this.at||Date.now(),base:this.base})},
  entra(ctx){this.ab=this.k;this.ctx=ctx;if(this.pend&&!this.perg){this.perg=1;const q=this.q;setTimeout(()=>this.pend&&this.ab&&nave.folha('rascunho:'+q),380)}},
  sai(ctx){this.grava();if(!ctx||this.ctx===ctx)this.ab=''},
  zera(){clearTimeout(this.t);N().rascunho.apagar(this.k);this.d=null;this.sujo=false;this.rec=0;this.pend=null},
  continua(){const p=this.pend;this.d=p.d;this.rec=p.at;this.sujo=true;this.at=Date.now();this.pend=null;this.grava()},
  descarta(){N().rascunho.apagar(this.k);this.pend=null},
  nota(desc='Começar do zero'){const p=this.pend;return p?`<p class="nota al">${ic('alerta')}<span>Há um rascunho seu de ${quando(p.at)}${p.mudou?', mas o que está salvo mudou depois dele':''}.</span><button data-a="folha" data-v="rascunho:${this.q}">Ver</button></p>`:this.rec?`<p class="nota">${ic('desfaz')}<span>Recuperei o seu rascunho de ${quando(this.rec)}.</span><button data-a="org-zera" data-v="${this.q}">${desc}</button></p>`:''}});
const RC=Object.assign(sessao(),{q:'corrida'}),RP=Object.assign(sessao(),{q:'proxima'}),RA=Object.assign(sessao(),{q:'anuncios'}),SES={corrida:RC,proxima:RP,anuncios:RA};
registra({rota:'rascunho',tipo:'folha',monta:c=>{const R=SES[c.args[0]],p=R?.pend;if(!S.org)return soF;if(!p)return['Rascunho','<p>Não há rascunho guardado.</p>'];
  return['Continuar o rascunho?',`<p>Você deixou um rascunho <b>${quando(p.at,'em ')}</b> e não salvou.${p.mudou?' Depois disso <b>o que está salvo foi mudado</b>, talvez por outra pessoa. Se continuar e salvar, o seu rascunho passa por cima.':' Já faz mais de um dia.'}</p><div class="bts" style="margin-top:18px"><button class="bt" data-a="org-rcont" data-v="${e(c.args[0])}">Continuar o rascunho</button><button class="bt c" data-a="org-rdesc" data-v="${e(c.args[0])}">Descartar</button></div>`]}});
acao('org-rcont',v=>{const R=SES[v];if(!R?.pend)return nave.fecha();R.continua();nave.fecha();R.ctx?.refaz()});
acao('org-rdesc',v=>{const R=SES[v];R?.descarta();nave.fecha();R?.ctx?.refaz();aviso('Rascunho descartado.')});
acao('org-zera',(v,b)=>{const R=SES[v]||RC,r=tl(b)?.rota;R.zera();if(r)nave.troca(r,1);aviso('Rascunho descartado.')});
// alguém salvou no meio: avisa e deixa a pessoa decidir
const mudouNoMeio=(R,er,tenta)=>{if(er?.codigo!=='mudou')return false;aviso('Outra pessoa salvou isto enquanto você editava.',1,{t:'Salvar o meu',f:()=>{R.base=R.vq?N().versao(R.vq).versao:'';tenta()}});return true};

// ───────────── LANÇAR / EDITAR BATERIA
let lendo=false;
const linhaV=x=>({pos:x?.pos??'',name:x?.name??'',n:x?.n??'',model:x?.model??'',laps:x?.laps??'',total:typeof x?.total==='number'?tm(x.total):x?.total??'',best:typeof x?.best==='number'?tm(x.best):x?.best??'',bestLap:x?.bestLap??'',pen:x?.pen||'',grid:x?.grid??''});
const nova=()=>({...N().corridaNova(),results:[]});
const crua=id=>{for(const t of N().temporadas()){const r=(seguro(()=>N().corridas(t.id),[])||[]).find(q=>q.id===id);if(r)return r}return null};
const res=x=>[x.n&&'kart '+x.n,x.laps&&x.laps+' voltas',x.best&&tempoBom(x.best)].filter(Boolean).map(e).join(' · ')||'toque para preencher';
const ln=(x,i)=>{const a=`data-l="${i}" data-k=`;return`<details class="ln" data-i="${i}"${x.name?'':' open'}><summary><b class="T po">${e(x.pos)||'NC'}</b><span class="rs"><b class="T N">${e(x.name)||'Piloto'}</b><span class="s">${res(x)}</span></span><i class="est">${ic('baixo')}</i></summary><div class="cx">
  ${cp('Piloto',a+`"name" list="org-nomes" autocomplete="off" autocapitalize="words" enterkeyhint="next"`,x.name,i+':name','class="c3"')}
  ${cp('Posição',a+`"pos" inputmode="numeric" placeholder="NC"`,x.pos,i+':pos')}${cp('Kart',a+`"n" inputmode="numeric"`,x.n,i+':n')}${cp('Modelo',a+`"model" list="org-mod" autocomplete="off"`,x.model,i+':model')}
  ${cp('Voltas',a+`"laps" inputmode="numeric"`,x.laps,i+':laps')}${cp('Melhor volta',a+`"best" inputmode="decimal" placeholder="52,949"`,x.best,i+':best')}${cp('Na volta',a+`"bestLap" inputmode="numeric"`,x.bestLap,i+':bestLap')}
  ${cp('Tempo total',a+`"total" inputmode="decimal" placeholder="15:23,508"`,x.total,i+':total')}${cp('Punição',a+`"pen" inputmode="numeric" placeholder="0"`,x.pen,i+':pen')}${cp('Largada',a+`"grid" inputmode="numeric"`,x.grid,i+':grid')}
  <p class="s c3">Tempo pode ser só os números: 52949 vira 52,949. Posição vazia é não classificado.</p><button class="fio rm c3" data-a="org-tira" data-v="${i}">Tirar ${e(x.name)||'esta linha'} ${ic('lixo')}</button></div></details>`};
const linhas=()=>{const F=RC.d,us=F.results.map(x=>N().who(x.name)),fal=N().pilotos().filter(n=>!us.includes(n));
  return`${F.results.map(ln).join('')}${fal.length?`<p class="s" style="margin:16px 0 8px">${F.results.length?'Quem chegou depois? Toque na ordem:':'Toque nos pilotos na ordem de chegada:'}</p><div class="chs">${fal.map(n=>`<button data-a="org-poe" data-v="${e(n)}">${capa(n,26)}${e(n)}</button>`).join('')}</div>`:''}<button class="bt c" style="width:100%;margin-top:12px" data-a="org-poe" data-v="">${ic('mais')}Adicionar piloto</button>`};
function telaCorrida(ctx,id){if(!S.org)return so(id?'Editar bateria':'Lançar corrida');
  RC.pega(id?'corrida:'+id:'corrida',id?'corrida:'+id:'',()=>{if(!id)return nova();const c=crua(id);return c?{...c,results:c.results.map(linhaV)}:null});const F=RC.d;
  if(!F)return tela('Editar bateria',`<div class="tit am"><h1 class="T">Não achei essa bateria</h1><p>Ela pode ter sido apagada, ou é da temporada de exemplo.</p><button class="bt" style="margin-top:16px" data-ir="corridas">Ver as corridas lançadas</button></div>`);
  const pode=N().podeLerFolha(),est=N().estado();
  return tela(id?'Editar bateria':'Lançar corrida',`<div class="tit am"><h1 class="T">${id?'Editar bateria':'Lançar corrida'}</h1><p>${id?'Corrija o que estiver errado. O ranking, os elos e as medalhas se refazem.':'Fotografe a folha de tempos ou preencha à mão. Nada vai ao ar antes de você conferir.'}</p></div>
  <section class="bk br frm">${RC.nota(id?'Descartar':'Começar do zero')}
  ${id?'':lendo?`<div class="lendo" role="status"><b class="T">Lendo a folha</b><span>O Claude está passando os tempos a limpo. Leva até meio minuto.</span><i></i></div>`:pode?`<label class="bt lerf">${ic('foto')}Ler a foto da folha<input type="file" accept="image/*" hidden data-arq></label><p class="s" style="margin:10px 0 0">O Claude preenche tudo e você só confere.</p>`:`<p class="nota">${ic('foto')}<span>${est.modo==='local'?'A leitura da folha por foto funciona no app publicado, com a sua conta.':'A leitura por foto não está disponível agora. Preencha à mão.'}</span></p>`}
  <h2 style="margin-top:28px">A corrida</h2><div class="cps">${cp('Nome','data-f="title" autocomplete="off"',F.title,'title','class="c2"')}${cp('Data','data-f="date" type="date"',F.date,'date')}${cp('Largada','data-f="start" type="time"',F.start,'start')}</div>
  <div class="rot">Pista</div><div class="seg cond">${[['','Não sei'],['seca','Seca'],['molhada','Molhada']].map(q=>`<button data-a="org-cond" data-v="${q[0]}" aria-pressed="${(F.cond||'')===q[0]}">${q[1]}</button>`).join('')}</div>
  ${cp('Observação (punições, incidentes)','data-f="obs" autocomplete="off"',F.obs,'obs','style="margin-top:12px"')}<small class="er" data-er="season"></small>
  <h2 style="margin-top:30px">Chegada</h2><p class="s">Uma linha por piloto, na ordem da folha. Toque na linha para abrir e completar.</p>
  <datalist id="org-nomes">${N().pilotos().map(n=>`<option value="${e(n)}">`).join('')}</datalist><datalist id="org-mod"><option value="Mega"><option value="Sigma"></datalist>
  <div class="lns">${linhas()}</div><div class="ger"></div>
  ${id?`<button class="fio rm" style="margin-top:22px" data-a="folha" data-v="apagar:${e(id)}">Apagar esta bateria ${ic('lixo')}</button>`:`<button class="fio" style="margin-top:14px;color:var(--t2)" data-a="org-zera" data-v="corrida">Limpar tudo ${ic('desfaz')}</button>`}</section>`,
  {fixo:`<div class="pub"><span class="st" role="status"></span><button class="bt a" data-a="org-salva">${ic('ok')}${id?'Salvar correção':'Publicar resultado'}</button></div>`})}
// mostra erros e avisos ao lado de cada campo, sem remontar (o teclado não fecha)
function confere(el,abre){const F=RC.d;if(!F)return[];const cru=!abre&&!F.results.some(x=>x.name),P=N().validarCorrida(F).filter(p=>!cru||(p.linha==null&&p.campo!=='results'&&p.campo!=='pos')),ger=[];el.querySelectorAll('.er').forEach(x=>{x.textContent='';x.className='er'});el.querySelectorAll('.ln').forEach(d=>d.classList.remove('ruim','avs'));
  P.forEach(p=>{const s=el.querySelector(`[data-er="${p.linha==null?'':p.linha+':'}${p.campo}"]`),d=p.linha!=null&&el.querySelector(`.ln[data-i="${p.linha}"]`);
    if(s&&!s.textContent){s.textContent=p.texto;s.className='er on'+(p.aviso?' avi':'');if(p.sugestao){const b=document.createElement('button');b.dataset.a='org-sug';b.dataset.v=p.linha+'|'+p.sugestao;b.textContent='Usar '+p.sugestao;s.append(' ',b)}}else if(!s)ger.push(p);
    if(d){if(!p.aviso){d.classList.remove('avs');d.classList.add('ruim');if(abre)d.open=true}else if(!d.classList.contains('ruim'))d.classList.add('avs')}});
  el.querySelector('.ger').innerHTML=ger.map(p=>`<p class="er on${p.aviso?' avi':''}">${e(p.texto)}</p>`).join('');
  const n=F.results.filter(x=>x.name).length,er=P.filter(p=>!p.aviso).length,av=P.length-er,st=el.querySelector('.pub .st'),semV=n&&!F.results.some(x=>x.best);
  st.innerHTML=`<b>${pl(n,'piloto','pilotos')}</b>${er?`<span class="r">${pl(er,'erro','erros')} para corrigir</span>`:!n?'<span>preencha a chegada</span>':semV?'<span>sem tempos: vale só a ordem de chegada</span>':av?`<span>${pl(av,'aviso','avisos')}, dá para publicar</span>`:'<span>tudo certo, pode publicar</span>'}`;st.parentNode.classList.toggle('ruim',!!er);return P}
const reln=el=>{el.querySelector('.lns').innerHTML=linhas();confere(el);RC.toca()};
function ligaCorrida(el,ctx){if(!RC.d||!el.querySelector('.lns'))return;RC.entra(ctx);confere(el);let tv;
  const ent=ev=>{const F=RC.d,t=ev.target,d=t.dataset;if(d.f)F[d.f]=t.value;else if(d.k){const x=F.results[+d.l];if(!x)return;x[d.k]=t.value;const s=t.closest('.ln').querySelector('summary');s.querySelector('.po').textContent=x.pos||'NC';s.querySelector('.N').textContent=x.name||'Piloto';s.querySelector('.s').innerHTML=res(x);if(d.k==='name')t.closest('.ln').querySelector('.rm').firstChild.textContent='Tirar '+(x.name||'esta linha')+' '}else return;RC.toca();clearTimeout(tv);tv=setTimeout(()=>el.isConnected&&confere(el),ev.type==='change'?0:450)};
  const mud=async ev=>{const t=ev.target;if(t.dataset.arq!==undefined){const a=t.files&&t.files[0];if(!a)return;lendo=true;ctx.refaz();try{const o=await N().lerFolha(a),F=RC.d;RC.d={...F,...o.corrida,id:F.id,results:o.corrida.results.map(linhaV)};RC.toca();RC.grava();aviso(`Folha lida: ${pl(RC.d.results.length,'piloto','pilotos')}. Confira linha a linha antes de publicar.`)}catch(er){aviso(er.message||'Não consegui ler essa foto. Preencha à mão.',1)}lendo=false;ctx.refaz();return}
    if(t.dataset.k==='best'||t.dataset.k==='total'){const v=tempoBom(t.value);if(v!==t.value){t.value=v;RC.d.results[+t.dataset.l][t.dataset.k]=v}}ent(ev)};
  el.addEventListener('input',ent);el.addEventListener('change',mud);return()=>{clearTimeout(tv);RC.sai(ctx)}}
registra({rota:'lancar',titulo:'Lançar corrida',forma:true,monta:c=>telaCorrida(c,''),liga:ligaCorrida});
registra({rota:'editar',titulo:'Editar bateria',forma:true,monta:c=>telaCorrida(c,c.args.join(':')),liga:ligaCorrida});
registra({rota:'apagar',tipo:'folha',monta:c=>{if(!S.org)return soF;const id=c.args.join(':'),r=crua(id);return['Apagar a bateria?',`<p>${r?`<b>${e(r.title)}</b>, ${longa(r.date)}. `:''}Os pontos, os elos e as medalhas dela saem da conta. Dá para desfazer logo em seguida.</p><div class="bts" style="margin-top:18px"><button class="bt" style="background:var(--ruim)" data-a="org-apaga" data-v="${e(id)}">${ic('lixo')}Apagar</button><button class="bt c" data-a="fecha">Cancelar</button></div>`]}});
acao('org-cond',(v,b)=>{RC.d.cond=v;b.parentNode.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b));RC.toca()});
acao('org-poe',(v,b)=>{const F=RC.d,el=tl(b),i=F.results.findIndex(x=>!x.name&&!x.n&&!x.laps&&!x.best),p=x=>Math.max(0,...F.results.filter(q=>q!==x).map(q=>+q.pos||0))+1;if(v&&i>=0)F.results[i].name=v;else{const x=linhaV({name:v});x.pos=p(x);F.results.push(x)}reln(el);if(!v){const c=el.querySelector('.ln:last-of-type input');c?.focus({preventScroll:true});rolaPara(c)}});
acao('org-tira',(v,b)=>{const F=RC.d,el=tl(b),x=F.results.splice(+v,1)[0];reln(el);aviso((x.name||'Linha')+' saiu da chegada.',0,{t:'Desfazer',f:()=>{if(RC.d!==F||!el.isConnected)return;F.results.splice(+v,0,x);reln(el)}})});
acao('org-sug',(v,b)=>{const[i,n]=v.split('|'),el=tl(b);RC.d.results[+i].name=n;reln(el)});
acao('org-salva',(_,b)=>{const F=RC.d,el=tl(b),P=confere(el,true).filter(p=>!p.aviso);if(P.length){aviso(P.length===1?P[0].texto:`Faltam ${P.length} correções. A primeira: ${P[0].texto}`,1);rolaPara(el.querySelector('.ln.ruim,.er.on:not(.avi)'));return}
  if(!F.results.some(x=>x.name))return aviso('Coloque pelo menos um piloto na chegada.',1);const era=!F.id,
  vai=async()=>{b.disabled=true;b.classList.add('esp');try{const c=await N().salvarCorrida(F,F.id?{base:RC.base}:undefined);RC.zera();nave.temp(c.season,'etapa:'+c.id);aviso(era?'Corrida no ar. O ranking já se refez.':'Bateria corrigida.')}catch(er){b.disabled=false;b.classList.remove('esp');if(mudouNoMeio(RC,er,vai))return;confere(el,true);aviso(er.message||'Não salvou. Tente de novo.',1)}};vai()});
acao('org-apaga',async(id,b)=>{b.disabled=true;try{await N().apagarCorrida(id);N().rascunho.apagar('corrida:'+id);if(RC.k==='corrida:'+id)RC.d=null;nave.fecha();const r=nave.rota();if(/^(editar|etapa):/.test(r)&&r.endsWith(':'+id))nave.volta();nave.refaz();aviso('Bateria apagada.',0,{t:'Desfazer',f:async()=>{try{await N().restaurarCorrida(id);nave.refaz();aviso('Bateria de volta.')}catch(er){aviso(er.message,1)}}})}catch(er){b.disabled=false;aviso(er.message||'Não apagou.',1)}});

// ───────────── CORRIDAS LANÇADAS: caminho para corrigir ou apagar que não depende de nenhuma outra tela
registra({rota:'corridas',titulo:'Corridas lançadas',monta(){if(!S.org)return so(this.titulo);const L=[];for(const t of N().temporadas())if(!t.exemplo)(seguro(()=>N().corridas(t.id),[])||[]).forEach(r=>L.push(r));L.sort((a,b)=>String(b.date+b.start).localeCompare(String(a.date+a.start)));
  const P=(seguro(()=>N().corridasComProblema(),[])||[]).filter(c=>!c.naTela);
  return tela(this.titulo,`<div class="tit"><h1 class="T">Corridas lançadas</h1><p class="s">Tudo o que está salvo, da mais nova para a mais antiga. Daqui dá para corrigir ou apagar qualquer bateria, mesmo que a tela dela não abra.</p></div>
  <div class="crd">${P.map(c=>`<div class="pb"><span><b>${e(c.titulo)}</b><span class="s">${e(c.problema)}</span></span><button class="ib rm" data-a="folha" data-v="apagar:${e(c.id)}" aria-label="Apagar ${e(c.titulo)}">${ic('lixo')}</button></div>`).join('')}${L.map(r=>`<div class="${r.problema?'pb':''}"><span><b>${e(r.title)}</b><span class="s">${seguro(()=>longa(r.date)+' de '+e(String(r.date).slice(0,4)),'sem data')}, ${pl((r.results||[]).length,'piloto','pilotos')}${r.problema?'. '+e(r.problema):''}</span></span><button class="ib" data-ir="editar:${e(r.id)}" aria-label="Corrigir ${e(r.title)}">${ic('lapis')}</button><button class="ib rm" data-a="folha" data-v="apagar:${e(r.id)}" aria-label="Apagar ${e(r.title)}">${ic('lixo')}</button></div>`).join('')}${L.length+P.length?'':'<p class="vzl">Nenhuma corrida de verdade foi lançada ainda. As da temporada de exemplo não ficam aqui.</p>'}</div>
  <div style="padding:16px"><button class="bt a" style="width:100%" data-ir="lancar">${ic('mais')}Lançar corrida</button></div>`,{fundo:'esc'})}});

// ───────────── PRÓXIMA ETAPA
registra({rota:'proxima',titulo:'Próxima etapa',forma:true,monta(){if(!S.org)return so(this.titulo);
  RP.pega('proxima','proxima',()=>{const p=seguro(()=>N().proxima(),null);return p&&!p.exemplo?{date:p.date,time:p.time,place:p.place,price:p.price,conf:[...p.conf],tem:true}:{date:'',time:'09:30',place:'Kartódromo de Várzea Grande',price:'',conf:[]}});const PX=RP.d,ps=[...new Set([...N().pilotos(),...PX.conf])];
  return tela(this.titulo,`<div class="tit am"><h1 class="T">Próxima etapa</h1><p>Ao salvar, a contagem regressiva aparece no início de todo mundo.</p></div>
  <section class="bk br frm">${RP.nota()}<div class="cps">${cp('Data','data-p="date" type="date"',PX.date,'px-date')}${cp('Hora','data-p="time" type="time"',PX.time,'px-time')}${cp('Local','data-p="place" autocomplete="off"',PX.place,'px-place','class="c2"')}${cp('Valor por piloto (R$)','data-p="price" inputmode="decimal" placeholder="120"',PX.price,'px-price','class="c2"')}</div>
  ${ps.length?`<h2 style="margin-top:30px">Quem já confirmou</h2><p class="s">Cada piloto confirma no próprio app. Aqui você marca quem avisou por fora.</p><div class="chs sel">${ps.map(n=>`<button data-a="org-conf" data-v="${e(n)}" aria-pressed="${PX.conf.includes(n)}">${capa(n,26)}${e(n)}</button>`).join('')}</div>`:''}
  <button class="bt a" style="width:100%;margin-top:26px" data-a="org-px">${ic('ok')}Salvar próxima etapa</button>${PX.tem?`<button class="fio rm" style="margin-top:8px" data-a="org-px" data-v="0">Tirar a data marcada ${ic('lixo')}</button>`:''}</section>`)},
  liga(el,ctx){RP.entra(ctx);el.addEventListener('input',ev=>{const d=ev.target.dataset;if(d.p){RP.d[d.p]=ev.target.value;RP.toca()}});return()=>RP.sai(ctx)}});
acao('org-conf',(v,b)=>{const c=RP.d.conf,i=c.indexOf(v);i<0?c.push(v):c.splice(i,1);b.setAttribute('aria-pressed',i<0);RP.toca()});
acao('org-px',(v,b)=>{const PX=RP.d,el=tl(b),s=el.querySelector('[data-er="px-date"]');s.textContent='';s.className='er';if(v!=='0'&&!PX.date){s.textContent='Escolha o dia.';s.className='er on';return}
  const vai=async()=>{b.disabled=true;try{await N().salvarProxima(v==='0'?null:PX,{base:RP.base});RP.zera();nave.volta();aviso(v==='0'?'Data retirada.':'Próxima etapa marcada. A contagem começou.')}catch(er){b.disabled=false;if(mudouNoMeio(RP,er,vai))return;s.textContent=er.message||'Não salvou.';s.className='er on';aviso(er.message||'Não salvou.',1)}};vai()});

// ───────────── ANÚNCIOS
const CORES=[['#ffd500','#0b0b0c'],['#0b0b0c','#ffffff'],['#ffffff','#0b0b0c'],['#e10600','#ffffff'],['#0a5cff','#ffffff'],['#00a651','#ffffff'],['#ff6a00','#0b0b0c'],['#7a2bd6','#ffffff']];
const placa=(a,m)=>usa('anuncio',a,m)||`<div class="placa ${m}" style="background:${e(a.fundo||'#ffd500')};color:${e(a.cor||'#0b0b0c')}">${a.img?`<img src="${e(a.img)}" alt="">`:''}<span><b class="T">${e(a.texto)||'Nome do anúncio'}</b>${a.sub?`<i>${e(a.sub)}</i>`:''}</span></div>`;
const cotas=()=>seguro(()=>N().COTAS,null)||[]; // ouro, prata e bronze: o que cada cota dá no app e na pista (texto do núcleo)
const previa=a=>`<div class="rot">Na placa da pista</div>${placa(a,'placa')}<div class="rot">No app</div>${placa(a,'faixa')}`;
const anun=(a,i,n)=>`<div class="an" data-i="${i}"><div class="pv2">${previa(a)}</div>
  <div class="cps">${cp('Nome (até '+N().limites.texto+' letras)',`data-n="texto" maxlength="${N().limites.texto}" autocomplete="off"`,a.texto,'an-'+i+'-texto','class="c2"')}${cp('Segunda linha (opcional)',`data-n="sub" maxlength="${N().limites.sub}" autocomplete="off" placeholder="Telefone, bairro, uma frase"`,a.sub,'an-'+i+'-sub','class="c2"')}</div>
  <div class="rot">Cores</div><div class="cors">${CORES.map(c=>`<button data-a="org-cor" data-v="${c[0]}|${c[1]}" aria-pressed="${a.fundo===c[0]&&a.cor===c[1]}" aria-label="Fundo ${c[0]}, letra ${c[1]}" style="background:${c[0]};color:${c[1]}">Aa</button>`).join('')}</div><small class="er" data-er="an-${i}-cor"></small>
  ${cotas().length?`<div class="rot">Cota</div><div class="seg cond">${cotas().map(c=>`<button data-a="org-cota" data-v="${e(c.id)}" aria-pressed="${(a.cota||'prata')===c.id}">${e(c.nome)}</button>`).join('')}</div><p class="s" style="margin-top:8px">${e((cotas().find(c=>c.id===(a.cota||'prata'))?.onde||[]).join(' · '))}</p>`:''}
  <div class="bts" style="margin-top:12px"><label class="bt c">${ic('foto')}${a.img?'Trocar logo':'Pôr logo'}<input type="file" accept="image/*" hidden data-logo></label>${a.img?`<button class="bt c" data-a="org-semlogo">Tirar logo</button>`:''}</div><small class="er" data-er="an-${i}-img"></small>
  <div class="anb"><button class="ib" data-a="org-sobe" aria-label="Subir"${i?'':' disabled'}>${ic('sobe')}</button><button class="ib" data-a="org-desce" aria-label="Descer"${i<n-1?'':' disabled'}>${ic('baixo')}</button><button class="fio rm" data-a="org-tiraan">Tirar anúncio ${ic('lixo')}</button></div></div>`;
const anuns=()=>RA.d.length?RA.d.map((a,i)=>anun(a,i,RA.d.length)).join(''):`<div class="vz"><b class="T">Anuncie aqui</b><p>Nenhuma placa ainda. Cada anúncio de amigo aparece nas placas da pista 3D e numa faixa dentro do app.</p></div>`;
const anConf=el=>{const AN=RA.d;el.querySelectorAll('.er').forEach(x=>{x.textContent='';x.className='er'});const P=N().validarAnuncios(AN),g=[];P.forEach(p=>{const s=p.linha!=null&&el.querySelector(`[data-er="an-${p.linha}-${p.campo}"]`);if(s){s.textContent=p.texto;s.className='er on'}else g.push(p.texto)});el.querySelector('.ger').innerHTML=g.map(t=>`<p class="er on">${e(t)}</p>`).join('');el.querySelector('.pub .st b').textContent=pl(AN.length,'anúncio','anúncios');return P};
const anRe=el=>{el.querySelector('.ans').innerHTML=anuns();el.querySelector('[data-a="org-maisan"]').hidden=RA.d.length>=N().limites.qtd;anConf(el);RA.toca()};
const anI=b=>+b.closest('.an').dataset.i;
registra({rota:'anuncios',titulo:'Anúncios',forma:true,monta(){if(!S.org)return so(this.titulo);RA.pega('anuncios','anuncios',()=>N().anuncios());const AN=RA.d;
  return tela(this.titulo,`<div class="tit"><h1 class="T">Anúncios</h1><p class="s">As placas dos amigos. Aparecem na pista 3D e dentro do app.</p></div><section class="bk br frm">${RA.nota('Descartar')}<div class="ans">${anuns()}</div><div class="ger"></div><button class="bt c" style="width:100%;margin-top:14px" data-a="org-maisan"${AN.length>=N().limites.qtd?' hidden':''}>${ic('mais')}Novo anúncio</button></section>`,{fundo:'esc',fixo:`<div class="pub"><span class="st"><b>${pl(AN.length,'anúncio','anúncios')}</b><span>valem para todo mundo ao salvar</span></span><button class="bt a" data-a="org-ansalva">${ic('ok')}Salvar</button></div>`})},
  liga(el,ctx){if(!RA.d)return;RA.entra(ctx);anConf(el);let t;el.addEventListener('input',ev=>{const k=ev.target.dataset.n;if(!k)return;const c=ev.target.closest('.an'),a=RA.d[+c.dataset.i];a[k]=ev.target.value;RA.toca();c.querySelector('.pv2').innerHTML=previa(a);clearTimeout(t);t=setTimeout(()=>el.isConnected&&anConf(el),400)});
    el.addEventListener('change',async ev=>{if(ev.target.dataset.logo===undefined)return;const f=ev.target.files&&ev.target.files[0],i=anI(ev.target);if(!f)return;try{RA.d[i].img=await N().prepararImagem(f);anRe(el)}catch(er){aviso(er.message||'Não consegui usar essa imagem.',1)}});return()=>{clearTimeout(t);RA.sai(ctx)}}});
acao('org-maisan',(_,b)=>{RA.d.push({texto:'',sub:'',fundo:'#ffd500',cor:'#0b0b0c',img:''});const el=tl(b);anRe(el);const c=el.querySelector('.an:last-child input');c?.focus({preventScroll:true});rolaPara(c)});
acao('org-cor',(v,b)=>{const[f,c]=v.split('|'),a=RA.d[anI(b)];a.fundo=f;a.cor=c;anRe(tl(b))});
acao('org-cota',(v,b)=>{RA.d[anI(b)].cota=v;anRe(tl(b))});
acao('org-semlogo',(_,b)=>{RA.d[anI(b)].img='';anRe(tl(b))});
acao('org-sobe',(_,b)=>{const A=RA.d,i=anI(b);[A[i-1],A[i]]=[A[i],A[i-1]];anRe(tl(b))});
acao('org-desce',(_,b)=>{const A=RA.d,i=anI(b);[A[i+1],A[i]]=[A[i],A[i+1]];anRe(tl(b))});
acao('org-tiraan',(_,b)=>{const A=RA.d,i=anI(b),el=tl(b),a=A.splice(i,1)[0];anRe(el);aviso('Anúncio retirado da lista.',0,{t:'Desfazer',f:()=>{if(RA.d===A&&el.isConnected){A.splice(i,0,a);anRe(el)}}})});
acao('org-ansalva',(_,b)=>{const el=tl(b),P=anConf(el);if(P.length){aviso(P[0].texto,1);rolaPara(el.querySelector('.er.on'));return}
  const vai=async()=>{b.disabled=true;try{await N().salvarAnuncios(RA.d,{base:RA.base});RA.zera();nave.volta();aviso('Anúncios no ar.')}catch(er){b.disabled=false;if(mudouNoMeio(RA,er,vai))return;aviso(er.message||'Não salvou.',1)}};vai()});

// ───────────── PILOTOS: nomes e apelidos, capacete e o vínculo "Eu sou"
const vinc=()=>seguro(()=>N().vinculos(),[])||[];
// foto do piloto: escolhe, vê a prévia, salva ou tira. FT = foto escolhida e ainda não salva.
let FT=null;const temFoto=()=>typeof N().prepararFoto==='function'&&typeof N().salvarFoto==='function';
const campoFoto=n=>{if(!temFoto())return'';const at=seguro(()=>N().foto(n),null),nv=FT&&FT.n===n?FT.url:'',arq=t=>`<label class="bt c">${ic('foto')}${t}<input type="file" accept="image/*" hidden data-pfoto></label>`;
  return`<h3 class="h2">Foto</h3><div class="pft"><span class="pfv">${nv?`<img src="${e(nv)}" alt="Prévia da foto de ${e(n)}">`:capa(n,96)}</span><div><p class="s">${nv?'Prévia. Ainda não está salva.':at?'Aparece no ranking, na ficha, na carta, na carteirinha e no pódio.':'Sem foto, o piloto aparece com o capacete.'}</p><div class="bts">${nv?`<button class="bt" data-a="org-fotosalva">${ic('ok')}Salvar foto</button>${arq('Outra')}`:arq(at?'Trocar foto':'Escolher foto')+(at?`<button class="bt c" data-a="org-fototira">Tirar foto</button>`:'')}</div><small class="er" data-er="pfoto"></small></div></div>`};
registra({rota:'pilotos',titulo:'Pilotos',monta(){if(!S.org)return so(this.titulo);const V=vinc(),ps=[...new Set([...N().pilotos(),...V.map(v=>v.nome)])];
  return tela(this.titulo,`<div class="tit"><h1 class="T">Pilotos</h1><p class="s">Corrija nomes, junte apelidos da folha, ponha a foto, troque a cor do capacete e solte o "Eu sou" de quem pegou o nome errado.</p></div>
  <div class="lst">${ps.map(n=>{const v=V.find(x=>x.nome===n);return`<button data-a="folha" data-v="pilotoed:${e(n)}">${capa(n,38)}<span>${e(n)}<span class="s">${v?(v.meu?'Ligado a você':'Ligado a uma conta')+(v.desde?', '+quando(v.desde,'desde '):''):'Ninguém escolheu este nome'}</span></span>${ic('lapis')}</button>`}).join('')||'<p class="vzl">Os pilotos aparecem aqui depois da primeira corrida de verdade.</p>'}</div>`,{fundo:'esc'})}});
registra({rota:'pilotoed',tipo:'folha',monta(c){if(!S.org)return soF;const n=c.args.join(':'),v=vinc().find(x=>x.nome===n),ch=seguro(()=>N().capacete(n),null),k=cor(n);
  return[e(n),`<div class="ped" data-n="${e(n)}">${cp('Nome que aparece no app','data-pn autocomplete="off" autocapitalize="words"',n,'pn')}<p class="s" style="margin:6px 0 12px">Se o nome novo já for de outro piloto, os dois viram um só. Serve para juntar apelidos da folha.</p>
  <div class="bts"><button class="bt" data-a="org-renomeia">${ic('ok')}Salvar nome</button><button class="bt c" data-a="org-separa">Desfazer junções</button></div>
  ${campoFoto(n)}<h3 class="h2">"Eu sou"</h3><p class="s">${v?`${v.meu?'Você escolheu':'Uma conta escolheu'} este nome${v.desde?' '+quando(v.desde,'em '):''}. Enquanto estiver preso, mais ninguém vota nem confirma presença como ${e(n)}.`:'Ninguém escolheu este nome ainda. Está livre.'}</p>${v?`<button class="bt" style="margin-top:12px" data-a="org-solta">${ic('cadeado')}Soltar o nome</button>`:''}
  <h3 class="h2">Cores nas listas</h3><p class="s" style="margin-bottom:10px">Pintam a tarja e o capacete deste piloto no ranking e nas telas. O kit da pista 3D segue o elo.</p><div class="cors cap">${PAL_.map(q=>`<button data-a="liga" data-v="${q[0]}|${q[1]}" aria-pressed="${q[0]===k[0]&&q[1]===k[1]}" aria-label="Cores ${q[0]} e ${q[1]}" style="background:linear-gradient(102deg,${q[0]} 0 62%,${q[1]} 63%)"></button>`).join('')}</div>
  <button class="bt c" style="margin-top:12px;width:100%" data-a="org-capacete">Salvar cores</button></div>`]},
  liga(el,ctx){const n=ctx.args.join(':'),muda=async ev=>{const t=ev.target;if(!t.dataset||t.dataset.pfoto===undefined)return;const f=t.files&&t.files[0];if(!f)return;const er=el.querySelector('[data-er="pfoto"]');
      try{const url=await N().prepararFoto(f);if(!el.isConnected)return;FT={n,url};const pn=el.querySelector('[data-pn]')?.value;ctx.refaz();const a=el.querySelector('[data-pn]');if(a&&pn!=null)a.value=pn}
      catch(err){if(er){er.textContent=err&&err.message||'Não consegui usar essa imagem. Tente outra foto.';er.className='er on'}}};
    el.addEventListener('change',muda);return()=>{FT=null}}});
const ped=b=>b.closest('.ped'),faz=async(b,f,ok)=>{b.disabled=true;try{await f();nave.fecha();nave.refaz();aviso(ok)}catch(er){b.disabled=false;aviso(er.message||'Não salvou.',1)}};
acao('org-renomeia',(_,b)=>{const p=ped(b),de=p.dataset.n,para=p.querySelector('[data-pn]').value.trim();if(!para||para===de)return aviso('Escreva o nome novo.',1);faz(b,()=>N().renomear(de,para),`${de} agora é ${para}.`)});
acao('org-separa',(_,b)=>{const n=ped(b).dataset.n;faz(b,()=>N().separar(n),'Junções desfeitas: cada nome da folha voltou a ser um piloto.')});
acao('org-solta',(_,b)=>{const n=ped(b).dataset.n;faz(b,()=>N().soltarPiloto(n),`${n} está livre. O dono de verdade já pode escolher o nome.`)});
acao('org-fotosalva',(_,b)=>{const n=ped(b).dataset.n;if(!FT||FT.n!==n)return;faz(b,()=>N().salvarFoto(n,FT.url),`Foto de ${n} salva.`)});
acao('org-fototira',(_,b)=>{const n=ped(b).dataset.n;faz(b,()=>N().salvarFoto(n,null),`Foto retirada. ${n} volta a aparecer com o capacete.`)});
acao('org-capacete',(_,b)=>{const p=ped(b),n=p.dataset.n,s=p.querySelector('.cap [aria-pressed=true]'),k=s?s.dataset.v.split('|'):cor(n);faz(b,()=>N().salvarCapacete(n,{a:k[0],b:k[1]}),'Cores salvas.')});

// ───────────── PILOTO DO DIA: registrar quem ganhou a enquete feita por fora
registra({rota:'eleito',tipo:'folha',monta(c){if(!S.org)return soF;const id=c.args.join(':'),r=crua(id),v=seguro(()=>N().votos(id),{})||{};if(!r)return['Piloto do dia','<p>Não achei essa bateria entre as corridas de verdade.</p>'];
  const ns=[...new Set(r.results.map(x=>N().who(x.name)))];
  return['Piloto do dia',`<p class="s" style="padding-bottom:10px">${e(r.title)}. Anote quem ganhou a enquete feita por fora do app. O registro encerra a votação desta bateria.</p><div class="ops">${ns.map(n=>`<button data-a="org-eleito" data-v="${e(id)}|${e(n)}" aria-pressed="${v.registrado===n}">${capa(n,38)}<span>${e(n)}</span>${v.registrado===n?ic('ok'):''}</button>`).join('')}</div>${v.registrado?`<button class="fio rm" data-a="org-eleito" data-v="${e(id)}|">Tirar o registro e reabrir a votação ${ic('desfaz')}</button>`:''}`]}});
acao('org-eleito',(v,b)=>{const i=v.indexOf('|'),id=v.slice(0,i),n=v.slice(i+1);faz(b,()=>N().registrarEleito(id,n||null),n?`${n} é o piloto do dia.`:'Registro retirado. A votação voltou.')});

// ───────────── REGRAS
let RG=null;const CAMPOS=[['points','Pontos por posição'],['best','Bônus da melhor volta'],['nc','Pontos de quem não classificou'],['discard','Descartes por semestre'],['min','Baterias no semestre para o descarte valer'],['etapas','Baterias previstas no ano']];
const regTxt=R=>({...R,points:R.points.join(', ')}),regDif=()=>{const R=regTxt(N().regras());return CAMPOS.filter(([k])=>String(RG[k]).replace(/\s+/g,'')!==String(R[k]).replace(/\s+/g,'')).map(([k,t])=>({t,de:R[k],para:RG[k]}))};
registra({rota:'ajustar',titulo:'Regras',forma:true,monta(){if(!S.org)return so(this.titulo);const R=regTxt(N().regras());RG??={...R};const c=(k,x='')=>cp(CAMPOS.find(q=>q[0]===k)[1],`data-g="${k}" inputmode="numeric" autocomplete="off"`,RG[k],'g-'+k,x);
  return tela(this.titulo,`<div class="tit am"><h1 class="T">Mudar as regras</h1><p>Vale para a temporada inteira, inclusive para as baterias que já foram corridas.</p></div><section class="bk br frm">
  ${cp('Pontos do 1º ao último que pontua','data-g="points" autocomplete="off"',RG.points,'g-points')}<p class="s" style="margin-top:6px">Separe com vírgula. Salvo hoje: ${e(R.points)}.</p>
  <div class="cps" style="margin-top:14px">${c('best')}${c('nc')}${c('discard')}${c('min')}${c('etapas','class="c2"')}</div>
  <button class="bt a" style="width:100%;margin-top:24px" data-a="org-regras">${ic('ok')}Conferir e salvar</button><button class="fio" style="margin-top:8px;color:var(--t2)" data-a="org-regzera">Voltar ao que está salvo ${ic('desfaz')}</button></section>`)},
  liga(el){el.addEventListener('input',ev=>{const k=ev.target.dataset.g;if(k)RG[k]=ev.target.value});return()=>{}}});
registra({rota:'regrasok',tipo:'folha',monta(){if(!S.org||!RG)return soF;const d=regDif(),L=S.D.L[0];
  return['Salvar as regras novas?',`<div class="dif">${d.map(x=>`<div><span>${x.t}</span><b>${e(x.de)}</b>${ic('vai')}<b class="nv">${e(x.para)}</b></div>`).join('')}</div><p style="margin-top:14px"><b>O que acontece ao salvar:</b> o app refaz na hora os pontos de todas as baterias já lançadas, para todo mundo. O ranking, os descartes e algumas medalhas podem mudar${L&&!S.ex?` (hoje ${e(L.name)} lidera com ${pts(L.tot)})`:''}. Para voltar atrás, salve as regras antigas de novo.</p><div class="bts" style="margin-top:18px"><button class="bt" data-a="org-regsalva">${ic('ok')}Salvar e recalcular</button><button class="bt c" data-a="fecha">Cancelar</button></div>`]}});
acao('org-regras',()=>{if(!regDif().length)return aviso('Nada mudou nas regras.');nave.folha('regrasok')});
acao('org-regzera',()=>{RG=null;nave.troca('ajustar',1)});
acao('org-regsalva',async(_,b)=>{b.disabled=true;try{await N().salvarRegras(RG);RG=null;nave.fecha();nave.volta();nave.refaz();const L=seguro(()=>N().dados(S.temp).L[0],null);aviso(L&&!S.ex?`Regras salvas. Líder agora: ${L.name}, ${pts(L.tot)}.`:'Regras salvas.')}catch(er){b.disabled=false;nave.fecha();aviso(er.message||'Não salvou. Confira os números.',1)}});
