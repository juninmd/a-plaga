<div align="center">

# A PRAGA

**Zumbis contra humanos em 3D, multiplayer, direto no navegador.**<br/>
Inspirado no Zombie Plague 5.0 do CS 1.6: quem morre vira zumbi. Bots completam a sala até 8, então dá para jogar sozinho.

[![Validate](https://img.shields.io/github/actions/workflow/status/juninmd/a-plaga/validate.yml?style=flat-square&label=validate)](https://github.com/juninmd/a-plaga/actions/workflows/validate.yml)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?style=flat-square&logo=threedotjs)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Node](https://img.shields.io/badge/Node-24-5fa04e?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)

[Rodar](#rodar-agora) · [Controles](#controles) · [Salas](#salas-online) · [Como funciona](#como-funciona) · [Hospedar](docs/ONLINE.md) · [Mecânicas](docs/MECANICAS.md)

<img src=".github/assets/screenshots/jogo.png" alt="Humano com M4A1 num corredor do mapa à noite, com radar, vida, munição e um zumbi à frente" width="860" />

</div>

> "A infecção tem voz." Identidade herdada do GAME_DESIGN.md dos [zplague-addons](https://github.com/juninmd/zplague-addons).

## Rodar agora

Requer Node.js 24 e npm.

```bash
npm ci          # instala pelo package-lock.json
npm run play    # build + servidor; imprime http://<IP-do-PC>:8080
```

Abra `http://localhost:8080`, digite um nome e entre. O endereço com o IP serve para outro PC ou celular da mesma rede Wi‑Fi. Se não abrir, libere a porta 8080 no firewall (no Windows, o `node.exe`).

## Tour

| | |
|---|---|
| <img src=".github/assets/screenshots/zumbi.png" alt="Primeira pessoa do zumbi, com braços apodrecidos e garras" /> | <img src=".github/assets/screenshots/menu.png" alt="Menu com nome, botão jogar agora e salas online sobre o mapa" /> |
| **Jogue dos dois lados.** Morreu para a horda, volta com garras e 3000 de vida. | **Entre em segundos.** Nome, sala pública ou código privado, sem conta. |
| <img src=".github/assets/screenshots/compra.png" alt="Menu de compra com AK-47, M4A1, AWP e M249" /> | <img src=".github/assets/screenshots/placar.png" alt="Placar da rodada com lado, abates, infecções e mortes" /> |
| **Compra estilo CS** <kbd>B</kbd>. Armas grátis no spawn; itens extras custam ammo packs. | **Placar** <kbd>Tab</kbd>. Abates, infecções e mortes de cada lado. |

**No celular**, em paisagem, com analógico e botões de toque:

<img src=".github/assets/screenshots/celular.png" alt="Jogo no celular com analógico à esquerda, botões de ação à direita, vida e munição embaixo" width="760" />

### Classes

![Cinco classes humanas e o Survivor lado a lado](.github/assets/screenshots/humanos.png)

| Humano | Vida | Habilidade (<kbd>E</kbd>) |
|---|---|---|
| Assault | 100 | Granada de fogo |
| Médico | 100 | Cura 50 HP dos aliados em área |
| Heavy | 250 | Rage: +50% de velocidade por 5 s |
| Fantasma | 100 | Invisível por 5 s |
| Doom Slayer (nível 8) | 120 | Berserk: +60% de velocidade por 4 s |

![Sete classes de zumbi e o Nemesis lado a lado](.github/assets/screenshots/zumbis.png)

| Zumbi | Vida | Marca |
|---|---|---|
| Clássico | 3000 | Equilibrado |
| Runner | 1200 | Frenesi de velocidade |
| Tank | 4000 | Salto com choque |
| Boomer | 1500 | Explode ao morrer |
| Smoker | 2500 | Puxa com a língua |
| Spitter | 2000 | Ácido em área |
| Witch | 3000 | Garra de 200 |

As rodadas sorteiam entre 7 modos, sem repetir o anterior: Infection, Multi, Swarm, Nemesis, Survivor, Plague e Armageddon. Regras, economia, arsenal e física: [docs/MECANICAS.md](docs/MECANICAS.md).

## Controles

| Ação | Tecla | Ação | Tecla |
|---|---|---|---|
| Mover | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Habilidade | <kbd>E</kbd> |
| Mirar e atirar | mouse, clique | Lanterna | <kbd>F</kbd> |
| Zoom (AWP) | botão direito | Trocar arma | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> ou roda |
| Pular | <kbd>Espaço</kbd> | Comprar | <kbd>B</kbd> |
| Agachar | <kbd>Ctrl</kbd> ou <kbd>C</kbd> | Placar | <kbd>Tab</kbd> |
| Recarregar | <kbd>R</kbd> | Chat | <kbd>Enter</kbd> |

No celular: o lado esquerdo move, arrastar no direito mira, e os botões atiram, pulam, agacham, recarregam, trocam de arma e usam a habilidade. PC fraco: `?fx=0` no endereço desliga os efeitos.

## Salas online

- **Jogar agora** entra na sala pública mais cheia e abre outra se lotar.
- **Criar sala privada** gera um código de 5 letras e o link `?sala=CODIGO`; clique no código no HUD para copiar.
- Cada sala é uma partida própria, com até 10 humanos. São até 24 salas por servidor.
- Se a conexão cair, o cliente volta sozinho para a mesma sala.

## Como funciona

O servidor decide tudo, 20 vezes por segundo. O cliente prevê o próprio movimento com o mesmo código do servidor e corrige a diferença.

```mermaid
flowchart LR
  subgraph Navegador["Navegador (src/client)"]
    I[input.ts / touch.ts] --> P[predict.ts]
    P --> R[render/ com Three.js]
    N[net.ts] --> IN[interp.ts] --> R
    N --> H[hud.ts / shop.ts]
  end
  subgraph Servidor["Node (src/server)"]
    W[index.ts: HTTP e /ws] --> L[lobby.ts: salas]
    L --> G[game.ts: 20 ticks/s]
    G --> C[combat.ts, abilities.ts, rounds.ts]
    B[bots.ts + nav.ts] --> G
  end
  I -- "input" --> W
  G -- "snapshot" --> N
  M[["src/shared: mapa, movimento, armas, protocolo"]] -.-> P
  M -.-> G
```

| Rota | Uso |
|---|---|
| `/` | cliente compilado (`dist/`) |
| `/ws` | WebSocket do jogo |
| `/rooms` | salas públicas em JSON |
| `/health` | estado, número de salas e de jogadores |

| Variável | Padrão | Uso |
|---|---|---|
| `PORT` | `8080` | porta do servidor |
| `MAX_CONN_PER_IP` | `8` | conexões por IP |
| `MAX_CONN_TOTAL` | `300` | conexões no total |

## Desenvolver

```bash
npm ci                 # dependências
npm run build          # dist-server/ (Node) e dist/ (cliente)
npm start              # servidor em :8080; precisa do build
npm run dev            # em outro terminal: cliente Vite em :5173, com proxy para :8080
npm test               # Vitest
npm run typecheck      # cliente e servidor
```

Com `npm run dev`, `/dev-viewer.html` mostra as classes e `/dev-viewmodel.html?w=m4a1&c=assault` a primeira pessoa (`team=zombie&w=claws` para o zumbi).

## Publicação

O push em `master` publica `ghcr.io/juninmd/a-plaga:latest` (`deploy.yml`). Os manifests Kubernetes ficam em `juninmd/app-charts`, pasta `a-plaga/`. Outras hospedagens e limites: [docs/ONLINE.md](docs/ONLINE.md). A CI usa os workflows de `juninmd/base-actions`: validação, SAST e varredura de segredos.

## Créditos

- Modelos 3D das armas: **Ultimate Guns Pack** de [Quaternius](https://quaternius.com/packs/ultimategun.html)
  (arquivos OBJ convertidos para GLB em `public/models/weapons/`). A página do pack aponta para
  [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) e o site distribui os packs sob a
  [Quaternius Asset License](https://quaternius.com/license.html): uso livre em projetos pessoais e
  comerciais, sem obrigação de crédito, sem redistribuir os modelos como produto avulso.
- Personagem (humanos e zumbis): **Soldier.glb** (rig Mixamo "Vanguard") dos exemplos do
  [three.js](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf), em `public/models/characters/`.
  Assets Mixamo são gratuitos para uso em jogos, mas não podem ser redistribuídos avulsos — para um lançamento
  comercial troque por um personagem próprio/licenciado (basta manter os nomes dos ossos `mixamorig*`).
  As skins por classe são tintas/materiais aplicados sobre o mesmo modelo (`src/client/render/models/characters.ts`).
- Texturas PBR, HDRI do céu e props 3D do mapa: [Poly Haven](https://polyhaven.com) (CC0) — `public/textures`, `public/env/sky_night.jpg` (de `moonlit_golf`), `public/models/props`.
- Sons e demais assets são procedurais (gerados em código). Pesquisa de HUD/mapa/viewmodel: `docs/PESQUISA-VISUAL.md`.
- Pesquisa de frameworks/assets: `docs/PESQUISA.md`. Visualizadores (com `npm run dev`): `/dev-viewer.html` (skins) e `/dev-viewmodel.html?w=m4a1&c=assault` (primeira pessoa; `team=zombie&w=claws` para zumbi).
- Primeira pessoa: braços e luvas do mesmo soldado (malha só dos braços, IK de 2 ossos até as empunhaduras da arma); zumbis têm braços rasgados com garras. Zumbis em 3ª pessoa: cabeça apodrecida com olhos brilhantes, sangue/necrose por shader e acessórios por classe (espinhos do Tank, bolsa de bile do Boomer, chifres do Nemesis…).
