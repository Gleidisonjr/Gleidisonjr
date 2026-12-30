// Telas do agente `cena`. Empacote com `sh src/monta.sh cena` → nv_cena.js. Importe só de ../base.js, ../graf.js e ../resumo.js.
// Rodada 5: pódio 3D com revelação (podio.js) e sala de troféus 3D (trofeus.js). Rodada 6: garagem 3D do piloto (garagem.js) e troca de elo animada (elo.js).
// O 3D (pista/three.js, pista/kart3d.js) só carrega quando uma dessas cenas abre.
import'./podio.js';
import'./trofeus.js';
import'./garagem.js';
import'./elo.js';
