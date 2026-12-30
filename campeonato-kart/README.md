# Campeonato de Kart

**[Abrir o app](https://gleidisonjr.github.io/campeonato-kart/)**

Web app de celular para um campeonato de kart entre amigos: ranking, resultados, estatísticas, gamificação e um replay 3D das corridas no Kartódromo de Várzea Grande (MT).

![Largada no replay 3D](docs/pista_largada.jpg)

| Início | Ranking | Elos e kits | Garagem 3D | Carta do piloto | Pódio 3D |
|---|---|---|---|---|---|
| ![](docs/app_inicio.jpg) | ![](docs/app_ranking.jpg) | ![](docs/app_elos.jpg) | ![](docs/app_garagem.jpg) | ![](docs/app_carta.jpg) | ![](docs/app_podio.jpg) |

> Todos os nomes de pilotos e patrocinadores são fictícios. A temporada 2027 que aparece nas telas é simulada.

## O que o app faz

- **Resultados:** o organizador lança a folha de tempos da bateria; ranking, descarte, recordes e estatísticas se recalculam sozinhos.
- **Força do piloto:** sistema de elo com dez níveis. Cada nível muda a pintura do kart, do macacão, do capacete e da luva.
- **Análises:** ritmo, regularidade, efeito do kart, confronto direto, simulador de título e filme do campeonato.
- **Gamificação:** 93 conquistas, cartas de piloto, carreira, troféus, copas paralelas e pódio 3D.
- **Patrocínio:** cotas, painel de exibições e imagem de venda para anunciantes.
- **Pista 3D:** replay com câmera de TV automática, câmera lenta, modo noite, linha do tempo e som sintetizado.

## Decisões técnicas

- **Sem framework e sem biblioteca de interface.** JavaScript puro, SVG próprio e Web Animations. A única dependência de execução é o Three.js, usado no 3D.
- **Dados separados da interface.** `nucleo.js` e `lib.js` guardam regras, elo e análises e são testados em Node, sem navegador.
- **Replay reconstituído.** A folha traz só posição, voltas, tempo total e melhor volta. A simulação cria uma corrida plausível que termina exatamente na ordem e nos tempos da folha. O app avisa que é reconstituição.
- **Mesma corrida em qualquer taxa de quadros.** A posição dos karts é função do tempo, não do quadro anterior.
- **Desempenho no celular.** Qualidade automática, resolução dinâmica, instâncias e carga em fatias.

## Estrutura

```
app/
  index.html      página do app
  nucleo.js       dados, regras e análises
  lib.js          elo, carreira e conquistas
  src/            código das telas (gera app.js, novas.js e nv_*.js)
  testes/         testes do núcleo
  pista/          pista 3D (Three.js)
docs/             imagens deste README
```

## Rodar

```bash
cd campeonato-kart/app
npm install
npm test
npm run build
npm start        # abre em http://localhost:8080
```

Fora do Claude, onde o app é hospedado com banco de dados, ele funciona em modo local e guarda tudo no navegador.

## Limites conhecidos

- Os testes automáticos cobrem o núcleo; telas e 3D foram conferidos em Chromium.
- Desempenho e som ainda não foram medidos em iPhone.

## Créditos

Modelos 3D, fontes e ícones de terceiros, com autores e licenças, estão em [`app/LICENCAS.md`](app/LICENCAS.md). O traçado da pista usa dados do © OpenStreetMap.
