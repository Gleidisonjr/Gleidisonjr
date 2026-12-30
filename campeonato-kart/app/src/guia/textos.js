// Textos da ajuda. Uma entrada por rota: o = o que a tela mostra (até 2 linhas); p = [[nome do que está na tela, o que faz]], na ordem em que aparece; c = conceitos ligados;
// org:1 = só organizador; so = 'org' na terceira posição de um item: só aparece para quem organiza; k = palavras a mais para a busca; n = nome, quando a tela não está no menu; m = tela mãe.
const EST=['Estilo da carta','Escolha provisória, no pé da tela: Transmissão, Metal ou Cromo. Toque na linha, escolha, e todas as cartas mudam neste aparelho.'];
const PROV=(n,q)=>[n,`Escolha provisória: ${q}. Toque na linha para trocar; fica como você deixar neste aparelho.`];
export const TELAS={
'a-campeonato':{n:'Campeonato',cap:1,o:'Tudo que é tabela e corrida. Cada cartão abre uma tela; os botões embaixo dele, uma parte dela.',p:[
 ['Ranking','Os três primeiros. Dentro: Título (quem ainda pode ser campeão), Copas e o Filme da temporada.'],
 ['Etapas','Quantas já foram e quando é a próxima. Dentro: o Pódio 3D.'],
 ['História','Os campeões. Dentro: os Números da temporada e a Retrospectiva de cada um.']],c:['pontos','podio']},
'a-pilotos':{n:'Pilotos',cap:1,o:'Tudo de cada piloto. Cada cartão abre uma tela; os botões embaixo dele, uma parte dela.',p:[
 ['Capacetes no alto','Toque num para abrir a ficha. Arraste de lado para ver todos.'],
 ['Sua ficha','Sua posição e seu elo. Dentro: Garagem e Carteirinha.'],
 ['Cartas','O álbum, com a sua nota geral. Dentro: as especiais.'],
 ['Conquistas','Suas medalhas. Dentro: a sala de troféus.'],
 ['Elos','Sua força e o kit de cada elo. Dentro: quem subiu e quem caiu.'],
 ['Carreira','O carro que você já conquistou.'],
 ['Rivalidades','O confronto entre dois pilotos quaisquer.']],c:['elo','carreira']},
'a-clube':{n:'Clube',cap:1,o:'A vida do grupo fora da pista: votação, cartaz, patrocinadores, regras e o que é seu.',p:[
 ['Organizador','Lançar corrida e tudo o que é de quem organiza. Os pilotos não veem este cartão.','org'],
 ['Piloto do dia','O último eleito e a votação aberta.'],
 ['Cartaz','A imagem da próxima etapa, para mandar no grupo.'],
 ['Patrocinadores','As marcas dos amigos que apoiam.'],
 ['Regras','Quanto vale cada posição.'],
 ['Ajuda','O passeio pelo app e a explicação de cada tela.'],
 ['Você','Seu nome, a temporada em tela e o jeito do menu.']],c:[]},
inicio:{n:'Início',o:'O resumo do campeonato: quando é a próxima corrida, como você está e o que saiu na última.',k:'home contagem dias presenca',p:[
 ['Temporada','No alto, à esquerda. Troca entre o ano atual, o exemplo e as baterias de teste.'],
 ['Seu nome','No alto, à direita. Diz ao app quem é você neste aparelho.'],
 ['Contagem de dias','Quanto falta para a próxima etapa, com data, hora, local e valor.'],
 ['Vou ou Não vou','Confirma sua presença. Os capacetes ao lado são de quem já confirmou.'],
 ['Mudaram de elo','Aparece quando alguém subiu ou caiu. Toque para ver a troca de kit.'],
 ['Sua faixa','Sua posição e a diferença para quem está na frente e atrás. Toque para abrir sua ficha.'],
 ['Última etapa','Escolha a bateria e veja o pódio, a melhor volta, o resumo e a tabela.'],
 ['Resultado no ar','Bateria nova que você ainda não viu. "Revelar no pódio" conta do último ao primeiro; "Ver direto" mostra na hora.'],
 ['Classificação','Os cinco primeiros. "Ranking completo" abre a lista toda.']],c:['pontos','podio']},
ranking:{o:'A classificação do campeonato, já com o descarte de cada semestre.',k:'tabela classificacao lider posicao',p:[
 ['Ordem','Muda a ordem da lista: pontos do campeonato, número de pódios, força atual (elo) ou experiência (carreira).'],
 ['Campeão se','O que falta para o líder garantir o título. Toque para abrir o simulador.'],
 ['Linha do piloto','Posição, elo, carro da carreira e pódios. O número com sinal de menos é a distância para quem está logo na frente. Toque para abrir a ficha.'],
 ['Linha amarela','É você.']],c:['pontos','elo']},
titulo:{o:'Quem ainda pode ser campeão e o que cada um precisa fazer.',k:'campeao chance matematica simular',p:[
 ['Campeão se','A conta mais curta para o líder fechar o título sem depender de ninguém.'],
 ['Na matemática','Barra preta é o que o piloto já tem; a listrada, até onde ainda dá para chegar. Quem não passa da linha vermelha está fora.'],
 ['Chance de título','O app sorteia 1.500 finais de temporada pela força de cada um e conta quem ganhou.'],
 ['Simular as próximas baterias','Abre a mesa do simulador, para montar os resultados que faltam.'],
 ['Na mesa: arraste os pilotos','Monta a ordem de chegada da bateria. Embaixo da linha fica quem não corre.'],
 ['Na mesa: toque num piloto','Dá a ele a melhor volta.'],
 ['Sortear, Favoritos, Limpar, Próxima','Preenche ao acaso, preenche pela força, esvazia a bateria, ou passa para a seguinte. O campeonato ao lado muda na hora.']],c:['pontos']},
copas:{o:'Quatro rankings que correm junto com o campeonato. Cada um rende troféu.',k:'volta rapida regular estreante evoluiu trofeu',p:[
 ['As quatro taças','Volta rápida, Regular, Estreante e Evolução. Toque numa para ver a disputa; embaixo está o nome de quem lidera.'],
 ['A lista','Os primeiros da copa escolhida, com o valor que conta. Toque num nome para abrir a ficha.'],
 ['A regra','No pé da lista: como a conta é feita e o mínimo de baterias para entrar.'],
 PROV('Visual das copas','a Vitrine mostra uma copa por vez; Tudo aberto mostra as quatro')],c:['copas']},
filme:{o:'A tabela do campeonato em movimento, bateria a bateria: quem subiu, quem caiu.',k:'animacao historia viradas',p:[
 ['Setas nos pontos','Quantas posições o piloto ganhou ou perdeu naquela bateria.'],
 ['Ver em lista','A mesma história em texto, sem animação.'],
 PROV('Visual do filme','Torre é a tabela que se mexe; Linhas é um gráfico'),
 ['Viradas da temporada','Os momentos em que a briga mudou. Toque para ver o quadro.'],
 ['Linha do tempo','No pé: E1, E2, E3 são as etapas. Toque ou arraste para ir direto a uma delas.'],
 ['Tocar, setas e 1x','Começa ou para, anda uma bateria por vez, e muda a velocidade.']],c:['pontos']},
etapas:{o:'Todos os dias de corrida, do mais novo para o mais antigo, com as baterias de cada dia.',k:'calendario data bateria corrida',p:[
 ['Datas no alto','As próximas etapas marcadas. Arraste de lado para ver todas.'],
 ['Resumo','Conta a última bateria do dia em cartões: vencedor, pódio, destaques.'],
 ['Bateria 1, bateria 2','Quem venceu e a melhor volta. Toque para abrir a tabela completa.'],
 ['Resultado no ar','Bateria que você ainda não viu. Toque para revelar no pódio.']],c:['podio']},
etapa:{n:'Bateria',m:'etapas',o:'Tudo de uma bateria: vencedor, destaques, pódio, tabela e medalhas.',k:'resultado tabela kart voltas media',p:[
 ['1 e 2, no alto','Troca de bateria no mesmo dia.'],
 ['Pódio 3D','Assiste de novo à revelação, do último ao primeiro.'],
 ['Melhor volta e Mais regular','Quem fez a volta mais rápida e quem variou menos de uma volta para outra.'],
 ['Piloto do dia','O mais votado pelo grupo. Toque para ver a votação.'],
 ['Resultado','Ordem de chegada com o número do kart, voltas, melhor volta, média e pontos. NC é não classificado.'],
 ['Resumo','A bateria contada em cartões.'],
 ['Ver na pista 3D','Abre a pista já nesta bateria, para rever a corrida.'],
 ['Card para o WhatsApp','Uma imagem com o resultado, pronta para mandar no grupo.'],
 ['Conquistas','As medalhas que saíram nesta bateria. Toque numa para saber o motivo.'],
 ['Editar','Corrige ou apaga a bateria.','org']],c:['pontos','eleito','conquistas']},
resumo:{n:'Resumo da bateria',m:'etapas',o:'A bateria contada em cartões, um por vez: vencedor, pódio e destaques.',k:'historias cartoes',p:[
 ['Tocar nas laterais','À direita, próximo cartão. À esquerda, o anterior.'],
 ['Segurar o dedo','Pausa. Solte para continuar.'],
 ['Puxar para baixo, ou o X','Fecha.']],c:[]},
podio:{o:'O resultado contado do último ao primeiro, com o pódio em 3D e cada um com o kit do seu elo.',k:'revelar revelacao comemoracao',p:[
 ['Pular','Vai direto para o pódio pronto.'],
 ['O pódio','Depois da revelação, arraste para girar.'],
 PROV('Ambiente do pódio','Noite ou Estúdio'),
 ['Tabela completa','Abre a bateria com todos os números.'],
 ['Salvar imagem','Guarda uma foto do pódio para mandar no grupo.'],
 ['Ver na pista 3D','Revê a corrida dessa bateria.'],
 ['O X','Fecha e volta para onde você estava.']],c:['podio','elo']},
hall:{n:'Hall da fama',o:'Os nomes que ficam: campeões de cada semestre e de cada ano, e os donos dos recordes do grupo.',k:'historia campeoes recordistas',p:[
 ['Em disputa','Quem lidera a temporada em andamento. Toque para abrir o simulador de título.'],
 ['Campeão','O vencedor de cada semestre e do ano. Toque para abrir a ficha.'],
 ['Recordistas','Quem mais venceu, subiu ao pódio, fez melhores voltas e emendou sequências.'],
 ['Recordes da pista','Leva às voltas mais rápidas do kartódromo.']],c:[]},
numeros:{o:'As estatísticas da temporada: velocidade, regularidade, pódios e posições.',k:'estatisticas grafico',p:[
 ['Recorde da temporada','A volta mais rápida do ano. Toque para abrir a bateria em que ela saiu.'],
 ['A melhor volta de cada um','A barra é o tempo que falta para o recorde: quanto menor, melhor.'],
 ['Posição em cada bateria','Uma linha por piloto. Amarelo é vitória, branco é pódio, traço é quem não correu.'],
 ['Pódios','Vitórias e pódios lado a lado.'],
 ['Quem é mais regular','A diferença entre a melhor volta e a média. Barra curta é relógio.']],c:[]},
retro:{o:'O ano de um piloto contado em cartões, um por vez.',k:'retrospectiva ano historias',p:[
 ['Tocar nas laterais','À direita, próximo cartão. À esquerda, o anterior.'],
 ['Segurar o dedo','Pausa. Solte para continuar.'],
 ['Puxar para baixo, ou o X','Fecha.']],c:[]},
pista:{n:'Pista 3D',o:'O kartódromo de Várzea Grande em 3D, de dia e de noite, para rever as baterias.',k:'3d camera replay kartodromo noite',p:[
 ['Abrir a pista 3D','Abre em tela cheia. Na primeira vez, a própria pista mostra para que serve cada botão.'],
 ['Rever uma bateria','Toque numa bateria para abrir a pista já nela.'],
 ['Recordes e Karts','As voltas mais rápidas já feitas aqui, e quais karts andam mais.'],
 ['Lá dentro: Câmera e Ritmo','Troca o ponto de vista e a velocidade da corrida. O diretor escolhe as câmeras sozinho, se você deixar.'],
 ['Lá dentro: Mais','Hora do dia, som, imagem, outra bateria e a Ajuda da pista, com cada botão explicado.'],
 ['Voltar','No canto de cima. Traz você de volta ao app.']],c:['pista','elo']},
recordes:{o:'As voltas mais rápidas já feitas na pista e a história do recorde.',k:'melhor tempo volta rapida',p:[
 ['Recorde da pista','O melhor tempo, com piloto, bateria e kart.'],
 ['A escada do recorde','Cada degrau é uma quebra. Toque ou arraste no gráfico para ler.'],
 ['Quase recordes','Quem chegou mais perto da marca que valia naquele dia.'],
 ['O melhor de cada kart','A volta mais rápida já feita em cada kart. A barra é o que faltou para o recorde.'],
 ['As 10 voltas mais rápidas','Toque numa para abrir a bateria.']],c:[]},
karts:{o:'Quais karts andam mais e quais andam menos, já descontando quem estava dirigindo.',k:'numero do kart sorte sorteio sigma mega',p:[
 ['O foguete e a carroça','O melhor e o pior kart da temporada, com o quanto cada um tira ou soma por volta.'],
 ['Kart por kart','Sinal de menos é kart rápido; de mais, kart lento. Toque num para ver quantas vezes ele foi usado.'],
 ['Ver todos os karts','Abre a lista completa, inclusive os de pouco uso.'],
 ['Sigma ou Mega','A mesma conta, juntando os karts de cada modelo.'],
 ['Sorte no sorteio','Quem pegou os melhores karts e quem pegou os piores.']],c:[]},
piloto:{o:'Tudo de um piloto: posição, garagem, elo, carreira, evolução, rival e corrida a corrida.',k:'perfil ficha evolucao historico',p:[
 ['No alto','Posição no campeonato, elo e os números da temporada.'],
 ['Garagem','O piloto e o kart em 3D, no kit do elo. Arraste para girar.'],
 ['Carta e Troféus','Atalhos para o que é dele.'],
 ['Barra do elo','A força agora e quanto falta para o próximo elo. Toque para ver todos.'],
 ['Barra da carreira','A experiência e quanto falta para trocar de carro.'],
 ['Evolução','Posição, pontos ou elo ao longo do ano. Toque ou arraste no gráfico.'],
 ['Rival direto','Com quem ele mais disputa posição, e o placar entre os dois.'],
 ['Conquistas e cartas especiais','As melhores dele. "Ver todas" abre o resto.'],
 ['Corrida a corrida','Posição, melhor volta, kart e pontos de cada bateria. Toque para abrir.']],c:['elo','carreira']},
garagem:{o:'O piloto e o kart em 3D, com as cores e o kit do elo dele.',k:'3d kart macacao capacete luva kit',p:[
 PROV('Cenário','Box à noite ou Estúdio'),
 ['Arrastar','Gira a cena. Os botões de mais e menos aproximam e afastam.'],
 ['Tudo, Piloto, Kart, Capacete','Leva a câmera para perto de cada parte.'],
 ['Os quadros','Elo, carreira, kart que ele mais usou e melhor volta.'],
 ['Salvar imagem','Guarda uma foto do jeito que está na tela.'],
 ['Ficha','Abre a ficha do piloto.'],
 ['Capacetes embaixo','Troca de piloto sem sair da garagem.']],c:['elo']},
carteira:{o:'A carteira de piloto: elo, categoria da carreira, desde quando corre e código.',k:'carteirinha documento',p:[
 ['A carteirinha','Toque para virar. Arraste de lado para inclinar.'],
 ['Salvar imagem','Guarda para mandar no grupo.'],
 ['Carta','Abre a carta do mesmo piloto.']],c:['elo','carreira']},
cartas:{o:'O álbum do grupo: uma carta por piloto, com notas de 0 a 99, e as cartas especiais.',k:'album figurinha nota geral',p:[
 ['A sua carta','Sua nota geral e quantas especiais você tem.'],
 ['Especiais do grupo','As mais novas na frente. Toque numa para ver de perto.'],
 ['Pilotos','Todas as cartas, da maior nota para a menor.'],
 EST],c:['cartas']},
carta:{n:'Carta do piloto',m:'cartas',o:'A carta de um piloto, com a nota geral e as seis notas que formam ela.',k:'ritmo regularidade podios evolucao duelos presenca nota',p:[
 ['As notas','Ritmo, regularidade, pódios, evolução, duelos e presença. Toque numa nota para ler de onde ela vem.'],
 ['A carta','Toque para virar. Arraste de lado para inclinar.'],
 ['Subiu ou caiu','Quanto a nota geral mudou na última bateria.'],
 ['Salvar imagem','Guarda a carta para mandar no grupo.'],
 ['Especiais','As cartas raras que ele já ganhou.'],EST],c:['cartas']},
especiais:{o:'As cartas que nascem de um feito: vitória, piloto do dia e recorde da pista.',k:'rara epica lendaria vitoria',p:[
 ['Rara, Épica, Lendária','Filtra por tipo. O número é quantas existem.'],
 ['Os nomes','Mostra só as de um piloto.'],
 ['As cartas','Da mais nova para a mais antiga. Toque numa para abrir.'],EST],c:['cartas']},
especial:{n:'Carta especial',m:'especiais',o:'Uma carta especial de perto, com o feito, a data e a bateria.',k:'rara epica lendaria',p:[
 ['A carta','Toque para virar. Arraste de lado para ver o brilho.'],
 ['Salvar imagem','Guarda a carta para mandar no grupo.'],
 ['A bateria','Abre a corrida em que ela nasceu.'],
 ['Mais nova, Mais antiga','Passa para a carta vizinha.'],EST],c:['cartas']},
conquistas:{o:'As medalhas de um piloto. As apagadas ainda faltam; a barrinha embaixo mostra o nível.',k:'medalhas badge secreta zoeira novas',p:[
 ['O nome, à direita','Troca de piloto.'],
 ['Mostrar','Escolhe quais aparecem: todas, minhas, as que faltam, secretas ou novas.'],
 ['Fitas coloridas','Vermelha é resultado, azul é constância, verde é evolução e amarela é zoeira.'],
 ['Uma medalha','Toque para ver o motivo, o próximo nível e quem mais tem.'],
 ['Ver as outras','Abre o grupo inteiro, no lugar.']],c:['conquistas']},
conquista:{n:'Medalha',m:'conquistas',o:'O que é a medalha, quantas vezes ela saiu e quem mais tem.',p:[
 ['Os degraus','Quantas vezes é preciso repetir para subir de nível.'],
 ['Última vez','Abre a bateria em que ela saiu.'],
 ['Quem mais tem','Toque num nome para abrir a ficha.']],c:['conquistas']},
trofeus:{o:'A estante 3D de um piloto: taças, vitórias, prêmios de piloto do dia e melhores voltas.',k:'taca estante sala medalhas',p:[
 ['A estante','Arraste de lado para olhar em volta. Toque numa peça para saber quando ela foi ganha.'],
 ['Ouro, Prata, Bronze','A contagem de peças de cada metal.'],
 ['Próximo troféu','O que está mais perto de entrar na estante e quanto falta.'],
 ['Outras salas','Visita a estante dos outros pilotos.']],c:['copas','conquistas']},
elos:{o:'Os dez elos, do Ferro ao Desafiante, com o kit que cada um dá e quem está em cada degrau.',k:'forca kit capacete macacao kart luva rank',p:[
 ['Seu kit e O próximo','Como você corre hoje, como vai ficar, e quanta força falta.'],
 ['Cada elo','O kit, a força mínima para chegar lá e o que ele tem de diferente.'],
 ['Os nomes','Quem está naquele elo agora, com a força de cada um. Toque para abrir a ficha.'],
 ['Faixa amarela','O elo em que você está.'],
 ['Quem mudou de elo','No fim da tela, as últimas trocas. Toque numa para assistir.']],c:['elo']},
elo:{o:'A lista de quem subiu e quem caiu de elo na temporada.',k:'troca subiu caiu animacao',p:[
 ['Cada linha','Quem mudou, para qual elo e em que bateria. Toque para rever a troca do kit.'],
 ['Ponto amarelo','Troca que você ainda não assistiu.']],c:['elo']},
carreira:{o:'O carro de cada um, do kart indoor à Fórmula 1. Depende só da experiência acumulada.',k:'xp experiencia carro formula',p:[
 ['Seu carro','Onde você está agora. Toque para ir até o seu degrau.'],
 ['Cada degrau','O carro e a experiência necessária para chegar nele.'],
 ['Os nomes','Quem está em cada carro. Toque para abrir a ficha.']],c:['carreira']},
rival:{o:'Dois pilotos frente a frente, contando só as baterias em que os dois correram.',k:'confronto comparar fregues placar duelo',p:[
 ['Os dois nomes','Toque num deles para trocar de piloto.'],
 ['Onde cada um ganha','Quantas vezes cada um levou a melhor em chegada, volta, ritmo e regularidade.'],
 ['Duelo a duelo','A posição dos dois em cada bateria. Toque para ler.'],
 ['Na temporada','Os números do ano inteiro de cada um.'],
 ['Quem é freguês de quem','Os placares mais desiguais do grupo.'],
 ['Todos contra todos','Na linha, quantas vezes o piloto chegou na frente do que está na coluna.']],c:[]},
voto:{o:'O piloto do dia de cada bateria, escolhido pelos votos do grupo.',k:'votacao urna eleito melhor',p:[
 ['Bateria 1, bateria 2','Escolhe de qual bateria é a votação.'],
 ['A urna','Toque num nome para votar. Antes, o app precisa saber quem você é.'],
 ['Parcial','Quantos votos cada um tem até agora.'],
 ['Quem mais levou','Quantas vezes cada piloto já foi o eleito.'],
 ['Os eleitos','Bateria por bateria. Toque para ver a votação.'],
 ['Registrar eleito','Anota o resultado de uma enquete feita no WhatsApp.','org']],c:['eleito']},
cartaz:{o:'A imagem da próxima etapa, pronta para mandar no grupo.',k:'convite imagem whatsapp divulgar',p:[
 ['Salvar ou mandar','Gera a imagem. Se há bateria por revelar, o app avisa antes: dá para revelar no pódio ou mandar assim mesmo.'],
 PROV('Modelo do cartaz','Largada, Noite ou Grid'),
 ['O que vai nele','Data, hora, local, valor, quem lidera e as marcas que apoiam.'],
 ['Mudar dia, hora ou local','Abre a próxima etapa. O cartaz se refaz sozinho.','org']],c:[]},
patros:{o:'As marcas que apoiam o campeonato e os prêmios que levam o nome delas.',k:'patrocinador anuncio cota apoio',p:[
 ['As placas','Separadas por cota: ouro, prata e bronze. Toque numa para ver a marca.'],
 ['Prêmios oferecidos','Qual marca dá nome a cada prêmio.'],
 ['Anuncie aqui','Quer pôr a marca de um amigo? É com o organizador.'],
 ['Ver na pista 3D','As mesmas placas aparecem na beira da pista.']],c:[]},
regras:{o:'Quanto vale cada posição e o que entra na conta do campeonato.',k:'pontuacao descarte nc melhor volta',p:[
 ['Quanto vale chegar em','Os pontos de cada posição.'],
 ['Bônus da melhor volta','Quem faz a volta mais rápida da bateria ganha pontos a mais.'],
 ['Descarte','O pior resultado que sai da conta em cada semestre.'],
 ['NC','Quando um piloto não se classifica.']],c:['pontos']},
voce:{o:'O que é seu neste aparelho: quem você é, a temporada em tela e o jeito do menu.',k:'configuracoes perfil temporada menu',p:[
 ['Sua faixa','Posição e pontos. Toque para abrir sua ficha.'],
 ['Quem é você','Escolhe ou troca o seu nome.'],
 ['Temporada','Troca entre o ano atual, o exemplo e as baterias de teste.'],
 ['Menu do app','Os jeitos de menu em proposta. Toque num e o app muda na hora.'],
 ['Créditos','Quem fez os modelos 3D, as letras e os ícones.']],c:[]},
eusou:{n:'Quem é você?',m:'voce',o:'Diz ao app qual piloto é você. Vale para este aparelho.',k:'nome identidade login',p:[
 ['Os nomes','Toque no seu. O início passa a mostrar sua posição, e você pode votar e confirmar presença.'],
 ['Errou?','É só abrir de novo e escolher outro.']],c:[]},
temporada:{n:'Temporada',m:'voce',o:'Escolhe de que ano são os números que aparecem no app inteiro.',k:'ano exemplo teste',p:[
 ['Temporada de exemplo','Resultados simulados, para conhecer o app. O selo "exemplo" aparece em toda tela.'],
 ['O ano atual','As corridas de verdade. Quando a primeira for lançada, o app passa a abrir nela.'],
 ['Teste','As baterias de setembro de 2026. São de verdade, mas não contam pontos.']],c:[]},
creditos:{n:'Créditos',m:'voce',o:'De onde vieram os modelos 3D, as letras, os ícones e o traçado da pista.',k:'licenca autores',p:[['As linhas','Abrem a página de cada autor.']],c:[]},
org:{n:'Organizar',org:1,o:'A área de quem organiza. Os pilotos não veem estes botões.',k:'administrar gestao',p:[
 ['Lançar corrida','O botão que você mais vai usar: publica o resultado de uma bateria.'],
 ['Corridas lançadas','Corrige ou apaga qualquer bateria.'],
 ['Próxima etapa','Marca data, hora, local e valor.'],
 ['Pilotos','Arruma nomes, fotos e cores.'],
 ['Regras','Muda pontos, bônus e descarte.'],
 ['Anúncios, Kit, Painel e Prêmios','Tudo de patrocinador: cadastrar, vender, medir e dar nome a prêmio.'],
 ['Ver como piloto','Esconde os botões de organizador, para você ver o que o grupo vê.']],c:['lancar']},
lancar:{org:1,o:'Publica o resultado de uma bateria. Nada vai ao ar antes de você conferir.',k:'folha foto resultado publicar',p:[
 ['Fotografar a folha','O app lê a folha de tempos e preenche tudo. Confira os números antes de publicar.'],
 ['A corrida','Nome, data, hora da largada e se a pista estava seca ou molhada.'],
 ['Chegada','Sem foto: toque nos pilotos na ordem em que chegaram.'],
 ['Linha do piloto','Toque para completar kart, voltas e tempos. Pode digitar só os algarismos: 52949 vira 52,949.'],
 ['Adicionar piloto','Para quem ainda não está na lista.'],
 ['Avisos','Embaixo, o app diz o que está estranho. Aviso não impede de publicar; erro impede.'],
 ['Publicar resultado','Ranking, elos, medalhas e cartas se refazem na hora.']],c:['lancar']},
editar:{n:'Editar bateria',m:'corridas',org:1,o:'Corrige uma bateria que já foi publicada.',p:[
 ['Os campos','São os mesmos de quando você lançou.'],
 ['Salvar correção','Ranking, elos e medalhas se refazem.'],
 ['Apagar esta bateria','Tira do campeonato. O app confirma antes.']],c:['lancar']},
corridas:{org:1,o:'Todas as baterias salvas, da mais nova para a mais antiga.',k:'corrigir apagar',p:[
 ['Lápis','Abre a bateria para corrigir.'],['Lixeira','Apaga a bateria. O app confirma antes.'],['Lançar corrida','Começa uma nova.']],c:['lancar']},
proxima:{org:1,o:'Marca a próxima corrida. Ao salvar, a contagem regressiva aparece no início de todo mundo.',k:'marcar data agenda confirmar',p:[
 ['Data, hora, local e valor','É o que os pilotos veem no início e no cartaz.'],
 ['Quem já confirmou','Cada piloto confirma no próprio app. Aqui você marca quem avisou por fora.'],
 ['Salvar próxima etapa','Publica para o grupo.']],c:[]},
pilotos:{org:1,o:'A lista de nomes do campeonato, para arrumar o que a folha trouxe torto.',k:'nome apelido foto cor juntar',p:[
 ['Um piloto','Toque para abrir.'],
 ['Nome','Se o nome novo já for de outro piloto, os dois viram um só. Serve para juntar apelidos.'],
 ['Foto','Entra no lugar do capacete nas listas.'],
 ['Eu sou','Solta o nome, se alguém pegou o errado.'],
 ['Cores nas listas','A tarja e o capacete dele no ranking e nas telas. O kit em 3D segue o elo.']],c:[]},
pilotoed:{n:'Editar piloto',m:'pilotos',org:1,o:'Nome, foto e cores de um piloto.',p:[
 ['Nome','Se já for de outro piloto, os dois viram um só.'],['Desfazer junções','Separa de novo os apelidos que você juntou.'],['Foto','Entra no lugar do capacete nas listas.'],['Eu sou','Solta o nome de quem pegou o errado.'],['Cores nas listas','A tarja e o capacete dele no ranking e nas telas. O kit em 3D segue o elo.']],c:[]},
ajustar:{n:'Mudar as regras',org:1,o:'As contas do campeonato. Mudar aqui vale para o ano inteiro, inclusive para o que já foi corrido.',k:'pontos descarte bonus',p:[
 ['Pontos','Do 1º ao último que pontua, separados por vírgula.'],
 ['Bônus, NC e descarte','Quanto vale a melhor volta, o que ganha quem não se classifica e quantos resultados saem por semestre.'],
 ['Conferir e salvar','Mostra o que muda antes de gravar.'],
 ['Voltar ao que está salvo','Desfaz o que você digitou.']],c:['pontos']},
anuncios:{org:1,o:'As placas dos amigos. Aparecem na pista 3D e dentro do app.',k:'patrocinador logo placa',p:[
 ['Novo anúncio','Texto, cores, imagem e cota de cada marca.'],
 ['Cota','Ouro aparece mais, depois prata, depois bronze.'],
 ['Salvar','Vale para todo mundo na hora.']],c:[]},
anunciante:{org:1,o:'Quantas vezes cada placa apareceu e foi tocada nos últimos 30 dias.',k:'metricas visoes toques relatorio',p:[
 ['Visões, Toques, Pessoas','O total de todas as placas.'],
 ['Gráfico ou Lista','Dois jeitos de ler as mesmas placas.'],
 ['Relatório para mandar','Uma imagem com os números daquela marca, para mandar ao dono.'],
 ['Cotas','O que cada cota entrega.']],c:[]},
premios:{org:1,o:'Escolhe qual marca dá nome a cada prêmio.',k:'patrocinador melhor volta',p:[
 ['Cadastrar anúncio','O patrocinador precisa existir antes.'],
 ['Da bateria','Melhor volta, piloto do dia e vencedor.'],
 ['Das copas','O nome entra na copa e na taça de quem levar.']],c:['copas']},
kit:{org:1,o:'A imagem pronta para vender cota de patrocínio.',k:'vender cota preco patrocinio',p:[
 ['Cotas','Preço e vagas de cada uma. Preço em branco sai como "a combinar".'],
 ['Etapas no ano e Contato','Quantas corridas o ano tem e com quem o anunciante deve falar.'],
 ['Imagem de venda','Mostra onde a marca aparece e quanta gente vê.'],
 ['Salvar ou mandar','Gera a imagem.']],c:[]}
};
// a mesma ajuda serve a mais de uma rota
export const IGUAL={kartodromo:'pista',comparar:'rival',mais:'inicio',painel:'inicio'};

// Conceitos, explicados uma vez. t = título; l = uma linha para o índice; i = ícone; h = texto (função de {regras}) em parágrafos; v = [rota, texto do botão]
export const CONCEITOS={
pontos:{t:'Pontos e descarte',i:'lista',l:'Como o campeonato é contado',x:'regras',v:['regras','Ver as regras'],k:'pontuacao nc bonus melhor volta semestre'},
elo:{t:'Elo e kit',i:'escudo',l:'Sua força agora, e a roupa que vem com ela',x:'kits',h:['O elo mede a sua força neste momento. Todo mundo começa em 1.000. Chegar na frente de gente forte faz subir; ficar atrás de quem é mais fraco faz cair.','São dez: do Ferro ao Desafiante. Cada elo tem um kit com as próprias cores: kart, macacão, capacete e luva. Quanto mais alto, mais caprichado.','Mudou de elo, mudou o kit. Ele aparece na garagem, no pódio e na pista 3D.'],v:['elos','Ver os elos'],k:'forca rank capacete macacao luva kart cores'},
carreira:{t:'Carreira',i:'carro',l:'O carro que você ganha por correr',h:['Cada bateria corrida dá experiência (XP), e as medalhas dão mais um pouco. Ela nunca diminui.','Juntando XP você troca de carro: começa no kart indoor e pode chegar à Fórmula 1.','O elo diz como você está agora. A carreira diz quanto você já correu.'],v:['carreira','Ver a carreira'],k:'xp experiencia formula'},
conquistas:{t:'Conquistas',i:'medalha',l:'Medalhas, secretas e de zoeira',h:['Toda bateria pode render medalhas. Repetir o feito sobe o nível, e o metal muda junto.','Secretas: ficam fechadas, sem nome nem motivo, até você ganhar.','De zoeira: fita amarela, para a resenha do grupo. Têm um rostinho rindo no canto.'],v:['conquistas','Ver as medalhas'],k:'medalha badge secreta zoeira'},
copas:{t:'Copas paralelas',i:'taca',l:'Quatro disputas além do campeonato',h:['Volta rápida: quem faz mais melhores voltas.','Regular: quem varia menos de uma volta para outra.','Estreante: o melhor de quem começou neste ano.','Evolução: quem mais ganhou ritmo do começo para o fim da temporada.','Cada copa vale uma taça na sala de troféus. Há um mínimo de baterias para entrar.'],v:['copas','Ver as copas'],k:'trofeu volta regular estreante evolucao'},
cartas:{t:'Cartas e especiais',i:'carta',l:'O álbum do grupo',h:['Todo piloto tem uma carta com seis notas de 0 a 99. A nota geral sai delas e muda a cada bateria.','As especiais nascem de um feito e nunca mudam: vitória é rara, piloto do dia é épica e recorde da pista é lendária. Cada uma leva a data e a bateria.'],v:['cartas','Abrir o álbum'],k:'rara epica lendaria nota geral'},
eleito:{t:'Piloto do dia',i:'voto',l:'O grupo escolhe quem mandou bem',h:['Depois de cada bateria, a votação fica aberta por 48 horas. Cada piloto tem um voto.','Para votar, diga quem você é no botão "Eu sou".','Quem ganha leva um troféu na estante, e o melhor do dia ganha uma carta épica.'],v:['voto','Ir para a votação'],k:'votar votacao urna eleito'},
podio:{t:'Pódio com revelação',i:'podio',l:'Por que o resultado aparece escondido',h:['Quando sai uma bateria nova, o resultado fica guardado para não estragar a surpresa. Até você ver, o ranking e as fichas também esperam.','"Revelar no pódio" conta do último ao primeiro. "Ver direto" mostra tudo na hora.','Cada aparelho tem a sua revelação: a sua não estraga a dos outros.'],v:['podio','Abrir o pódio'],k:'resultado no ar escondido tampado surpresa'},
pista:{t:'Pista 3D',i:'d3',l:'As baterias de novo, no kartódromo',h:['É o traçado de Várzea Grande em 3D. A ordem de chegada, os karts e os tempos vêm da folha de cada bateria; as ultrapassagens no meio do caminho são uma reconstituição.','Cada kart leva o número da folha e as cores do elo do piloto.','Pesa mais do que o resto do app: na primeira vez pode levar alguns segundos para abrir.'],v:['pista','Abrir a pista 3D'],k:'replay camera'},
lancar:{org:1,t:'Como lançar uma corrida',i:'mais',l:'Da folha de tempos ao ranking, em cinco passos',lista:1,h:['Abra "Lançar corrida" e fotografe a folha de tempos. Sem foto, toque nos pilotos na ordem de chegada.','Confira o nome da etapa, a data e a hora da largada.','Toque em cada linha e compare com a folha: kart, voltas, melhor volta e tempo total.','Leia os avisos no pé da tela. Aviso é para conferir; erro impede de publicar.','Toque em "Publicar resultado". Ranking, elos, medalhas e cartas se refazem, e cada piloto recebe o pódio para revelar.'],v:['lancar','Lançar corrida'],k:'publicar folha foto resultado'}
};
