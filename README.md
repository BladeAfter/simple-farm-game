# Harvest Kingdom • Vale do Sol

Versão 0.3 jogável em português. Projeto independente, sem dependência de um editor externo. A fazenda e as ilustrações dos controles são construídas por código. O jogo exige WebGL 2 e aceleração gráfica.

## Começar

Para jogar sozinho, abra Harvest-Kingdom-0.3.html em um navegador moderno. Mantenha o arquivo no mesmo caminho e use o mesmo perfil do navegador para preservar o acesso ao progresso. A persistência em arquivos locais varia conforme o navegador. Prefira o servidor local para partidas longas.

Para jogar em grupo, use Node.js 22.15 ou 24 com npm. Abra um terminal na pasta deste README e execute os comandos em ordem.

```sh
npm ci
npm run build
npm start
```

Abra http://localhost:4173 e escolha **Amigos → Criar fazenda em grupo**. Copie o código e abra outra aba no mesmo endereço. Em Amigos, digite o código e toque em Entrar. Até oito pessoas podem administrar a mesma propriedade. Em outro dispositivo da mesma rede, substitua localhost pelo IP do computador que está executando o servidor. Compartilhe o código apenas com pessoas de confiança. Guarde-o para retomar a sala.

O comando `npm run dev` inicia apenas o cliente Vite. Para testar salas, use `npm start` após compilar. O build cria a pasta dist e regenera o HTML autônomo.

## Primeiros minutos

1. Selecione **Colher** e deslize sobre o trigo dourado. Há tomates e abóboras maduros de boas-vindas. O replantio dessas espécies depende de desbloqueio por nível.
2. Toque em **Plantar**, escolha trigo e deslize nos canteiros vazios. Ele amadurece em 20 segundos. Em Mover, toque em uma planta para consultar o tempo ou colher quando pronta.
3. Arraste para explorar. Use pinça e rotação com dois dedos, roda do mouse e botão direito ou os controles laterais. O botão de mira restaura a vista inicial.
4. Use **Pedidos** para entregar produtos. No **Estoque**, toque no preço para vender o lote inteiro. O celeiro e o silo dão acesso ao mesmo estoque.
5. Toque no galinheiro para trocar dois trigos por três ovos após 30 segundos. Toque no moinho para transformar duas unidades em um produto. Recolha o resultado no mesmo painel.
6. Ao atingir o nível 2, toque na área cercada com o cadeado. Por 500 moedas, a fazenda passa de 24 para 36 terrenos.

## Arquitetura e decisões

| Módulo | Responsabilidade |
| --- | --- |
| src/engine/game.ts, camera.ts | Loop por requestAnimationFrame independente do React, câmera ortográfica e seleção por raycasting |
| terrain.ts, buildings.ts, orchard.ts, art.ts | Relevo, estradas, água, edifícios fixos e vegetação. Malhas instanciadas reduzem chamadas de desenho |
| weather.ts, reflection.ts, effects.ts | Ciclo de 24 minutos, chuva periódica, partículas, reflexos planares em cache, sombras e voo até o silo |
| animals.ts | Registro ECS das galinhas. IA alterna caminhada e alimentação. Rapier simula colisões em passos de 1/30 s |
| field.ts, systems/crops.ts | Sete fases visuais e catálogo das 15 culturas. O instante de plantio permite crescer com o jogo fechado |
| systems/farm.ts, economy.ts, production.ts | Regras compartilhadas de estoque, XP, expansão, pedidos e produção. Um nível a cada 100 XP |
| systems/audio.ts | Web Audio e integração do SDK Telegram com expansão e vibração |
| net/session.ts, net/storage.ts, ui | Zustand, React, comandos de sala e progresso local em IndexedDB com alternativa em localStorage |
| server | HTTP e WebSocket, validação de origem, código de sala, limite de mensagens, fila por sala e persistência |
| public/sw.js, pack.mjs | Cache versionado do cliente em HTTPS ou localhost e empacotamento autônomo |

## Servidor e dados

Sem DATABASE_URL, o servidor grava cada sala em um arquivo JSON com substituição atômica em data/. Use um volume persistente ou configure SAVE_DIR. O solo e a sala são separados. A perda de conexão devolve o jogador à fazenda individual.

Para PostgreSQL ou um banco Supabase, defina DATABASE_URL no ambiente do servidor com a conexão PostgreSQL do projeto e as opções TLS do provedor. Mantenha o segredo fora do cliente e do Git. O processo cria o esquema harvest_private e a tabela rooms se faltarem. Use um banco dedicado e uma função com as permissões necessárias. As ações são processadas no servidor com relógio próprio e bloqueio de linha em transação. O envio aos clientes usa WebSocket. Execute uma instância do servidor pois a lista de conexões fica em memória.

PORT muda a porta padrão 4173. Para disponibilizar a amigos pela internet ou usar como Mini App, hospede o servidor atrás de HTTPS com suporte a WebSocket na rota /room/ e configure APP_ORIGIN com a origem pública exata, sem barra final. Aponte o bot para a URL da aplicação. O SDK cuida da interface do Telegram. Não há autenticação Telegram vinculada a jogadores. Antes de abrir ao público, implemente verificação de identidade no servidor, autorização individual, cotas de criação de salas, expiração de convites, backups e monitoramento.

## Verificação e limites

Execute `npm test` para validar as culturas, economia, expansão, comandos inválidos, posição das estruturas, cercado com 90 segundos simulados e disputa da mesma colheita por dois clientes. Por padrão o teste de sala usa uma pasta temporária. TEST_DATABASE_URL permite repetir o teste em banco descartável e deixa uma sala de teste gravada.

A versão foi testada no Chromium com renderização por software e no PostgreSQL 16 local. A validação de tela móvel foi por simulação de viewport. Faltam ensaios no Telegram em aparelhos reais e conexão com uma instância Supabase hospedada. A renderização usa WebGL 2, sombras de contato para aproximar a oclusão e modelos procedurais. WebGPU e oclusão de tela completa não estão implementados. O mapa tem construções fixas e expansão de lavoura. A cooperação sincroniza a economia e os terrenos. Câmera, animais e partículas são locais, sem avatares de outros jogadores. Os tempos e preços são parâmetros iniciais para testes de equilíbrio.

## Rancho na versão 0.2

O botão Rancho leva a câmera até os três cercados e as duas oficinas ao norte. Toque no local ou escolha Produção. Selecione Lavoura para voltar. Cada cercado contém dois animais e inicia com uma porção de ração. O consumo e a produção são por dupla.

| Local | Ingredientes por lote | Resultado | Tempo |
| --- | --- | --- | --- |
| Fábrica de ração | 2 trigos + 1 milho | 2 rações bovinas | 12 s |
| Fábrica de ração | 2 milhos + 1 cenoura | 2 rações suínas | 15 s |
| Fábrica de ração | 2 trigos + 1 cenoura | 2 rações caprinas | 14 s |
| Curral | 1 ração bovina | 3 leites de vaca | 45 s |
| Chiqueiro | 1 ração suína | 1 trufa negra | 55 s |
| Cabras | 1 ração caprina | 2 leites de cabra | 50 s |
| Queijaria | 2 leites de vaca | 1 queijo minas | 40 s |
| Queijaria | 2 leites de cabra | 1 queijo de cabra | 55 s |
| Queijaria | 2 leites de vaca | 1 manteiga | 25 s |
| Queijaria | 1 leite de vaca + 2 morangos | 2 iogurtes | 60 s |

Cada estação produz um lote por vez. As cinco estações funcionam simultaneamente. Volte ao painel para recolher os produtos quando o tempo acabar. Os itens podem ser vendidos pelo Estoque. O progresso compartilhado é validado pelo servidor. O comportamento visual de cada animal usa trajetórias locais dentro do cercado. A produção é calculada por tempo, independentemente das animações.

O módulo systems/ranch converte partidas antigas quando o jogo encontra o salvamento no mesmo navegador e origem, ou no servidor da sala. Para maximizar a compatibilidade no modo arquivo, guarde uma cópia da edição anterior e abra a nova com o mesmo nome no mesmo caminho. A política de armazenamento de arquivos locais depende do navegador.

## Ajustes da versão 0.3

Na engrenagem, escolha Leve, Médio ou Alto. O perfil fica salvo por navegador. O modo Leve limita a 24 quadros por segundo e desliga sombras dinâmicas, reflexos e partículas ambientais. É o padrão para telas pequenas, aparelhos de toque e inicialização com dados do Telegram. Médio limita a 30 e Alto a 60. Os limites não garantem o desempenho de um aparelho específico.

Estoque mostra o silo. As capacidades são 80, 140, 230, 360 e 550 unidades de culturas. Cada melhoria custa respectivamente 350, 850, 1.800 e 3.500 moedas. As colheitas antigas são preservadas mesmo acima da capacidade. Nesse caso, venda ou processe itens ou amplie o silo antes de colher. Produtos processados e do rancho não ocupam espaço no silo. A evolução é compartilhada na sala.

Para o BotFather, use a URL HTTPS do jogo servido diretamente, com WebSocket seguro para salas. O HTML avulso é para testar o modo individual. Não inclua tokens do bot no cliente.
