// Rotas aposentadas: quem tiver um endereço antigo cai no lugar certo.
// 'numero' (número fixo do piloto) saiu na rodada 7: leva à ficha de quem está no aparelho; sem "Eu sou", ao álbum.
import{registra,tela,nave,S}from'../base.js';
registra({rota:'numero',titulo:'Ficha do piloto',tipo:'tela',monta:()=>tela('Ficha do piloto','',{fundo:'asf'}),
  liga:()=>{const vai=(n=0)=>{if(nave.rota().split(':')[0]!=='numero')return;nave.troca(S.eu&&S.D.P[S.eu]?'piloto:'+S.eu:'cartas',true);if(n<5&&nave.rota()==='numero')setTimeout(()=>vai(n+1),120)};setTimeout(vai,0)}});
