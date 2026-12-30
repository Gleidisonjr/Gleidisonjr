// O piloto DONO do app: o único que veste a skin exclusiva (kart, macacão, luva, capacete, coroa e carta). ÚNICO lugar do app com o nome dele.
// A versão ativa é a 'b'; as cores e a pintura moram em pista/elokit.js (ELOKIT.dono). A skin é só visual: elo, notas e resultado não mudam.
export const DONO='Juca';
export const SKINS=[['a','Coroa Negra'],['b','Manto Real'],['c','Ouro em Brasa']];
export const skinDono=()=>'b'; // 30/12: o dono escolheu o Manto Real
// versão da skin que este piloto veste, ou null (todo mundo que não é o dono)
export const skinDe=nome=>nome===DONO?skinDono():null;
export const imgSkin=v=>`img/kitdono${v}.webp`;
