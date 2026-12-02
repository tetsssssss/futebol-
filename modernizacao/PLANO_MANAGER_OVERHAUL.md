# Plano de melhoria — "Manager Overhaul" (PDF de 40 áreas) aplicado ao Football Universe v0.15

Base: PDF `FOOTBALL_UNIVERSE_MANAGER_OVERHAUL_OPUS_HIGH` (15 páginas, lido inteiro) + inventário do código em 02/12/2026. O próprio PDF diz que **não inspecionou o código**: as telas são conceituais. Meu inventário abaixo é por busca de palavras nos arquivos (`treinador/`, `src/`, `tests/`): é indício forte, **não** prova de que algo funciona. Itens marcados *(hipótese)* precisam de conferência antes de virar tarefa.

## 1. O que existe hoje × o que o PDF pede (fato × hipótese)
| Área do PDF | Estado observado | Tipo |
|---|---|---|
| Partida 2D/2.5D, táticas, substituições, formações, xG, cartões, lesão em jogo, replay, velocidade | **Existe** (motor, ~190 linhas em `match-engine.js` + `movement.js`, `rules.js`, `discipline.js`); 167 testes passam | fato |
| Ligas, copas, eliminatórias, continental, acesso/descenso, calendário | **Existe** (`league.js`, `cup.js`, `qualifiers.js`, `continental.js`) | fato |
| Save em IndexedDB + exportar/importar | **Existe**; exportar→importar→exportar deu arquivo idêntico (testado); formato `{version:2}` e banco `…-coach-v07` | fato |
| Contratos, salários, orçamento, finanças, diretoria | **Não achei** no Modo Treinador; a palavra aparece só no `src/` (Manager original, 282 linhas em `core.js`) | hipótese: o Manager original tem uma versão simples |
| Treino, comissão técnica, scouting, recrutamento | **Não achei** no Modo Treinador | hipótese |
| Transferências / mercado | Só menção em `continental.js` (provável: vagas continentais, não mercado) | hipótese |
| Moral, personalidade, promessas, imprensa, torcida | **Não achei** (a palavra "imprensa" nos arquivos é "pressão") | hipótese |
| Base/newgens/aposentadoria | **Não achei** | hipótese |
| Caixa de entrada / agenda por dia | **Não achei** (calendário é por rodada) | hipótese |
| Data Hub | Há xG e estatísticas; mapa de finalizações e rede de passes não conferidos | hipótese |
| Visual: tema, tokens, central do treinador, HUD, fotos/escudos | Interface funcional escura; sem tema claro/tokens; fotos parciais (ver `dados/LEIA-ME.md`) | fato + hipótese |
| 3D | Migração PlayCanvas **já autorizada por você** e iniciada (fatia 1 pronta) | fato |

Leitura honesta: o PDF pede ~40 áreas; **mais da metade (finanças, mercado, treino, scouting, moral, base, imprensa, inbox) ainda não existe no Modo Treinador**. Isso é construir, não consertar. Por isso a ordem abaixo começa por proteger o que já funciona.

## 2. Tabela priorizada
Impacto no jogador (1–5) · Esforço (1–5) · Risco para saves · Dependência. Ordenado por impacto ÷ esforço, mas itens de risco "alto" ficam **depois** de migração+backup.

| # | Item (áreas do PDF) | Imp | Esf | Risco save | Depende de |
|---|---|---|---|---|---|
| A | Versionamento do save + migração idempotente + backup automático + importação validada (37) | 5 | 2 | **baixo** (é a proteção) | — |
| B | Suíte de invariantes headless: 22 jogadores, placar = gols válidos, relógio, 10/30/100 partidas e 1/5/10 temporadas por semente; determinismo (38) | 5 | 2 | baixo | — |
| C | Correções P0 da partida que o B revelar: sobreposição, bola presa, eventos duplicados no replay (21, 22, 25) | 5 | 3 | baixo | B |
| D | Central da carreira + caixa de entrada com **eventos reais** (jogo, lesão, suspensão, resultado, fim de temporada) e navegação persistente (04, 26, 27) | 4 | 3 | médio (novo estado `inbox`) | A |
| E | Quadro tático arrastável + prova de efeito por pares de sementes (16, 17) | 4 | 3 | médio | B |
| F | Elenco: condição, lesão/suspensão visíveis, planejador de elenco 1–3 temporadas (06) | 4 | 3 | médio | A |
| G | Contratos + salários + orçamento (base de 12, 14) — **valores estimados e rotulados**, nunca apresentados como reais | 4 | 4 | **alto** | A, F |
| H | Mercado atômico (jogador+contrato+orçamento+histórico mudam juntos ou nenhum) + IA de clubes (12, 13) | 5 | 5 | **alto** | G |
| I | Data Hub só com eventos reais: mapa de finalizações, xG/xGA por jogo (31) | 3 | 2 | baixo | B |
| J | Sistema visual: tokens, tema escuro/claro, português do Brasil, foco/teclado, telas pequenas (26, 28, 34) | 3 | 3 | baixo | — |
| K | HUD pré/pós-jogo, intervalo, painéis recolhíveis (28) | 3 | 3 | baixo | J |
| L | Treino semanal + comissão técnica (09) | 3 | 4 | médio | F, G |
| M | Scouting com incerteza e lista de interesse (11) | 3 | 4 | médio | H |
| N | Moral, personalidade e promessas (08) — traços como parâmetros de jogo, sem inferir por nacionalidade/aparência | 3 | 4 | médio | F |
| O | Base/newgens/aposentadoria com IDs estáveis (10) | 3 | 5 | **alto** | A, G |
| P | Imprensa/torcida/narração textual (30, 33) | 2 | 3 | baixo | D |
| Q | Equilíbrio de longo prazo (35) e otimização/plataformas (36) | 4 | 4 | baixo | B, H |
| R | Gráficos 3D: PlayCanvas (29) — render, câmeras, desempenho em celular **medido** | 3 | 4 | nenhum | trilha paralela |

## 3. Roadmap em etapas (pequenas e reversíveis)
Cada etapa = 1 versão (v0.16, v0.17…), 1 commit, 1 relatório curto. Reverter = voltar o commit + restaurar o backup do save de teste.

**E0 · Linha de base (A+B parte 1).** Objetivo: congelar o que funciona. Arquivos: `tests/`, novo `tests/invariants.test.js`. Prova: 167 testes + invariantes passando em N sementes; hash do save exportado antes/depois. Desfazer: remover o teste novo.
**E1 · Save blindado (A).** Campo `schemaVersion` + migrações numeradas e idempotentes; botão "Backup" antes de migrar; importação rejeita arquivo corrompido sem tocar o save atual. Arquivos: `treinador/storage.js`, `app.js`. Prova: carregar save v0.15 real (exportado hoje) → migrar → exportar → mesmo conteúdo + campos novos com padrão; rodar 2× dá o mesmo resultado (idempotência); falha parcial não corrompe. Risco: baixo. Desfazer: restaurar backup.
**E2 · Partida confiável (B+C).** 100 partidas e 5 temporadas headless por semente: placar = gols válidos, 22 em campo, substituições legais, replay sem duplicar. Corrige só o que o teste provar. Prova: invariantes verdes + equivalência por semente (mesma semente = mesmo resultado antes/depois de cada correção que não deveria mudar o motor).
**E3 · Central + inbox (D) e visual base (J).** Inbox gerado só de eventos que o motor já produz; cada card abre o fluxo real. Prova: captura real em 1440 e 390 px; teclado; estado vazio/erro. Save: novo campo `inbox` com migração (E1).
**E4 · Tática com consequência (E).** Arrastar e soltar + funções; teste A/B: mesma semente, duas táticas, diferenças medidas (posse, finalizações) sem forçar vitória. Prova: tabela de diferenças em ≥200 pares.
**E5 · Elenco e planejador (F) + Data Hub (I).**
**E6 · Contratos e finanças (G).** Valores de salário/orçamento **estimados por fórmula documentada** (não existem no Wikidata/EA aqui) e marcados como estimativa na tela. Migração com padrão + backup obrigatório antes.
**E7 · Mercado atômico (H).** Transação única (aplica tudo ou nada); teste de queda no meio; ID estável do jogador; histórico por evento.
**E8 · Treino, scouting, moral (L, M, N).** Ganho de atributo com teto (sem acúmulo ilimitado).
**E9 · Base e aposentadoria (O); imprensa (P).** Só após E7 estável; população equilibrada verificada por Monte Carlo.
**E10 · Equilíbrio e desempenho (Q) + QA final.** 10/30 temporadas; FPS/memória medidos em aparelho real (ou declarar que não há).
**Trilha R (3D, paralela):** continuar PlayCanvas: medir celular real → poses simples → paridade de câmeras → retirar Babylon só depois.

## 4. Riscos
- **Save (maior risco):** G, H e O mudam o formato do save. Regra: nada disso entra antes de E1; backup automático e migração idempotente; testar com o save real exportado.
- **Dados reais:** não há salários/contratos/valores reais confiáveis aqui; usar estimativas rotuladas. Fotos: licenças misturadas (ver `dados/LEIA-ME.md`).
- **Escopo:** o PDF pede 40 áreas "em uma sessão". Não é realista; aceite = vertical funcional por área, não tudo de uma vez.
- **Ambiente:** testes visuais aqui são em navegador simulado; Android físico não verificado.
- **Dívida técnica:** `dist/` gerado está quebrado (reexportação `export {…}`); o build deve ser consertado antes de qualquer entrega que use `dist`.

## 5. O que fica de fora (por ora)
Narração em áudio/vozes, torcida sonora, VAR, mapa de calor/rede de passes (sem dados de evento suficientes), editores globais de banco de dados, qualquer cópia de interface/arte do Football Manager.

## 6. Ideias extras (não pedidas)
Modo "demitido → desempregado" com ofertas de clubes por reputação · replay compartilhável por semente · relatório pós-jogo exportável · seletor "estilo de jogo do clube" para a IA · painel de "o que mudou desde o último save".

## 7. Primeiro passo recomendado
**E0+E1 juntos:** criar a suíte de invariantes e o versionamento do save com backup. É barato (esforço 2), não muda o jogo e protege tudo que vem depois. Em seguida E2.

## 8. Perguntas (máx. 3) — suposições já usadas
1. O núcleo é o **Modo Treinador** (Brasileirão + Copa), e o Manager original (`src/`) só fornece ideias? *Suponho que sim.*
2. Para contratos/salários/valores, aceita **estimativas rotuladas** em vez de dados reais? *Suponho que sim.*
3. A ordem "proteger save → partida → central/tática → mercado" serve, ou prefere visual primeiro? *Suponho a ordem acima.*

## Atualização 02/12/2026 — visual sobe na fila (decisão do usuário)
Ordem ajustada: **J/K/D (sistema visual, HUD, Central) passam antes de E/F**, e a coleta/ajuste de ligas, jogadores e retratos fica para depois do visual. Feito nesta rodada (patch `006`): tokens de cor (grafite, azul-petróleo, verde-lima, cor do clube), tema escuro/claro opcional (botão na barra lateral, preferência guardada só como conveniência) e **Central da carreira** do Brasileirão com dados reais do save (classificação e zona, pontos, aproveitamento, saldo, forma, tabela ao redor, próximos jogos, últimos resultados, botão Continuar). Testado em 1440 e 390 px, tema escuro e claro, sem erro de página; 170 testes passam (3 novos). **Falta:** aplicar o tema às demais telas (calendário, elenco, partida: ainda usam as cores antigas, só parcialmente cobertas), HUD pré/pós-jogo, Central para Copa/Eliminatórias, caixa de entrada.

## Atualização 02/12/2026 (2) — visual completo + E0/E1 (patch `007`)
**Feito e testado (175 testes passando; antes 170):**
- **Tema claro/escuro nas demais telas** (calendário, tabela, elenco, partida, Copa, Eliminatórias): ~60 regras com tokens substituem cores fixas; capturas desktop 1440 e celular 390, sem rolagem lateral e sem erro de página. *Limite:* só olhei calendário, elenco, partida, Copa e Eliminatórias nos dois temas; Estatísticas, Histórico e Conmebol só passaram por verificação automática de overflow.
- **HUD da partida:** placar de transmissão (cores do clube, placar grande, relógio e fase), **painel pré-jogo** (posição, pontos, V/E/D e forma dos dois clubes, tirados do save) que some ao dar o apito, e **resumo pós-jogo** (gols por jogador e barras de posse, finalizações, no gol, xG, passes e faltas) com os números do relato oficial.
- **E1 — backups do save:** o IndexedDB passa a guardar (a) o save apagado por "Novo campeonato" (antes era perdido) e (b) 3 backups rotativos a cada 10 gravações. Rodapé > **Backups** lista e restaura (com confirmação). Teste ponta a ponta em navegador: jogar 4 rodadas → Novo campeonato → Backups → Restaurar volta ao 7º lugar, 7 pts (`qa/backup-e2e.cjs`). Sem mudar o formato do save, então nenhuma migração foi necessária.
- **E0 — invariantes (`tests/invariants.test.js`):** em 60 partidas, placar = gols do relato, no gol ≤ finalizações, passes certos ≤ tentados, 7–11 em campo, ≤5 trocas, posse ≈ 100%, 90 min; resumo persistido soma o placar; determinismo por semente.
**Também feito:** painel de **intervalo** (mesmos números do pós-jogo, some ao retomar) e auditoria automática de contraste (`qa/contraste-tema.cjs`: nenhum texto abaixo de 3:1 nas 7 abas, claro e escuro; corrigidos 2 casos). **Falta no visual:** caixa de entrada com eventos reais. **Próximo (E2):** confiabilidade da partida (retomar jogo salvo no meio, lesões/cartões no HUD).
**Não testado:** aparelho Android real; desempenho do PlayCanvas em celular; backup entre abas simultâneas.

## Atualização 02/12/2026 (3) — E2 parcial: confiabilidade da partida
- **Retomar jogo salvo no meio:** já funcionava no motor (o relógio voltava ao mesmo minuto após recarregar), mas a tela caía na Central e o botão "Continuar" dava erro. Agora, ao recarregar com partida em andamento, o jogo abre em *Partida ao vivo* com aviso "retomada de onde parou (N')"; a Central mostra "Retomar partida · N'"; e `startOne` com jogo em curso só abre a partida (sem erro). Verificado no navegador: 13:56 antes e depois de recarregar.
- **Alertas do elenco no HUD:** expulsos, lesionados, amarelos (risco de expulsão) e cansaço ≥75%, ordenados por gravidade, direto do estado da partida (+1 teste; total 176).
- **Falta em E2:** pausa tática automática em lesão/expulsão; teste de retomada no meio com tática alterada; reforçar o aviso de "dois cartões amarelos".

## Atualização 02/12/2026 (4) — E2 concluído
- **Pausa automática** quando seu time tem expulsão ou lesão: o jogo para, a faixa de evento fica vermelha ("⏸ Pausa: Cartão vermelho para … Ajuste tática ou substituição e clique em Continuar"). Só no modo "Continuar" (simular até o fim não para). Verificado no navegador: pausou aos 18:52 numa expulsão e retomou ao clicar.
- **Retomada com tática alterada:** formação 4-3-3, mentalidade ofensiva e pressão 88 voltam idênticas após recarregar (relógio 08:00 igual). Scripts de navegador em `modernizacao/*-e2e.cjs` (precisam do servidor em 127.0.0.1:4173).
- Amarelo: o aviso "risco de expulsão" fica no painel de alertas do elenco. Testes: 176 passando.
**Próximo: E3** (formação/funções/escalação com impacto visível na Central e na tática).

## Atualização 02/12/2026 (5) — E3 (primeira fatia) + PDF das 30 ligas
- **Resumo da escalação** na aba Elenco (`treinador/lineup.js`): força do XI, goleiro/defesa/meio/ataque, condição média e avisos (≠11, sem goleiro, indisponível, cansado ≥35%). Atualiza ao trocar titulares. Só usa dados que o save já tem. +1 teste (177) e `qa/escalacao-e2e.cjs`.
- **PDF "30 Ligas":** transcrito para `dados/ligas-30-opta-2026.json` (30 competições, nota Opta jul/2026, temporada, link Transfermarkt). Sem jogadores/atributos/retratos: o PDF os exclui de propósito. Segue para a fase de dados (piloto Premier League + Brasileirão + MLS).
**E3 falta:** funções por jogador, instruções por linha, comparação de formações e escolha por posição no campo.

## Atualização 02/12/2026 (6) — E3: comparação de formações
Aba Elenco > "Comparar formações": para cada formação, força média do melhor XI disponível (sem lesionados/suspensos) e quantos jogadores ficam fora de posição, com a mesma regra de encaixe do motor (`buildSquad`). Exemplo no save novo: 4-2-3-1 = 78 (0 fora), 4-3-3 = 77, 3-5-2 = 76, 4-4-2 = 75 (2 fora). É estimativa por overall, não previsão de resultado. 178 testes. **E3 falta:** funções por jogador, instruções por linha, escolha por posição no campo.

## Atualização 02/12/2026 (7) — E3: instrução por linha
Seletor "Instrução por linha" na partida: defender/apoiar/atacar/padrão para toda a defesa, meio ou ataque (goleiro fora), com um aviso no relato. +1 teste (179), `qa/instrucao-linha-e2e.cjs`. ZIP/APK desta rodada **não** foram versionados (contêm dados reais; aguarda decisão sobre repositório privado). **E3 falta:** funções por jogador antes do jogo; posição no campo.

## Atualização 02/12/2026 (8) — E3: função por jogador antes do jogo
Aba Elenco: cada titular de linha tem seletor Função (padrão/defender/apoiar/atacar), guardado no save (`coachDuties`, campo novo e opcional; saves antigos seguem válidos) e aplicado ao iniciar a partida. Verificado: 10 seletores, persiste após recarregar, entra no relato ("Léo Ortiz: função atacar."). 179 testes. ZIP/APK entregues pelo chat.
