# Digit Puzzle

A puzzle where number fragments are connected by matching their first and last
two digits.

## Hosted version

[digit-puzzle-three.vercel.app](https://digit-puzzle-three.vercel.app/)

## Run locally

You need Node.js and npm.

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`).

## Tests and production build

```bash
npm test                 # run unit tests
npx vitest bench --run   # run performance benchmark
npm run lint             # lint the codebase
npm run build            # create a production build in dist/
npm run preview          # preview the production build locally
```

Run `npm run build` before `npm run preview`.

## Algorithm

The chain-building logic is organized in [`src/utils/chain/`](./src/utils/chain/):

- [`buildChain.js`](./src/utils/chain/buildChain.js) — main orchestration and result formatting;
- [`graph.js`](./src/utils/chain/graph.js) — `O(N + E)` directed graph construction using `Map`;
- [`search.js`](./src/utils/chain/search.js) — DFS search (`runDfs`) and head/tail refinement (`improveChain`);
- [`buildChain.test.js`](./src/utils/chain/buildChain.test.js) — unit tests;
- [`buildChain.bench.js`](./src/utils/chain/buildChain.bench.js) — performance benchmark (recorded in [`MEASUREMENTS.md`](./MEASUREMENTS.md)).

Iterations of the algorithm are available in the Git history:

- `625ade8` — initial greedy chain builder;
- `4ec64df` — extended the search with DFS and backtracking for longer chains;
- `dec724c` — precomputed adjacency lists and adaptive step limit;
- `6b7ba93` — replaced `O(N^2)` nested loop in `createNodes` with `Map`;
- `8e1a8c0` — switched DFS to forward-only traversal with `inDegree` start ordering;
- `9abeee3` — switched from global to per-start DFS step budget;
- `dfc8a86` — restored longer chains by extending head and tail and reusing `Uint8Array`;
- `04a50c3` — split the algorithm into modular files under `src/utils/chain/`.

View the commit history with `git log --oneline`.

## AI assistance

AI tools were used to discuss implementation approaches based on my ideas, explain alternative solutions, generate most of the UI styling, and assist with the README and unit tests. I made the final implementation decisions and verified the project with `npm test`, `npm run lint`, and `npm run build`.