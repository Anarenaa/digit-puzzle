function createNodes(parts) {
  const byFirst2 = new Map();
  const nodes = [];

  parts.forEach((value, idx) => {
    const first2 = value.slice(0, 2);
    nodes.push({
      idx,
      value,
      first2,
      last2: value.slice(-2),
      next: [],
      inDegree: 0,
    });
    if (!byFirst2.has(first2)) {
      byFirst2.set(first2, []);
    }
    byFirst2.get(first2).push(idx);
  });

  nodes.forEach((node) => {
    byFirst2.get(node.last2)?.forEach((nextIdx) => {
      if (nextIdx === node.idx) return;

      node.next.push(nextIdx);
      nodes[nextIdx].inDegree++;
    });
  });

  return nodes;
}

function calcMaxSteps(n, nodes) {
  const edgesCount = nodes.reduce((sum, node) => sum + node.next.length, 0);
  return Math.min(4_000_000, Math.max(50_000, n * 5_000 + edgesCount * 10_000));
}

function runDfs(ctx, current, used) {
  if (++ctx.steps > ctx.maxSteps) return;
  if (current.length > ctx.bestIndices.length) {
    ctx.bestIndices = [...current];
  }
  if (ctx.bestIndices.length >= ctx.maxPossible) return;

  const tail = ctx.nodes[current[current.length - 1]];

  for (const nextIdx of tail.next) {
    if (used[nextIdx] || ctx.steps > ctx.maxSteps) continue;
    used[nextIdx] = true;
    current.push(nextIdx);
    runDfs(ctx, current, used);
    current.pop();
    used[nextIdx] = false;
  }
}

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
    nodes.filter((node) => node.next.length > 0 || node.inDegree > 0).length,
  );

  const ctx = {
    nodes,
    maxPossible,
    maxSteps: calcMaxSteps(n, nodes),
    steps: 0,
    bestIndices: [0],
  };

  const startOrder = nodes
    .filter((node) => node.next.length > 0)
    .sort((a, b) => a.inDegree - b.inDegree)
    .map((node) => node.idx);

  for (const startIdx of startOrder) {
    if (ctx.steps > ctx.maxSteps || ctx.bestIndices.length >= maxPossible)
      break;
    const used = Array(n).fill(false);
    used[startIdx] = true;
    runDfs(ctx, [startIdx], used);
  }

  return formatResult(nodes, ctx.bestIndices);
}
