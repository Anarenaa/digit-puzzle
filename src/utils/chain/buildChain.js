import { createNodes } from './graph';
import { improveChain, runDfs } from './search';

const TOTAL_DFS_BUDGET = 60_000;
const MIN_STEPS_PER_START = 300;
const IMPROVE_STEP_LIMIT = 300;

function formatResult(nodes, bestIndices) {
  const chainArr = bestIndices.map((idx) => nodes[idx].value);
  const chain = chainArr
    .map((part, idx) => (idx === 0 ? part : part.slice(2)))
    .join('');

  return { chain, chainArr, chainCount: chainArr.length };
}

export function buildChain(numbersString) {
  const parts = numbersString.split(/[,\s]+/).filter(Boolean);
  const n = parts.length;
  if (!n) return { chain: '', chainArr: [], chainCount: 0 };

  const nodes = createNodes(parts);
  const maxPossible = Math.max(
    1,
    nodes.filter((node) => node.next.length || node.prev.length).length,
  );

  const startOrder = nodes
    .filter((node) => node.next.length > 0)
    .sort((a, b) => a.prev.length - b.prev.length)
    .map((node) => node.idx);

  const maxStepsPerStart = Math.max(
    MIN_STEPS_PER_START,
    Math.floor(TOTAL_DFS_BUDGET / Math.max(1, startOrder.length)),
  );

  let bestIndices = [0];
  const used = new Uint8Array(n);

  for (const startIdx of startOrder) {
    if (bestIndices.length >= maxPossible) break;

    used.fill(0);
    used[startIdx] = 1;
    const ext = runDfs(nodes, startIdx, used, 'next', maxStepsPerStart);
    if (1 + ext.length > bestIndices.length) {
      bestIndices = [startIdx, ...ext];
    }
  }

  if (bestIndices.length < maxPossible) {
    bestIndices = improveChain(nodes, bestIndices, used, IMPROVE_STEP_LIMIT);
  }

  return formatResult(nodes, bestIndices);
}
