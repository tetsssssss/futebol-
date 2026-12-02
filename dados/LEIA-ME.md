# Clubes, jogadores e retratos — 7 ligas europeias + Brasileirão A/B/C

Coletado em 02/12/2026 de **Wikidata** (dados abertos, CC0) e **Wikimedia Commons** (retratos; cada arquivo tem sua licença em `retratoFonte.license` / `author` / `page`). Arquivo: `europa-brasil-wikidata.json`.

**As 7 ligas** (suposição minha; me diga se queria outras): Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Primeira Liga, Eredivisie. Mais Brasileirão Séries A, B e C.

## O que veio (e o que NÃO é completo)
| Liga | Clubes | Jogadores | Com retrato (referência) |
|---|---|---|---|
| Premier League | 20 | 464 | 398 |
| La Liga | 20 | 436 | 288 |
| Serie A | 20 | 350 | 270 |
| Bundesliga | 19 | 292 | 209 |
| Ligue 1 | 18 | 263 | 191 |
| Eredivisie | 18 | 262 | 137 |
| Primeira Liga | 18 | 147 | 82 |
| Brasileirão A | 34* | 337 | 218 |
| Brasileirão B | 22* | 92 | 26 |
| Brasileirão C | 16* | 55 | 14 |

- **Elencos incompletos:** são só jogadores com vínculo atual registrado no Wikidata (sem data de saída, início ≥ 2016, nascidos desde 1984, vivos). Elenco real tem 25–30 por clube; aqui há em média 13–23 (menos na Primeira Liga e no Brasil). Pode haver jogadores que já saíram e não foram baixados no Wikidata.
- **Brasil (*) não é confiável:** a lista de clubes inclui times que não disputam a liga em 2026 (ex.: Joinville, Portuguesa, Goiânia na Série A). Para o Brasil, prefira os dados que o projeto já tem (`data/brasileirao-2026.json`) e trate este arquivo só como complemento. Série B e C têm pouquíssimos jogadores.
- **Retratos:** 1.750 jogadores têm foto indicada no Wikidata; os arquivos **não foram baixados em massa aqui** (o Wikimedia limita o IP deste ambiente: só 25 baixaram). Rode no seu computador: `npm run fotos:eu` (retomável, 1 req/s, ~30 min), que grava em `assets/portraits-eu/<IDdoWikidata>.jpg` (250 px). 1.360 fotos têm licença/autor já registrados; as demais precisam de conferência na página do Commons. Licenças misturam CC BY-SA, CC BY, CC0 e domínio público: ao publicar, cite autor e licença.
- Não há número de camisa, valor de mercado nem atributos. Posições/nacionalidades vêm do Wikidata e podem faltar.
- Fontes **não** usadas: Transfermarkt, SoFIFA/EA e TheSportsDB (termos de uso restritivos / fora da rede permitida). O projeto já usa algumas delas, de forma pessoal, em `docs/PHOTO_SOURCES_2026.md`.

## ligas-30-opta-2026.json (novo)
Registro das 30 ligas do PDF "30 Ligas — Fontes de elencos" (ranking Opta jul/2026): nome, país, nota Opta, temporada e link de consulta do Transfermarkt, todos com data de conferência 02/12/2026. **Não há jogadores, atributos nem retratos aqui** — o próprio PDF avisa que valor de mercado não é habilidade e que imagem pública não é licença. Etapas do PDF (piloto Premier League + Brasileirão + MLS; atributos por percentis com mínimo de minutos; retratos só com autorização; importação idempotente com snapshot) ficam para a fase "ligas, jogadores e retratos", depois do visual.

## Decisão de uso (02/12/2026)
Uso **pessoal**, sem publicação e sem compartilhamento com terceiros (declarado pelo usuário). Por isso, a conferência de licença dos retratos deixa de bloquear o trabalho: dá para baixar e usar fotos de fontes públicas localmente. Regra que continua valendo: **não publicar nem distribuir** o jogo com fotos/nomes reais (inclui ZIP/APK com retratos, repositório público e envio a outra pessoa). Se isso mudar, voltar ao caminho FIFPRO/retratos fictícios. Valor de mercado continua não sendo habilidade.
