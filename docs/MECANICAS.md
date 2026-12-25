# Mecânicas, arsenal e visual

Detalhe do que o [README](../README.md) resume. Os números de balanceamento vivem em `src/shared/balance.ts` e `src/shared/weapons.ts`.

## Arsenal (CS 1.6)

Armas são grátis no menu **B** (compra só no spawn, como no CS): AK-47, M4A1,
AWP (com zoom), MP5, XM1014, M3, M249 · Deagle, USP, Glock · faca. Precisão cai
andando/pulando e melhora agachado; recuo acumula por rajada.

## Mecânicas herdadas dos addons

- **Rounds com modos sorteados** (sem repetir consecutivo, como
  `zp_prevent_consecutive_modes`): Infection, Multi, Swarm, Nemesis, Survivor,
  Plague, Armageddon.
- **Infecção**: 1º zumbi com Fúria (+30% speed, +25% dano por 10s), humano morto
  vira zumbi no respawn, último humano recebe bônus de herói.
- **7 classes zumbis**: Clássico, Runner (frenesi), Tank (salto+choque), Boomer
  (explode ao morrer), Smoker (língua puxa), Spitter (ácido em área), Witch
  (garra 200).
- **5 classes humanas**: Assault, Médico (cura área), Heavy (250HP, rage),
  Fantasma (invisível), Doom Slayer (berserk, nível 8).
- **Itens extras (menu B)**: adrenalina, medkit, granada de fogo, granada de
  gelo, pipe bomb, colete, instinto/regeneração/fúria/investida zumbi.
- **Economia AP**: começa com 1000; kill +3AP (zumbi)/+2AP (humano), dano 1/500,
  infecção +1, drop físico de ammo pack ao matar zumbi, vitória +3.
- **Movimento estilo Source/CS**: fricção, aceleração no ar (air-strafe), teto anti-bhop 1,2×, coyote time,
  pulo só na borda de subida. Servidor e cliente usam o mesmo `stepMovement`.
- **Física**: granadas quicam/rolam em paredes e caixas (`src/shared/bounce.ts`), cuspe do Spitter explode no impacto;
  no cliente cartuchos de latão e destroços de explosão são corpos rígidos que colidem com o mapa, e cadáveres
  deslizam/tombam na direção do golpe.
- **Knockback por arma** com multiplicador por classe (Tank/Nemesis quase imunes).
- **"A Praga" narra**: mensagens em 1ª pessoa com humor brasileiro nos eventos.
- **Killstreaks**: 3 IMPAREÁVEL, 5 DOMINADOR, 7 DEUS DO ZP.

## HUD, mapa e viewmodel (visual)

- **HUD v2**: layout em painéis chanfrados (fonte Rajdhani), radar circular rotativo (aliados sempre, inimigos por proximidade),
  bússola, placar de round com contagem de zumbis/humanos, vida/colete em barras segmentadas com "fantasma" de dano,
  anel de habilidade, munição com pips do carregador, aviso de recarga e slots com nome da arma.
- **Mapa à noite**: texturas PBR (Poly Haven, CC0), céu estrelado com lua (HDRI `moonlit_golf` convertido) e luar com sombras;
  72 lanternas de parede (laranja, holofotes frios nos spawns humanos, vermelho/verde tóxico nos zumbis), fogueiras em barris,
  letreiros de néon e brilho/bloom. Um pool fixo de PointLights reais segue as fontes mais próximas (o número de luzes do shader
  nunca muda). **F** liga/desliga a lanterna do humano. Props 3D (barris, pneus, sacos de cimento, galões) ao pé das paredes. Desktop: AO (GTAO) + bloom leve e MSAA;
  `?fx=0` desliga o pós-processamento (mobile já vem desligado).
- **Viewmodel**: passe de render próprio (FOV 62, depth limpo — a arma não atravessa parede), inércia por mola amortecida ao
  mover o mouse, inclinação ao andar de lado, pose de corrida, impacto ao pousar, fumaça do cano e recarga em fases
  (mão esquerda troca o carregador no tempo real da arma).
