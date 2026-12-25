# AGENTS.md

A Praga: multiplayer 3D browser game. A Vite/Three.js client and an authoritative Node WebSocket server share map, movement and weapon code. The UI, the docs and the in-game text are in Brazilian Portuguese.

## Commands

```bash
npm ci
npm run build        # tsc for the server (dist-server/), then vite build (dist/)
npm start            # :8080, serves dist/ and /ws; needs the build
npm run dev          # Vite on :5173; proxies /ws and /rooms to :8080, so keep npm start running
npm run typecheck    # client and server
npm test             # vitest run, about 2 s
npx vitest run test/loadout.test.ts   # one suite
npm run play         # build + server + LAN address
```

Before a PR: `npm run typecheck && npm test && npm run build`. For anything visible, also open the game: `/dev-viewer.html` shows the characters and `/dev-viewmodel.html?w=m4a1&c=assault` the first person view.

## Where things live

| Change | File |
|---|---|
| Classes, items, AP economy, round modes, killstreaks | `src/shared/balance.ts` |
| Weapon damage, spread, recoil | `src/shared/weapons.ts` |
| Movement (server and client prediction) | `src/shared/movement.ts` |
| Map geometry and spawns | `src/shared/map.ts` |
| Network messages | `src/shared/protocol.ts` |
| Game tick, buying, spawning | `src/server/game.ts` |
| Hits, abilities, projectiles | `src/server/combat.ts`, `abilities.ts`, `physics.ts` |
| Rounds, narrator lines | `src/server/rounds.ts`, `narrator.ts` |
| Rooms, HTTP routes, connection limits | `src/server/lobby.ts`, `index.ts` |
| Bots and pathfinding | `src/server/bots.ts`, `nav.ts` |
| HUD, buy menu, touch controls | `src/client/hud.ts`, `shop.ts`, `touch.ts`, `style.css` |
| Scene, lights, characters, viewmodel | `src/client/render/` |

Longer notes: `docs/MECANICAS.md` (rules and visuals), `docs/ONLINE.md` (architecture and hosting), `docs/PESQUISA*.md` (asset research).

## Gotchas

- `src/shared/movement.ts` runs on both sides. A fork of that logic in the client or the server makes players rubber-band.
- The server is authoritative: validate every client message there. The client only predicts and draws.
- Server and shared code compile as NodeNext, so imports need the `.js` extension.
- Vitest runs in the `node` environment, with no DOM. Client tests stub only what they touch.
- Every control needs a touch path too. `body.mobile` in `style.css` is the phone layout; check it at 844 x 390 and 667 x 375.
- Rooms live in process memory: run one instance only.
- Per-IP limits read the last `X-Forwarded-For` entry; earlier ones can be forged by the client.
- `scripts/ws-smoke*.mjs` are manual and always connect to `localhost:8080`.
- Server env vars: `PORT`, `MAX_CONN_PER_IP`, `MAX_CONN_TOTAL`.
- Models under `public/models` have their own licences (README, Créditos). Record the source of any new asset there.

## Conventions

- Conventional commits with scope: `fix(server): ...`.
- A push to `master` publishes the Docker image (`deploy.yml`).
- `validate.yml` calls the reusable workflow in `juninmd/base-actions`; `sast.yml`, `security.yml` and `comments-scan.yml` scan code, history and comments.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.
