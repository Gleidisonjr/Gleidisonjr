// Kit do anunciante (só organizador): preço e vagas de cada cota, o contato, e a imagem pronta para vender cota (1080 x 1920, formato de celular).
// Rota 'kit'. Dados: NUCLEO.kit() / salvarKit (fonte.js). A imagem mostra o campeonato, o alcance contado no painel, o que cada cota dá e onde aparece
// (com a miniatura da pista 3D e do app), o preço (ou "a combinar") e o contato. Número de exemplo sai marcado como exemplo; nada é inventado.
import{registra,acao,tela,nave,S,e,ic,temIc,pl,mil,aviso}from'../base.js';
import{kit,salvarKit,podeSalvarKit,ano,regras}from'./fonte.js';
import{quadro,fontes,fitaExemplo,reais,arquivo,I,B,T,AM,PRETO,ASF,CINZA,COTA}from'./arte.js';

// ───── rascunho do formulário (texto como a pessoa digitou); sobrevive à remontagem e à recarga da página
let R=null,salvo='',aberta=null,ULT={k:'',c:null},fila=0;
const txP=v=>v==null||v===''?'':typeof v==='number'?(Number.isInteger(v)?String(v):v.toFixed(2).replace('.',',')):String(v);
const doKit=k=>({precos:Object.fromEntries(k.cotas.map(c=>[c.id,txP(c.preco)])),vagas:Object.fromEntries(k.cotas.map(c=>[c.id,c.vagas==null?'':String(c.vagas)])),contato:String(k.contato||''),etapas:k.etapas==null?'':String(k.etapas)});
const versao=()=>{try{return S.N?.versao?.('kit')?.versao||''}catch(_){return''}};
const guarda=()=>{try{sujo()?S.N?.rascunho?.gravar('kit',{d:R,at:Date.now(),base:versao()}):S.N?.rascunho?.apagar('kit')}catch(_){}};
const sujo=()=>!!R&&JSON.stringify(R)!==salvo;
function pega(k){const s=JSON.stringify(doKit(k));if(!R){R=JSON.parse(s);try{const r=S.N?.rascunho?.ler('kit');if(r&&r.d&&r.base===versao()&&Date.now()-r.at<6048e5&&k.cotas.every(c=>typeof r.d.precos?.[c.id]==='string'&&typeof r.d.vagas?.[c.id]==='string'))R={precos:{...r.d.precos},vagas:{...r.d.vagas},contato:String(r.d.contato||''),etapas:String(r.d.etapas??JSON.parse(s).etapas)}}catch(_){}}
  else if(JSON.stringify(R)===salvo)R=JSON.parse(s); // sem mudança minha: acompanha o que está salvo (outro aparelho pode ter mexido)
  k.cotas.forEach(c=>{R.precos[c.id]??='';R.vagas[c.id]??=''});salvo=s}
// o que a pessoa digitou, do jeito que o núcleo entende: número, null (vazio) ou NaN (não é valor)
const valor=s=>{s=String(s??'').replace(/^\s*R\$\s*/i,'').replace(/\s/g,'');if(!s)return null;const v=/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)||/^\d+(,\d{1,2})?$/.test(s)?+s.replace(/\./g,'').replace(',','.'):/^\d+\.\d{1,2}$/.test(s)?+s:NaN;return v>=0&&v<1e6?(v||null):NaN};
const vaga=s=>{s=String(s??'').trim();if(!s)return null;return/^\d{1,2}$/.test(s)?+s:NaN};
// o kit como a imagem vai mostrar: o salvo com o rascunho por cima (valor que não dá para ler fica como "a combinar")
const etapa=s=>{s=String(s??'').trim();if(!s)return null;return/^\d{1,2}$/.test(s)&&+s>=1&&+s<=60?+s:NaN};
// o plano do ano com o que está digitado, na mesma conta do núcleo (em branco: uma etapa por mês, 12); valor que não dá para ler deixa como está salvo
function plano(k){const v=etapa(R.etapas),g=k.grupo||{};if(Number.isNaN(v)||v===(k.etapas??null))return g;const E=regras().etapas||24,n=v??12;
  return{...g,etapasNoAno:Math.max(g.etapasCorridas||0,n),bateriasPrevistas:Math.max(g.bateriasCorridas||0,v==null?E:n*Math.max(1,Math.round(E/12)))}}
const comRascunho=k=>({...k,grupo:plano(k),contato:R.contato.trim(),cotas:k.cotas.map(c=>{const p=valor(R.precos[c.id]),v=vaga(R.vagas[c.id]);return{...c,preco:Number.isNaN(p)?null:p,vagas:Number.isNaN(v)?null:v}})});
const reaisDe=c=>c.ocupadas.filter(a=>a&&!a.exemplo).length;
// vagas: quantas sobram (conta só placa de verdade)
const vagasTx=c=>{if(c.vagas==null)return'';const l=Math.max(0,c.vagas-reaisDe(c));return!l?'sem vaga no momento':l===c.vagas?pl(l,'vaga','vagas'):`${l} de ${c.vagas} vagas livres`};

// ───── miniaturas de onde a marca aparece (a marca é sempre o amarelo)
// pista 3D: a noite, a mureta com as placas baixas (ouro 3 módulos, prata 2, bronze 1) e, no ouro, o outdoor
function miniPista(P,X,Y,W,H,n){const{x,ret,t,cabe}=P;ret('#0e1116',X,Y,W,H);ret('#17241b',X,Y+H*.56,W,H*.16);ret('#3a3e46',X,Y+H*.72,W,H*.28);
  for(let i=0;i*16<W;i++)ret(i%2?'#fff':'#c9101a',X+i*16,Y+H*.69,Math.min(16,W-i*16),H*.05);x.fillStyle='#ffffff26';for(let i=0;i<4;i++)x.fillRect(X+18+i*W*.26,Y+H*.855,W*.13,3);
  const mw=(W-16)/4,my=Y+H*.47,mh=H*.2;ret(AM,X+10,my,n*mw-4,mh);for(let i=n;i<4;i++)ret('#2a2d33',X+8+i*mw+2,my,mw-4,mh);
  if(n>=2){const w=n*mw-20;t('SUA MARCA',X+8+n*mw/2,my+mh*.5+cabe('SUA MARCA',I,mh*.78,w)*.33,I(cabe('SUA MARCA',I,mh*.78,w)),'#000','center')}
  if(n>=3){const ow=W*.46,oh=H*.3,ox=X+W*.5,oy=Y+H*.07;ret('#5d646e',ox+ow*.22,oy+oh,5,my-oy-oh);ret('#5d646e',ox+ow*.78-5,oy+oh,5,my-oy-oh);ret(AM,ox,oy,ow,oh);const f=cabe('SUA MARCA',I,oh*.66,ow-16);t('SUA MARCA',ox+ow/2,oy+oh*.5+f*.33,I(f),'#000','center')}
  x.strokeStyle='#ffffff30';x.lineWidth=2;x.strokeRect(X+1,Y+1,W-2,H-2)}
// app: o celular com a faixa "Apoio" do Início (ouro vem primeiro; prata, depois) ou a tela de patrocinadores (bronze). O app em si vai em cinza: amarelo, só a marca
function miniApp(P,X,Y,W,H,n){const{x,ret,tarja}=P;x.fillStyle='#000';x.beginPath();x.roundRect?x.roundRect(X,Y,W,H,12):x.rect(X,Y,W,H);x.fill();x.strokeStyle='#5d646e';x.lineWidth=2.5;x.stroke();const sx=X+6,sy=Y+10,sw=W-12,sh=H-20;
  if(n>=2){ret('#3a3e46',sx,sy,sw,sh*.4);ret('#fff',sx+6,sy+8,sw*.5,6);ret('#fff',sx+6,sy+20,sw*.34,14);ret('#15171b',sx,sy+sh*.4,sw,sh*.6);
    const fy=sy+sh*.47,fh=sh*.17;ret('#000',sx,fy,sw,fh);tarja('#fff',sx,fy,sw*.3,fh,false,true);const pw=(sw*.7-10)/2;tarja(n>=3?AM:'#5d646e',sx+sw*.3+3,fy+3,pw,fh-6);tarja(n>=3?'#5d646e':AM,sx+sw*.3+6+pw,fy+3,pw,fh-6);
    ret('#2a2d33',sx+6,fy+fh+8,sw-12,sh*.1);ret('#2a2d33',sx+6,fy+fh+12+sh*.1,sw-12,sh*.1)}
  else{ret('#15171b',sx,sy,sw,sh);ret('#fff',sx+6,sy+10,sw*.6,7);const rh=sh*.17;['#5d646e','#5d646e',AM].forEach((c,i)=>ret(c,sx+6,sy+28+i*(rh+5),sw-12,rh))}}

// ───── a imagem de venda
export async function imagemKit(k){await fontes();const P=quadro(1080,1920),{x,t,cabe,pol,ret,tarja,rot,mede}=P,g=k.grupo||{},a=k.alcance||{},ex=!!(k.exemplo||a.exemplo),an=ano();
  ret(PRETO,0,0,1080,1920);pol(AM,[0,0],[1080,0],[1080,304],[0,366]);pol('#f4ca00',[700,0],[1080,0],[1080,304],[628,330]);
  tarja('#000',0,60,mede('KIT DO ANUNCIANTE',T(25,800))*1.1+120,58,false,true);rot('Kit do anunciante',56,99,25,AM);
  t('Sua marca no',50,216,I(124),'#000');const l2='campeonato de kart';t(l2,50,318,I(cabe(l2,I,124,960)),'#000');
  // o campeonato
  // o número grande é o plano do ano (regra do campeonato); embaixo, o que já foi corrido (fato). Um nunca desmente o outro: corrido só aparece se couber no plano
  const feito=(c,de)=>!(c>0)||!(de>0)||c>de?'':c===de?'todas já corridas':`${mil(c)} já ${c===1?'corrida':'corridas'}`;
  let y=424;rot('O campeonato'+(an?' em '+an:''),56,y,24,CINZA);
  [[g.pilotos,g.pilotos===1?'piloto':'pilotos',''],[g.etapasNoAno,g.etapasNoAno===1?'etapa no ano':'etapas no ano',feito(g.etapasCorridas,g.etapasNoAno)],[g.bateriasPrevistas,g.bateriasPrevistas===1?'bateria no ano':'baterias no ano',feito(g.bateriasCorridas,g.bateriasPrevistas)]].filter(q=>q[0]>0)
    .forEach((q,i)=>{const X=56+i*330;t(mil(q[0]),X,y+102,B(108),i?'#fff':AM);t(q[1],X+4,y+138,T(30,600),CINZA);if(q[2])t(q[2],X+4,y+172,T(25,500),'#9aa1ab')});
  // quem vê as placas (o que o painel contou nos últimos 30 dias)
  y=636;rot('Quem vê as placas, últimos '+(a.dias||30)+' dias',56,y,24,CINZA);
  if(a.visoes>0||a.pessoas>0)[[a.pessoas,a.pessoas===1?'pessoa viu':'pessoas viram'],[a.visoes,a.visoes===1?'visão':'visões'],[a.toques,a.toques===1?'toque na placa':'toques nas placas']].forEach((q,i)=>{const X=56+i*330;t(mil(q[0]||0),X,y+112,B(118),'#fff');t(q[1],X+4,y+152,T(30,600),CINZA)});
  else{t('A contagem começa com a primeira placa no ar.',56,y+84,T(36,600),'#fff');t('O app conta cada vez que a placa aparece e cada toque nela.',56,y+132,T(28,500),CINZA)}
  // as cotas: o que cada uma dá, onde aparece, quanto custa
  y=850;rot('As cotas',56,y,24,CINZA);tarja(AM,1024-mede('em amarelo, onde a sua marca aparece',T(23,600))-34,y-17,22,18);t('em amarelo, onde a sua marca aparece',1024,y,T(23,600),CINZA,'right');
  // cada cota ocupa o que o texto dela pede: as linhas quebram entre palavras antes do desenho (nunca por baixo dele) e a sobra de altura é dividida.
  // Se um dia o texto crescer demais, a letra diminui até as três caberem na área
  const Q=(k.cotas||[]).slice(0,3),TW=462,AREA=900-14*Q.length,monta1=f=>Q.map(c=>{const L=(c.onde||[]).slice(0,4).map(o=>{const l=P.quebra(o,T(f,600),TW),u=l.length-1;if(u&&!/ /.test(l[u])){const w=l[u-1].split(' ');if(w.length>2){l[u]=w.pop()+' '+l[u];l[u-1]=w.join(' ')}}return l});return{L,h:Math.max(246,104+L.reduce((a,l)=>a+l.length*f*1.16+f*.3,0)+14)}});
  let f=29,M=monta1(f);const soma=()=>M.reduce((a,m)=>a+m.h,0);while(soma()>AREA&&f>18)M=monta1(--f);const sobra=Math.max(0,(AREA-soma())/Math.max(1,Q.length));
  let yc=872;Q.forEach((c,i)=>{const X=56,W=968,H=M[i].h+sobra,n=c.id==='ouro'?3:c.id==='prata'?2:1,nm='Cota '+String(c.nome||c.id).toLowerCase();
    ret(ASF,X,yc,W,H);ret(COTA[c.id]||'#8c939d',X,yc,14,H);t(nm,X+40,yc+76,I(68),'#fff');
    if(c.preco)t(reais(c.preco),X+W-28,yc+76,B(72),AM,'right');else t('a combinar',X+W-28,yc+72,I(52),'#fff','right');
    const vt=vagasTx(c);if(vt)t(vt,X+40+mede(nm,I(68))+24,yc+72,T(25,600),CINZA);
    let yy=yc+104+f*.86;M[i].L.forEach(l=>{tarja(AM,X+40,yy-f*.5,16,7);l.forEach(z=>{t(z,X+68,yy,T(cabe(z,q=>T(q,600),f,TW),600),'#fff');yy+=f*1.16});yy+=f*.3});
    const mh=Math.min(150,H-138),my=yc+100+(H-100-mh-30)/2,ax=X+W-28-104,px=ax-18-262;miniPista(P,px,my,262,mh,n);miniApp(P,ax,my,104,mh,n);t('na pista 3D',px,my+mh+22,T(20,600),CINZA);t('no app',ax,my+mh+22,T(20,600),CINZA);yc+=H+14});
  // contato e de onde vêm os números
  ret(AM,0,1786,1080,92);const ct=k.contato?'Para anunciar: '+k.contato:'Para anunciar, fale com quem organiza o campeonato';t(ct,56,1850,I(cabe(ct,I,60,968)),'#000');
  t(ex?'Exemplo: números simulados, só para mostrar como fica.':a.visoes>0||a.pessoas>0?'Números contados no próprio app do campeonato.':'Campeonato de kart entre amigos.',56,1904,T(24,500),'#8c939d');
  if(ex)fitaExemplo(P,1080);return P.c}

// ───── tela
const chave=k=>JSON.stringify([k.exemplo,k.grupo,k.alcance,k.contato,k.cotas.map(c=>[c.id,c.nome,c.preco,c.vagas,c.onde,reaisDe(c)])]);
function desenha(el){const box=el.querySelector('.nv-ktc');if(!box)return;const k=comRascunho(kit()),ch=chave(k),vez=++fila;if(ULT.k===ch&&ULT.c){if(ULT.c.parentNode!==box)box.replaceChildren(ULT.c);return}
  imagemKit(k).then(cv=>{if(vez!==fila)return;ULT={k:ch,c:cv};if(box.isConnected)box.replaceChildren(cv)}).catch(er=>{console.error(er);if(box.isConnected&&!box.querySelector('canvas'))box.innerHTML='<span class="nv-kze">Não consegui montar a imagem agora.</span>'})}
function monta(){const T0='Kit do anunciante';
  if(!S.org)return tela(T0,`<div class="nv-cedo"><h1 class="T">Só para quem organiza</h1><p>O kit para vender cota fica com o organizador do campeonato.</p><button class="bt" data-ir="patros">${ic('megafone')}Ver os patrocinadores</button><div class="carro kart" data-vi><img src="car/0.webp" alt=""></div></div>`,{fundo:'am'});
  const k=kit();pega(k);const a=k.alcance||{},ex=!!(k.exemplo||a.exemplo),pode=podeSalvarKit();
  return tela(T0,`<section class="tit am nv-kth" data-vi><h1 class="T">Kit do anunciante</h1><p class="s">Preencha o que souber. A imagem para vender cota sai pronta embaixo.</p></section>
  <section class="bk br frm nv-ktf"><h2>Cotas</h2><p class="s">Preço em branco sai como "a combinar". Vagas em branco não aparecem.</p>
  ${k.cotas.map(c=>{const n=reaisDe(c);return`<div class="nv-ktq" role="group" aria-label="Cota ${e(c.nome)}" style="--cc:${COTA[c.id]||'#8c939d'}"><div><i class="nv-cota">${e(c.nome)}</i><span class="s">${n?pl(n,'placa no ar','placas no ar'):'nenhuma placa no ar'}</span></div>
    <div class="cps"><label>Preço (R$)<input data-k="precos" data-c="${e(c.id)}" inputmode="decimal" autocomplete="off" maxlength="12" placeholder="a combinar" value="${e(R.precos[c.id])}"><small class="er" data-er="precos-${e(c.id)}"></small></label><label>Vagas<input data-k="vagas" data-c="${e(c.id)}" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="sem limite" value="${e(R.vagas[c.id])}"><small class="er" data-er="vagas-${e(c.id)}"></small></label></div></div>`}).join('')}
  <label class="nv-ktl">Etapas no ano<input data-k="etapas" inputmode="numeric" autocomplete="off" maxlength="2" placeholder="12, uma por mês" value="${e(R.etapas)}"><small class="er" data-er="etapas"></small></label>
  <label class="nv-ktl nv-kt2">Contato para anunciar<input data-k="contato" autocomplete="off" maxlength="80" placeholder="Nome e telefone" value="${e(R.contato)}"></label>
  <p class="er nv-kte" data-er="kit" role="alert"></p><button class="bt c nv-larga" data-a="nv-ktsalva"${pode?'':' disabled'}>${ic('ok')}Salvar</button>${pode?'':'<p class="s" style="margin-top:8px">O salvamento do kit ainda não está no ar. A imagem já sai com o que você digitar.</p>'}</section>
  <section class="nv-kzp nv-ktp"><h2 class="T">Imagem de venda</h2><p class="nv-kzn">${ex?`Sai marcada como exemplo enquanto ${k.exemplo?'a temporada for a de exemplo':'os números do painel forem de exemplo'}. Com os dados de verdade, a marca some.`:'Ela se refaz enquanto você digita. O alcance é o que o painel contou nos últimos 30 dias.'}</p>
  <div class="nv-kzc nv-ktc" role="img" aria-label="Imagem de venda de cotas: o campeonato, o alcance das placas, as cotas ouro, prata e bronze com preço, e o contato"><span class="nv-kze">Montando a imagem…</span></div>
  <button class="bt a nv-larga" data-a="nv-ktmanda">${ic('baixa')}Salvar ou mandar</button></section>
  <section class="bk esc"><div class="nv-lk" style="margin-top:0"><button data-ir="anunciante">${ic('barras')}<span>Painel do anunciante<span>De onde vêm os números do alcance</span></span>${ic('vai')}</button><button data-ir="anuncios">${ic('lapis')}<span>Editar anúncios<span>Cadastrar quem fechou cota</span></span>${ic('vai')}</button></div></section>`,{fundo:'cz',selo:false})}
const erro=(el,onde,tx)=>{const s=el.querySelector(`[data-er="${onde}"]`);if(s){s.textContent=tx||'';s.className='er'+(tx?' on':'')+(onde==='kit'?' nv-kte':'')}};
// confere o que foi digitado, campo a campo; devolve true se dá para salvar
function confere(el){let ok=true;const k=kit();k.cotas.forEach(c=>{const p=Number.isNaN(valor(R.precos[c.id])),v=vaga(R.vagas[c.id]),vr=Number.isNaN(v)||v>12;erro(el,'precos-'+c.id,p?'Só o valor, como 150 ou 150,50.':'');erro(el,'vagas-'+c.id,vr?'De 0 a 12.':'');if(p||vr)ok=false});const et=Number.isNaN(etapa(R.etapas));erro(el,'etapas',et?'De 1 a 60 etapas.':'');return ok&&!et}
function liga(el,ctx){const eu={ctx,el};aberta=eu;if(!el.querySelector('.nv-ktc'))return()=>{if(aberta===eu)aberta=null};let tm=0;desenha(el);
  el.addEventListener('input',ev=>{const d=ev.target.dataset;if(!d?.k||!R)return;if(d.k==='contato'||d.k==='etapas')R[d.k]=ev.target.value;else R[d.k][d.c]=ev.target.value;guarda();erro(el,'kit','');confere(el);clearTimeout(tm);tm=setTimeout(()=>el.isConnected&&desenha(el),450)});
  return()=>{clearTimeout(tm);if(aberta===eu)aberta=null}}
let ocupado=false;
async function salva(el,b,quieto){if(!sujo())return true;if(!confere(el)){aviso('Confira os campos marcados.',1);return false}
  const o={precos:{},vagas:{},contato:R.contato.trim(),etapas:R.etapas.trim()};for(const id in R.precos){o.precos[id]=R.precos[id].trim();o.vagas[id]=R.vagas[id].trim()}
  try{const k=await salvarKit(o);if(k&&Array.isArray(k.cotas)){R=doKit(k);salvo=JSON.stringify(R)}else salvo=JSON.stringify(R);guarda();erro(el,'kit','');if(!quieto)aviso('Kit salvo.');return true}
  catch(er){erro(el,'kit',er?.message||'Não salvou. Tente de novo.');aviso(er?.message||'Não salvou. Tente de novo.',1);return false}}
acao('nv-ktsalva',async(_,b)=>{const a=aberta;if(!a||ocupado)return;if(!sujo())return aviso('Já está salvo.');ocupado=true;b.disabled=true;await salva(a.el,b);b.disabled=false;ocupado=false;if(a.el.isConnected)desenha(a.el)});
// mandar: salva antes o que mudou (para a imagem e o app dizerem a mesma coisa) e abre a folha da imagem
acao('nv-ktmanda',async(_,b)=>{const a=aberta;if(!a||ocupado)return;ocupado=true;b.disabled=true;
  try{if(podeSalvarKit()&&sujo()&&!(await salva(a.el,b,true)))return;const k=comRascunho(kit()),ch=chave(k),cv=ULT.k===ch&&ULT.c?ULT.c:await imagemKit(k);await nave.card(cv,`kit-do-anunciante${ano()?'-'+arquivo(ano()):''}.jpg`)}
  catch(er){console.error(er);aviso('Não consegui montar a imagem agora.',1)}finally{b.disabled=false;ocupado=false}});
registra({rota:'kit',titulo:'Kit do anunciante',tipo:'tela',forma:true,monta,liga,
  entrada:{area:'clube',secao:'grupo',curto:'Kit',icone:temIc?.('maleta')?'maleta':'megafone',sub:'A imagem pronta para vender cota',ordem:41,so:'organizador'},
  fotos:['org:kit','kit']});
