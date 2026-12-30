// Leitura das malhas compactadas de window.KART3D2 (pista/kart3d.js). É o mesmo decodificador de pista/m_kart.js
// (MALHA, INDICES, NUM, LEITOR, le), copiado sem mudança de lógica para as cenas não precisarem carregar a pista inteira.
// le(bytes, rig, tam) → {p Int16×4 (÷8000 = metros), s Uint8×4 (material, oclusão), n Int16×2 (normal octaédrica ÷511), u Int16×2 (uv ÷2048), j Uint8×4 (ossos), w Uint8×4 (pesos ÷32), i Uint16 (triângulos)}
// Tudo mora dentro de uma função só (FAZ) para poder rodar igualzinho fora da linha principal: FONTE é o texto dela, usado por malha.js para montar o ajudante.
/* eslint-disable */
const FAZ=()=>{
const MALHA=(c,m,rig)=>{const L=!m,cx=n=>c.ctx(n),r=L?m={}:m;
 const nt=r.nt=c.cru(r.nt),nv=r.nv=c.cru(r.nv),np=r.np=c.cru(r.np);
 if(L){r.F=new Uint16Array(nt*3);r.V=new Uint16Array(nv);r.P=new Int16Array(np*3);r.N=new Int16Array(nv*2);r.U=new Int16Array(nv*2);r.S=new Uint8Array(nv);r.A=new Uint8Array(nv);r.J=new Uint8Array(nv*4);r.W=new Uint8Array(nv*4)}
 const{F,V,P,N,U,S,A,J,W}=r,E=new Int32Array(192),pf=new Uint16Array(16),prim=new Int32Array(np).fill(-1),prox=new Int32Array(nv).fill(-1);let ne=0,nf=0,hp=0,hv=0,ult=-1;
 const cE=cx(64),cN=cx(8),cD=cx(1024),cF=cx(16),cQ=cx(4),cW=cx(64),cPb=[0,1,2].map(()=>cx(1024)),cPs=cx(4),cS=cx(64),cSf=cx(4),cU=cx(1024),cX=cx(16),cA=cx(1024),cJ=cx(4),cJj=cx(256),cJw=cx(512),cNn=cx(1024),T=[0,0,0],O=[0,0,0];
 // posição x de um canto; pr = [a,b,c] aresta e vértice oposto (paralelogramo) ou null
 const pos=(x,g,a,b,o)=>{if(c.bit(cN,g,x===hp?1:0)){x=hp++;let e=0;for(let k=0;k<3;k++){const q=a<0?(ult<0?0:P[ult*3+k]):P[a*3+k]+P[b*3+k]-P[o*3+k],d=c.num(cPb[k],e,P[x*3+k]-q);if(L)P[x*3+k]=q+d;e=Math.min(7,32-Math.clz32(Math.abs(d)))}}
  else{let i=-1;if(!L)for(let k=0;k<Math.min(16,nf);k++)if(pf[(nf-1-k)&15]===x){i=k;break}
   if(c.bit(cQ,0,i>=0?1:0)){i=c.arv(cF,0,4,i);x=pf[(nf-1-i)&15]}else x=hp-1-c.num(cD,0,hp-1-x)}
  pf[nf++&15]=x;ult=x;return x};
 // vértice (canto) na posição p: um dos já criados ali ou um novo, previsto pelos vizinhos a, b e pelo oposto o
 const vert=(v,p,a,b,o)=>{let k=0,q=prim[p],n=0;const novo=v===hv;if(q>=0){let g=0;for(;;){const f=c.bit(cW,Math.min(g,7)*2+(prox[q]<0?1:0),!L&&q===v?1:0);if(f)return q;g++;if(prox[q]<0)break;q=prox[q]}k=1;q=prim[p]}else q=a;
  v=hv++;prox[v]=prim[p];prim[p]=v;V[v]=p;
  let s=q<0?0:S[q];const ig=c.bit(cSf,k,S[v]===s?1:0);if(!ig)s=c.arv(cS,0,5,S[v]);if(L)S[v]=s;const v2=v*2,v4=v*4;
  const pa=q>=0?A[q]:16,da=c.num(cA,k,A[v]-pa);if(L)A[v]=pa+da;
  // uv: macacão, pneu e adesivos guardam de verdade; plástico, banco, luva e gola são projeção de caixa (só o eixo); o resto não usa
  if(s===9||s===6||s===31){const g=q>=0&&S[q]===s,pl=!k&&g&&b>=0&&S[b]===s&&S[o]===s;for(let i=0;i<2;i++){const e=pl?U[a*2+i]+U[b*2+i]-U[o*2+i]:g?U[q*2+i]:0,d=c.num(cU,i*2+(pl?0:1),U[v2+i]-e);if(L)U[v2+i]=e+d}}
  else if(s===2||s===3||s===10||s===12){const e=q>=0&&S[q]===s?U[q*2]:3,d=c.arv(cX,(e&3)*4,2,U[v2]);if(L)U[v2]=d}
  if(rig){let e=q>=0?1:0;if(e&&!L)for(let i=0;i<4;i++)if(J[v4+i]!==J[q*4+i]||W[v4+i]!==W[q*4+i])e=0;e=c.bit(cJ,k,e);if(e){if(L)for(let i=0;i<4;i++){J[v4+i]=J[q*4+i];W[v4+i]=W[q*4+i]}}
   else{let t=32;for(let i=0;i<4;i++){J[v4+i]=c.arv(cJj,(q>=0?J[q*4+i]&7:0)*32,5,J[v4+i]);W[v4+i]=i===3?t:c.arv(cJw,(i+(q>=0&&J[q*4+i]===J[v4+i]?0:3))*64,6,W[v4+i]);t-=W[v4+i];if(!t){if(L)for(let l=i+1;l<4;l++)J[v4+l]=W[v4+l]=0;break}}}}
  return v};
 const pE=(a,b,o)=>{const i=(ne++%32)*6;E[i]=a;E[i+1]=b;E[i+2]=o};
 for(let t=0;t<nt;t++){let i=32;const f=t*3;
  if(!L){for(let k=0;k<Math.min(32,ne)&&i===32;k++){const j=((ne-1-k)%32)*6;for(let g=0;g<3;g++){const x=V[F[f+g]],y=V[F[f+(g+1)%3]];if(E[j]>=0&&V[E[j]]===y&&V[E[j+1]]===x){const a=F[f+g],b=F[f+(g+1)%3],d=F[f+(g+2)%3];F[f]=a;F[f+1]=b;F[f+2]=d;i=k;break}}}}
  if(!c.bit(cN,2,i<32?1:0)){for(let k=0;k<3;k++){const p=T[k]=pos(L?0:V[F[f+k]],k?1:0,-1),u=k?O[k-1]:hv?hv-1:-1;O[k]=F[f+k]=vert(F[f+k],p,u,-1,-1)}pE(O[0],O[1],O[2]);pE(O[1],O[2],O[0]);pE(O[2],O[0],O[1])}
  else{i=c.arv(cE,0,5,i);const j=((ne-1-i)%32)*6,b0=E[j],a0=E[j+1],o0=E[j+2],pa=V[a0],pb=V[b0];E[j]=E[j];
   const a=vert(L?-2:F[f],pa,-1,-1,-1),b=vert(L?-2:F[f+1],pb,-1,-1,-1),x=pos(L?0:V[F[f+2]],3,pa,pb,V[o0]),d=vert(L?-2:F[f+2],x,a,b,o0);if(L){F[f]=a;F[f+1]=b;F[f+2]=d}pE(b,d,a);pE(d,a,b)}}
 // normais: diferença para a normal média (por área) dos triângulos do vértice
 const G=new Float64Array(nv*3);for(let f=0;f<nt*3;f+=3){const a=V[F[f]]*3,b=V[F[f+1]]*3,d=V[F[f+2]]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],X=P[d]-P[a],Y=P[d+1]-P[a+1],Z=P[d+2]-P[a+2],nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;for(let k=0;k<3;k++){const v=F[f+k]*3;G[v]+=nx;G[v+1]+=ny;G[v+2]+=nz}}
 for(let v=0,e=0;v<nv;v++){let x=G[v*3],y=G[v*3+1],z=G[v*3+2],l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;if(z<0){const q=(1-Math.abs(y))*(x>=0?1:-1);y=(1-Math.abs(x))*(y>=0?1:-1);x=q}
  const a=Math.round(x*511),b=Math.round(y*511),d=c.num(cNn,Math.min(e,7),N[v*2]-a),g=c.num(cNn,8+Math.min(32-Math.clz32(Math.abs(d)),7),N[v*2+1]-b);if(L){N[v*2]=a+d;N[v*2+1]=b+g}e=(32-Math.clz32(Math.abs(d))+32-Math.clz32(Math.abs(g))+1)>>1}
 return r};
// índices de um nível mais simples, sobre os vértices da malha acima
const INDICES=(c,I)=>{const L=!I,n=c.cru(L?0:I.length),X=c.ctx(1024),r=I||new Uint16Array(n);let a=0,b=0;for(let i=0;i<n;i++){let k=0;if(!L&&i>2)for(let j=1;j<16&&!k;j++)if(i-j>=0&&r[i-j]===r[i])k=j;k=c.arv(X,900+0,4,k);if(k){if(L)r[i]=r[i-k]}else{const d=c.num(X,0,r[i]-a);if(L)r[i]=a+d;a=r[i]}}return r};
// número com sinal: tamanho em bits (árvore com contexto), bits de cima modelados, os de baixo quase crus
const NUM=(c,X,k,v)=>{const u=v<0?-v:v,b=c.arv(X,k*32,5,32-Math.clz32(u));if(!b)return 0;let r=1;for(let i=b-2;i>=0;i--){const q=u>>i&1;r=r<<1|(i>b-4?c.bit(X,512+(b*8)+(b-2-i)*2+(r&1),q):c.meio(q))}return c.bit(X,768+(k&7),v<0?1:0)?-r:r};
const LEITOR=(s,p=0)=>{let R=0xFFFFFFFF,C=0;for(let i=0;i<5;i++)C=(C<<8|s[p++])>>>0;
 const bit=(X,i)=>{const q=X[i*2],w=X[i*2+1],b=(R>>>16)*((q+w)>>>1);let r;if(C<b){R=b;X[i*2]=q+(65535-q>>4);X[i*2+1]=w+(65535-w>>7);r=0}else{R-=b;C-=b;X[i*2]=q-(q>>4);X[i*2+1]=w-(w>>7);r=1}while(R<16777216){R=R*256;C=(C<<8|s[p++])>>>0}return r},
 meio=()=>{R=R>>>1;let r=0;if(C>=R){C-=R;r=1}while(R<16777216){R=R*256;C=(C<<8|s[p++])>>>0}return r},c={bit,meio,ctx:n=>new Uint16Array(n*2).fill(32768),arv:(X,b,n)=>{let r=1;for(let i=0;i<n;i++)r=r<<1|bit(X,b+r);return r-(1<<n)},cru:()=>{let r=0;for(let i=0;i<17;i++)r=r<<1|meio();return r},num:(X,k)=>NUM(c,X,k,0)};return c};
const le=(u,rig,tam)=>{const c=LEITOR(u),m=MALHA(c,null,rig);if(tam)m.I=INDICES(c);const n=m.nv,p=new Int16Array(n*4),s=new Uint8Array(n*4),U=m.U; // para a placa: posição Int16, normal octaédrica, uv Int16
 for(let i=0;i<n;i++){const v=m.V[i]*3,l=m.S[i];p[i*4]=m.P[v];p[i*4+1]=m.P[v+1];p[i*4+2]=m.P[v+2];s[i*4]=l;s[i*4+1]=m.A[i]*8-(m.A[i]>31?1:0);
  if(l===2||l===3||l===10||l===12){const a=U[i*2];U[i*2]=Math.round(m.P[v+(a?2:0)]*2.56);U[i*2+1]=Math.round(m.P[v+(a===2?0:1)]*2.56)}if(!rig)m.W[i*4]=32}
 return{p,s,n:m.N,u:U,j:m.J,w:m.W,i:m.F,m:m.I||null}};
return le};
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const le=FAZ(),FONTE='('+FAZ+')()';
export{le,b64,FONTE};
