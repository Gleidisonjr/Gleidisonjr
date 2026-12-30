// Troca de elo em tela cheia ('elo:<id>'): o piloto e o kart trocam o kit do elo antigo pelo do novo (kart, macacão, luvas e capacete), com o nome do piloto e "subiu para X" ou "caiu para X".
// 'elo' sem id abre a lista de todas as trocas da temporada para rever. Para fotos: 'elo:<id|ultima|queda>:<ini|troca|fim>' abre parado naquele ponto.
// Quando aparece sozinha: a MINHA troca ainda não vista, ao abrir o app (aoAbrir) e logo depois de eu ver o pódio daquela bateria (podio.js chama depoisDoPodio).
// Apareceu, está vista: abre sozinha uma vez só, mesmo que a pessoa feche no X no primeiro segundo.
// As dos outros ficam numa faixa no Início ("3 pilotos mudaram de elo"), que toca uma a uma; na ficha do piloto, na tela de elos e na lista dá para rever.
// O palco é 3D (elo3d.js) quando há WebGL; sem ele, a mesma troca acontece com as imagens dos kits (img/kit0..9.webp) em CSS.
import{registra,acao,encaixa,nave,S,e,ic,temIc,calmo,pl,aoAbrir,botaoAjuda,opcao}from'../base.js';
import{mudancas,mudancasDa,mudanca,eloVisto,marcaElo}from'./dados.js';
import{carrega3,palco,limpo,folga,aquece,temGL}from'./tres.js';
import{cenaElo,TEMPOS}from'./elo3d.js';
import{prepara}from'./malha.js';
import{NOMES,tomDe,fraseDe}from'./kit.js';
import{kitImg}from'./garagem2d.js';

const cabe=(nome,larg,max,min=22)=>`font-size:clamp(${min}px,calc(${larg} / ${(Math.max(4,nome.length)*.46).toFixed(2)}),${max}px)`;
const eimg=(i,c='')=>`<img class="${c}" src="img/h${i}.webp" width="432" height="416" alt="" decoding="async">`;
const frase=M=>`${M.subiu?'subiu para':'caiu para'} ${M.paraNome}`;
const exM=M=>M.exemplo?'<i class="ex" title="Temporada de exemplo: dados simulados">exemplo</i>':'';
// novidades = as trocas do dia de corrida mais recente que teve troca, uma por piloto (a mais nova de cada um), que eu ainda não vi.
// Dias mais antigos nunca voltam como novidade (ficam na lista, para rever): ninguém precisa assistir à temporada inteira para a faixa sumir.
const novas=()=>{const L=mudancas();if(!L.length)return[];const dia=L[0].data,foi=new Set(),o=[];for(const m of L){if(m.data!==dia||foi.has(m.nome))continue;foi.add(m.nome);if(!eloVisto(m.id))o.push(m)}return o};
// marca esta e as mais antigas do mesmo piloto (não voltam a aparecer como novidade)
const marcaAte=M=>{marcaElo(M.id);let achou=false;for(const m of mudancas()){if(m.id===M.id){achou=true;continue}if(achou&&m.nome===M.nome&&!eloVisto(m.id))marcaElo(m.id)}};
// deixa o 3D pronto de antemão (scripts e malha) quando há troca para mostrar: a cena abre sem espera
let quente=null;const esquenta=()=>quente??=temGL()?carrega3(true).then(prepara).catch(()=>{quente=null}):Promise.resolve();

// ───── HTML
const fraseKit=i=>{const f=fraseDe(i);return f?`<p class="ce-ekf">${e(f)}</p>`:''};
const escada=M=>`<span class="ce-esd" aria-hidden="true">${NOMES.map((_,i)=>`<i class="${i===M.para?'on':i===M.de?'de':''}" style="--c:${tomDe(i)}"></i>`).join('')}</span>`;
const corpo=M=>`<div class="ce-en" style="--ca:${M.cor[0]};--cb:${M.cor[1]}"><i class="ce-cr"></i><b class="T N" style="${cabe(M.nome,'(100cqw - 96px)',58,26)}"><span>${e(M.nome)}</span></b></div>
  <div class="ce-ea"><span>Era</span><b class="T">${e(M.deNome)}</b></div>
  <div class="ce-er"><span class="T ce-er1">${M.subiu?'Subiu para':'Caiu para'}</span><b class="T ce-er2" style="${cabe(M.paraNome,'(100cqw - 40px)',118,46)}">${e(M.paraNome)}</b>
    ${fraseKit(M.para)}<div class="ce-er3">${escada(M)}<span>${[M.titulo,M.dataTxt].filter(Boolean).map(e).join(' · ')}</span></div></div>`;
const palco2=M=>`<div class="ce-e2k">${kitImg(M.de,'ce-e2a')}${kitImg(M.para,'ce-e2n')}<i class="ce-e2l"></i></div><i class="ce-e2f"></i><div class="ce-e2x">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*53+7)%100};--d:${(i*37)%23};--c:${['#ffd500','#fff','#ffd500','#e8eaed','#111'][i%5]}"></i>`).join('')}</div>`;
const linha=M=>`<button class="ce-elr ${M.subiu?'su':'ca'}" data-a="ce-etoca" data-v="${e(M.id)}" style="--ca:${M.cor[0]};--cb:${M.cor[1]}"><span class="ce-elh">${eimg(M.de)}${ic('vai')}${eimg(M.para)}</span><span class="ce-elt"><b class="T N">${e(M.nome)}</b><small>${M.subiu?'Subiu para':'Caiu para'} <b>${e(M.paraNome)}</b>${M.titulo?' · '+e(M.titulo):''}</small></span>${eloVisto(M.id)?'':'<i class="ce-eln" title="Ainda não vista"></i>'}${ic('play')}</button>`;
const lista=L=>L.length?`<p class="ce-elk">${pl(L.length,'troca','trocas')} na temporada. Toque para rever.</p>${L.slice(0,40).map(linha).join('')}`:`<div class="ce-elv"><b class="T">Ninguém mudou de elo ainda</b><span>Quando alguém subir ou cair de elo, a troca do kit aparece aqui.</span></div>`;
function html(M,L,emLista){const ex=M?M.exemplo:L.some(m=>m.exemplo)||!!S.ex;
  return`<div class="ce-el ${M&&!M.subiu?'ca':'su'}${emLista?' lista':''}" data-e="ini" role="dialog" aria-label="${M?e(M.nome+' '+frase(M)):'Trocas de elo'}">
  <div class="ce-pal"><canvas class="ce-cv" aria-hidden="true"></canvas><div class="ce-e2d" aria-hidden="true">${M?palco2(M):''}</div></div><i class="ce-egr"></i>
  <header class="ce-top"><i class="ce-bar"><u></u></i><div class="ce-ti"><b class="T">Troca de elo</b><span class="ce-ese">${ex?'<i class="ex" title="Temporada de exemplo: dados simulados">exemplo</i>':''}</span></div><span class="ce-eq n"></span><button class="ce-pu" data-a="ce-epula">Pular ${ic('vai')}</button>${botaoAjuda('elo')}<button class="ib ce-x" data-a="fecha" aria-label="Fechar">${ic('x')}</button></header>
  <div class="ce-ec">${M?corpo(M):''}</div>
  <div class="ce-ef"><button class="bt a" data-a="ce-eprox"><span></span></button><button class="bt g" data-a="ce-elista">${ic('lista')}Todas as trocas</button></div>
  <div class="ce-elb">${lista(L)}</div>
  </div>`}

// ───── direção
const vivos=new WeakMap();let FILA=null;
function dirige(el,fila,ini,emLista,aquecer){const raiz=el.querySelector('.ce-el'),bar=raiz.querySelector('.ce-bar u'),calm=calmo();
  let k=0,M=fila[0]||aquecer||null,TT=M?TEMPOS(M.subiu):null,t=0,morto=false,raf=0,ult=0,P=null,cena=null,modo='',marcou=false,acabou=false,tProx=0,fixo=false,subindo=0,cv=raiz.querySelector('.ce-cv'),tocando=!emLista&&!!M,espera3=false,t2=0;
  const st={t0:Math.round(performance.now()),get M(){return M},get modo(){return modo},get cena(){return cena},get palco(){return P},get t(){return t},get passo(){return{t:raiz.dataset.e}},get fila(){return fila}};vivos.set(raiz,st);window.__cena=st;
  // vista = apareceu na tela. Marca na hora em que a troca começa a tocar (fechar no X, voltar ou pular no meio não a traz de volta na próxima abertura);
  // só a que nunca chegou a aparecer (as seguintes de uma fila fechada no meio) continua pendente. Nas rotas de foto paradas em 'ini' e 'troca' não marca.
  let marcada='';const marca=()=>{if(!M||marcada===M.id)return;marcada=M.id;marcou=true;try{marcaAte(M)}catch(er){console.error(er)}};
  const faixa=()=>{if(!cena)return;const H=raiz.clientHeight||1,tp=(raiz.querySelector('.ce-en')?.getBoundingClientRect().bottom||110)-raiz.getBoundingClientRect().top,er=raiz.querySelector('.ce-er'),bx=er?H-er.offsetTop:H*.36;cena.area((tp+8)/H,(bx+10)/H)};
  const botoes=()=>{const b=raiz.querySelector('[data-a=ce-eprox] span'),n=fila[k+1];b.textContent=n?`Próxima: ${n.nome}`:'Fechar';raiz.querySelector('.ce-eq').textContent=fila.length>1?`${k+1} de ${fila.length}`:''};
  const poeFase=()=>{const f=t<TT.T1?'ini':t<TT.T2+.1?'troca':'fim';if(raiz.dataset.e!==f){raiz.dataset.e=f;if(f==='fim')marca()}
    const fim=t>=TT.TF;if(fim!==acabou){acabou=fim;raiz.classList.toggle('acabou',fim);if(fim&&fila[k+1]&&!fixo&&!calm){clearTimeout(tProx);tProx=setTimeout(()=>{if(!morto&&acabou&&tocando)prox()},1700)}}
    bar.style.transform=`scaleX(${Math.min(1,t/TT.TF).toFixed(4)})`};
  // o relógio: no 3D quem chama é o laço do palco (para com a página escondida); no 2D, um laço próprio que acaba junto com a animação
  const avanca=dt=>{if(!tocando||!M)return;if(!fixo&&!calm&&!espera3)t+=dt;poeFase()};
  const quadro2=ts=>{raf=0;if(morto||modo!=='2d')return;const dt=Math.min(.1,ult?(ts-ult)/1000:0);ult=ts;avanca(dt);if(tocando&&!acabou&&!fixo&&!calm)raf=requestAnimationFrame(quadro2)};
  const toca2=()=>{if(!raf&&!morto&&modo==='2d'){ult=0;raf=requestAnimationFrame(quadro2)}};
  const poeModo=m=>{if(morto||modo===m)return;modo=m;raiz.classList.toggle('d3',m==='3d');raiz.classList.toggle('d2',m==='2d');espera3=false;if(m==='2d')toca2()};
  const cai2d=()=>{try{P?.mata()}catch(_){}P=null;cena=null;st.erro3d=st.erro3d||'contexto';modo='';poeModo('2d')};
  async function abre3(){const n=++subindo;try{if(!temGL())throw new Error('sem WebGL');const T3=await carrega3(true);if(morto||n!==subindo)return;await prepara();if(morto||n!==subindo)return;await folga();try{await document.fonts.load('italic 900 80px b-ec')}catch(_){}if(morto||n!==subindo||!M)return;
      cv=limpo(cv);P=palco(T3,cv,{perdeu:()=>{if(!morto&&modo!=='2d'){P=null;cena=null;cai2d()}}});cena=cenaElo(P,M,{calmo:calm});if(!await aquece(P,cena.cena,cena.camera,cena.texturas,()=>!morto&&n===subindo)){if(P&&P.vivo&&!morto&&n===subindo)cai2d();return}
      st.t3=Math.round(performance.now());faixa();
      // chegou a tempo: assume o palco; chegou tarde (o 2D já está contando): espera a próxima troca para entrar num corte
      if(modo==='2d'&&tocando&&t>.2&&!acabou&&!fixo){P.pausa(true);st.tarde=true}else if(tocando)liga3();else P.pausa(true)}
    catch(er){st.erro3d=String(er&&er.message||er);try{P?.mata()}catch(_){}P=null;cena=null;if(!morto){modo='';poeModo('2d')}}}
  const liga3=()=>{if(!P||!cena)return;st.tarde=false;cancelAnimationFrame(raf);raf=0;modo='';poeModo('3d');cena.troca(M);faixa();P.laco(dt=>{avanca(dt);cena.poe(t)});P.pausa(false);if(fixo||calm){P.um();P.pausa(true);[300,1100].forEach(ms=>setTimeout(()=>{if(!morto&&P&&(fixo||calm)){faixa();P.um()}},ms))}};
  // começa uma troca (a primeira, a próxima da fila ou uma escolhida na lista)
  function comeca(m,parado){M=m;TT=TEMPOS(M.subiu);t=parado!=null?parado:calm?TT.TF:0;acabou=false;clearTimeout(tProx);tocando=true;raiz.classList.remove('acabou','lista');raiz.classList.toggle('seco',parado!=null||calm);raiz.classList.toggle('ca',!M.subiu);raiz.classList.toggle('su',M.subiu);raiz.dataset.e='';raiz.setAttribute('aria-label',M.nome+' '+frase(M));
    raiz.querySelector('.ce-ec').innerHTML=corpo(M);raiz.querySelector('.ce-e2d').innerHTML=palco2(M);raiz.querySelector('.ce-ese').innerHTML=exM(M);botoes();if(parado==null)marca();
    if(P&&cena&&P.vivo){liga3()}else if(modo==='2d'){void raiz.offsetWidth;poeFase();toca2()}else{espera3=true;poeFase()}
    if(parado==null&&!calm)requestAnimationFrame(()=>raiz.classList.remove('seco'))}
  const prox=()=>{if(fila[k+1]){k++;comeca(fila[k])}};
  st.pula=()=>{if(!tocando||!M)return;if(!acabou){t=TT.TF;raiz.classList.add('seco');poeFase();if(modo==='3d'&&P)P.um();fixo=false}else if(fila[k+1])prox()};
  st.prox=()=>{if(fila[k+1])prox();else nave.fecha()};
  st.toca=m=>{fila=[m];k=0;fixo=false;comeca(m);if(!P&&!subindo)abre3();prazo()};
  st.lista=()=>{tocando=false;clearTimeout(tProx);P?.pausa(true);raiz.classList.add('lista');raiz.querySelector('.ce-elb').innerHTML=lista(mudancas());raiz.querySelector('.ce-elb').scrollTop=0};
  st.mata=()=>{if(morto)return;if(tocando&&M&&!fixo)marca();morto=true;subindo++;cancelAnimationFrame(raf);clearTimeout(tProx);clearTimeout(t2);ro?.disconnect();try{P?.mata()}catch(_){}P=null;cena=null;vivos.delete(raiz);if(window.__cena===st)window.__cena=null;if(marcou)setTimeout(()=>{try{nave.refaz()}catch(er){console.error(er)}},0)};
  // toque na cena pula (ou passa para a próxima)
  let p0=null;raiz.addEventListener('pointerdown',ev=>{p0=ev.target.closest('button,a,.ce-elb')?null:{x:ev.clientX,y:ev.clientY,t:performance.now()}});
  raiz.addEventListener('pointerup',ev=>{const q=p0;p0=null;if(q&&tocando&&performance.now()-q.t<400&&Math.hypot(ev.clientX-q.x,ev.clientY-q.y)<24)st.pula()});
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>{faixa();if(P&&(acabou||fixo||calm)&&modo==='3d')P.um()}):null;ro?.observe(raiz);
  // o 3D tem 1,5 s para chegar antes de a troca começar no 2D
  const prazo=()=>{clearTimeout(t2);if(!modo)t2=setTimeout(()=>{if(!modo&&!morto)poeModo('2d')},1500)};
  if(M&&tocando){const alvo={ini:1.3,troca:(TT.T1+TT.T2)/2,fim:TT.TF}[ini];if(alvo!=null)fixo=true;comeca(M,alvo!=null?alvo:undefined);abre3();prazo()}else if(M)abre3();
  return st}

acao('ce-epula',(_,b)=>vivos.get(b.closest('.ce-el'))?.pula());
acao('ce-eprox',(_,b)=>vivos.get(b.closest('.ce-el'))?.prox());
acao('ce-elista',(_,b)=>vivos.get(b.closest('.ce-el'))?.lista());
acao('ce-etoca',(v,b)=>{const m=mudanca(v);if(!m)return;const st=vivos.get(b.closest('.ce-el'));if(st)st.toca(m);else nave.ir('elo:'+m.id)});
// de fora da cena: toca uma lista de trocas, uma a uma (v = 'novas', o nome de um piloto ou o id de uma troca)
acao('ce-elos',v=>{const L=v==='novas'?novas():mudanca(v)?[mudanca(v)]:[];if(!L.length)return nave.ir('elo');FILA=L;nave.ir('elo:'+L[0].id)});

const PONTOS=['ini','troca','fim'];
const acha=a=>{if(!a.length)return[null,''];let pt='';if(PONTOS.includes(a[a.length-1])){pt=a[a.length-1];a=a.slice(0,-1)}const id=a.join(':');let M=null;if(id==='ultima'||id==='queda'){const L=mudancas();M=(id==='queda'?L.find(m=>!m.subiu):L.find(m=>m.subiu))||L[0]||null}else M=mudanca(id);return[M,pt,id]};
registra({rota:'elo',titulo:'Troca de elo',tipo:'cheia',
  monta(ctx){const[M,pt,id]=acha(ctx.args),L=mudancas();ctx.M=M;ctx.pt=pt;ctx.lista=!M;if(M&&FILA&&FILA[0]&&FILA[0].id===M.id){ctx.fila=FILA}else ctx.fila=M?[M]:[];FILA=null;return html(M,L,!M)},
  liga(el,ctx){const st=dirige(el,ctx.fila,ctx.pt,ctx.lista,ctx.lista?mudancas()[0]:null);return()=>st.mata()},
  entrada:{area:'pilotos',secao:'pilotos',curto:'Troca de elo',icone:temIc('capacete')?'capacete':'escudo',sub:'Quem subiu e quem caiu de elo, com o kit novo no piloto e no kart',ordem:24,dado:()=>{const n=novas().length;if(n)return pl(n,'nova','novas');const u=mudancas()[0];return u?`${u.nome}: ${u.paraNome}`.slice(0,18):'Ninguém mudou'}},
  fotos:['elo','elo:ultima:ini','elo:ultima:troca','elo:ultima:fim','elo:queda:fim','teste:elo','vazio:elo']});

// ───── fora da cena
// faixa no Início: as trocas ainda não vistas do último dia de corrida
encaixa('inicio:topo',()=>{const L=novas();if(!L.length)return'';setTimeout(esquenta,1800);const um=L.length===1?L[0]:null;
  return`<button class="ce-elf toc" data-a="ce-elos" data-v="novas" aria-label="${um?e(um.nome+' '+frase(um)):L.length+' pilotos mudaram de elo'}: ver a troca do kit"><span class="ce-elfh">${L.slice(0,4).map(m=>eimg(m.para)).join('')}</span><span class="ce-elft"><b class="T">${um?`<span class="N">${e(um.nome)}</span> ${e(frase(um))}`:`${L.length} pilotos mudaram de elo`}</b><small>Veja o kit novo${L.some(m=>m.exemplo)&&!S.ex?' (exemplo)':''}</small></span><i>${ic('play')}</i></button>`});
// ficha do piloto e tela de elos: rever
const bloco=(L,tit,todas)=>L.length?`<section class="bk esc ce-elp"><h2>${tit}</h2><div class="ce-ell">${L.map(linha).join('')}</div>${todas?`<button class="fio" data-ir="elo">Todas as trocas ${ic('vai')}</button>`:''}</section>`:'';
encaixa('piloto:fim',({p})=>{if(!p)return'';const L=mudancas().filter(m=>m.nome===p.name);return bloco(L.slice(0,3),'Trocas de elo',L.length>3)});
encaixa('elos:topo',()=>{const L=mudancas();return bloco(L.slice(0,4),'Quem mudou de elo',L.length>4)});

// ───── a minha troca toca sozinha: ao abrir o app…
// a minha troca MAIS NOVA, se eu ainda não vi (uma mais antiga nunca toca sozinha)
const minha=L=>{const m=S.eu?L.find(q=>q.nome===S.eu):null;return m&&!eloVisto(m.id)?m:null};
// logo depois do passeio da primeira vez (pacote guia, chave tour:7) não cai direto em outra tela cheia: a troca fica na faixa do Início e toca na próxima abertura
const passeou=()=>{try{return!!(S.N?.visto?.('tour:7')||opcao('gu.tour'))}catch(_){return false}},jaPasseou=passeou();
try{aoAbrir?.(async()=>{if(!jaPasseou&&passeou())return;const m=minha(mudancas());if(!m)return;try{await Promise.race([esquenta(),new Promise(ok=>setTimeout(ok,1200))])}catch(_){}if(S.eu!==m.nome||eloVisto(m.id))return;nave.ir('elo:'+m.id)})}catch(er){console.error(er)}
// …e logo depois de eu ver o pódio daquela bateria (chamado por podio.js quando o pódio fecha). Só se nada mais estiver aberto por cima.
export function depoisDoPodio(corridaId){let m=null;try{m=minha(mudancasDa(corridaId))}catch(er){console.error(er)}if(!m)return;esquenta();
  setTimeout(()=>{try{if(!S.vivo||(S.fora||document).querySelector('.cheia,.folha,.veu,.gav')||eloVisto(m.id))return;nave.ir('elo:'+m.id)}catch(er){console.error(er)}},520)}
