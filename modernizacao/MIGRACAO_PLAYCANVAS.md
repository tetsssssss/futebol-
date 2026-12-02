# Migração do 2.5D/3D: Babylon.js → PlayCanvas (engine)

Início: 02/12/2026. Estado: **fase 1 concluída (fatia vertical em navegador headless)**; o resto é plano. O GLB anexado segue fora do escopo; os modelos usados são os 8 `.glb` internos de `assets/3d/` (gerados pelo próprio projeto).

## Decisão (e a ressalva)
Usei o **engine PlayCanvas como biblioteca** (`playcanvas@2.24.3`, licença MIT, npm), copiado para `assets/vendor/playcanvas.min.mjs` (2,9 MB; ~750 KB com gzip). **Não usei o Editor web do PlayCanvas** (conta, projeto na nuvem e limites/preços a conferir no site oficial). Ganhos: carrega **offline** (sem CDN, vale também para o APK), sem conta, versão fixa e auditável. Custo: perdemos o editor visual; cena e câmera continuam em código. Se você preferir o Editor, o `renderer-pc.js` serve de base para os scripts.

## Fase 1 — feito (evidência: `evidencias/pc_*.png`)
- `treinador/renderer-pc.js`: mesmo contrato do Babylon (`draw/resize/camera/options/hit/stats/destroy`), consumindo a mesma vista da partida (nunca altera o estado). Campo, 2 gols, 4 bandeiras, arquibancada, bola, 22 atletas com uniformes por time/goleiro, anel de posse/seleção, números e plaquetas de nome, 3 câmeras (transmissão, tática, bola) com a mesma lógica de enquadramento, sombras.
- `viewer.js` (patch `005`): para o modo 2.5D tenta **PlayCanvas → Babylon (CDN, reserva) → 2D**. Nada foi apagado; reversão = restaurar `viewer.js.orig`.
- Seleção de atleta por **projeção na tela** (sem física): clique em 1280 px e 390 px selecionou "Carlos Coronel · GK".
- 167 testes continuam passando; sem erro de página nas execuções.

## Limites desta fase
- Testado só em Chromium headless com **WebGL por software** (SwiftShader): vale para "renderiza e não dá erro", **não** para desempenho. FPS/aquecimento em celular real: não medidos.
- **Sem animação**: o `player.glb` tem esqueleto mas nenhum clipe; os atletas aparecem na pose-base, deslizando (igual ao Babylon).
- Números/nomes são pequenos na câmera de transmissão em telas estreitas (mesmo desenho do Babylon).
- Não conferi lado a lado com o Babylon (CDN bloqueada aqui): não afirmo equivalência visual.
- O `dist/` do projeto continua quebrado (achado anterior); o APK usa o código-fonte.

## Próximas fases (propostas)
2. Medir no celular real (FPS, memória, bateria) com `stats()` e decidir resolução (`maxPixelRatio`), sombras e LOD · 3. Poses simples sem clipes (inclinação ao correr, queda, defesa do goleiro) por transformação dos ossos, se couber · 4. Paridade de câmeras e HUD (zoom, foco automático, replay) · 5. Retirar o Babylon só depois de 2–4 validados · 6. Ajustes de arte (luz, gramado, torcida) · 🆕 modo de qualidade automático por FPS medido.
