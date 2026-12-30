// Pista 3D embutida: só carrega quando abre, conversa por postMessage e é descarregada ao sair (libera a memória do 3D).
// Quando a pista avisa que apareceu (kart:visivel), conta uma visão de cada anúncio enviado às placas.
// Pista nova (rodada 6), tudo opcional: o app manda em kart:dados também `eu` (quem está no aparelho) e `hud` (a versão de painel guardada); a pista pode mandar
// kart:progresso {p,texto} (etapa da carga em palavras), kart:abrir {rota} (fecha a pista e abre a rota no app) e kart:opcao {chave,valor} (o app guarda em pista.<chave>).
// A pista antiga não manda nem lê nada disso e segue igual.
import{S,ic,calmo,opcao,setOpcao,nave,REG}from'./base.js';import{DONO,skinDono}from'./cena/dono.js'; // skin exclusiva do dono: só ele a veste na pista
// rotas que a pista pode pedir para abrir: as telas base e o que estiver registrado (nunca a própria pista)
const ABRIVEL=new Set(['inicio','ranking','etapas','etapa','resumo','piloto','conquistas','conquista','ganhas','card','elos','carreira','numeros','regras']);
const rotaOk=r=>{if(typeof r!=='string'||r.length>80||!/^[a-z]+(:[^\s<>"'`]*)?$/i.test(r))return false;const t=r.split(':')[0];return t!=='pista'&&(ABRIVEL.has(t)||!!REG.r[t])};
// o aparelho consegue abrir um contexto 3D agora? (testa e solta na hora, para não gastar um contexto)
const temGL=()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl')||c.getContext('experimental-webgl');if(!g)return false;try{g.getExtension('WEBGL_lose_context')?.loseContext()}catch(_){}return true}catch(_){return false}};
export function abrePista(id,fecha){const el=document.createElement('div'),N=S.N;el.className='pst';el.setAttribute('role','dialog');el.setAttribute('aria-label','Pista 3D');
  el.innerHTML=`<div class="capa"><div class="f"></div><div class="tx"><b class="T">Pista 3D</b><p role="status">Montando o kartódromo…</p><div class="prog"><i></i></div></div></div><button class="ib sai" data-a="fecha" aria-label="Voltar ao app">${ic('volta')}</button>`;
  const capa=el.firstElementChild;
  if(!temGL()){el.classList.add('sgl');capa.querySelector('.tx').innerHTML=`<b class="T">Pista 3D</b><p role="alert">Este aparelho não conseguiu abrir o 3D agora. Feche outros apps e tente de novo.</p><button class="bt a" data-a="fecha">${ic('volta')}Voltar</button>`;el.mata=()=>{};return el}
  const bar=capa.querySelector('.prog i'),st=capa.querySelector('p'),fr=document.createElement('iframe');let pronta=false,vivo=true,t1,t2,ads=[],contou=false,falou=false;
  const vai=(k,ms)=>{bar.style.transition=`transform ${calmo()?0:ms}ms cubic-bezier(.2,.7,.3,1)`;bar.style.transform=`scaleX(${k})`};
  const manda=()=>{let d={};try{d=N.paraPista(id||undefined,S.temp||undefined)||{}}catch(er){console.error(er)}ads=Array.isArray(d.anuncios)?d.anuncios:[];const x={};try{if(S.eu)x.eu=String(S.eu);const h=opcao('pista.hud');if(h!=null&&h!=='')x.hud=String(h)}catch(_){}x.skindono=skinDono();x.dono=DONO;try{fr.contentWindow.postMessage({...d,...x,tipo:'kart:dados'},'*')}catch(er){console.error(er)}};
  const abre=()=>{if(pronta||!vivo)return;pronta=true;clearTimeout(t1);clearTimeout(t2);vai(1,260);el.classList.add('ok');setTimeout(()=>capa.remove(),calmo()?0:520)};
  const ouve=ev=>{if(ev.source!==fr.contentWindow)return;const d=ev.data||{};if(d.tipo==='kart:pronta'){manda();if(d.semVoltar)el.classList.add('semsinal');clearTimeout(t2);t2=setTimeout(abre,9000);vai(.92,6000)}else if(d.tipo==='kart:visivel'){abre();if(!contou){contou=true;ads.forEach(a=>{try{if(a&&a.id!=null)N.anuncioVisto?.(a.id,'pista')}catch(_){}})}}else if(d.tipo==='kart:progresso'&&!pronta){vai(Math.max(.1,Math.min(.95,+d.p||0)),300);if(d.texto){falou=true;st.textContent=String(d.texto).slice(0,60)}}else if(d.tipo==='kart:sair')fecha()
    else if(d.tipo==='kart:abrir'){if(rotaOk(d.rota)){const r=d.rota;fecha();setTimeout(()=>{try{nave.ir(r)}catch(er){console.error(er)}},80)}} // fecha a pista (solta o 3D dela) e só então abre a rota pedida, ex.: podio:<id>
    else if(d.tipo==='kart:opcao'){const k=typeof d.chave==='string'?d.chave:'',v=d.valor;if(/^[a-z][a-z0-9_]{0,23}$/i.test(k)&&(v==null||typeof v==='boolean'||typeof v==='number'&&isFinite(v)||typeof v==='string'&&v.length<=40))setOpcao('pista.'+k,v)}};
  window.addEventListener('message',ouve);
  fr.title='Pista 3D do kartódromo';fr.setAttribute('allow','fullscreen; gyroscope; accelerometer');fr.src='pista/index.html#embutida';
  fr.onload=()=>{if(pronta||!vivo)return;vai(.9,9000);t2=setTimeout(()=>{if(!pronta){manda();abre();el.classList.add('semsinal')}},15000)}; // pista antiga que não avisa: abre assim mesmo e mantém o meu botão de voltar
  fr.onerror=()=>{st.textContent='Não consegui carregar a pista. Volte e tente de novo.'};
  requestAnimationFrame(()=>{vai(.55,5000);el.insertBefore(fr,capa)});
  t1=setTimeout(()=>{if(!pronta&&!falou)st.textContent='Ainda carregando. No celular a primeira vez demora um pouco.'},8000); // se a pista já diz a etapa em palavras, a frase é dela
  el.mata=()=>{vivo=false;clearTimeout(t1);clearTimeout(t2);window.removeEventListener('message',ouve);fr.onload=null;try{fr.src='about:blank'}catch(_){}fr.remove()};return el}
