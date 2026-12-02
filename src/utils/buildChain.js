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
      prev: [],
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
      nodes[nextIdx].prev.push(node.idx);
    });
  });

  return nodes;
}

function setUsed(used, indices, flag) {
  for (const idx of indices) {
    used[idx] = flag;
  }
}

function formatResult(nodes, bestIndices) {
  const chainArr = bestIndices.map((idx) => nodes[idx].value);
  const chain = chainArr
    .map((part, idx) => (idx === 0 ? part : part.slice(2)))
    .join('');

  return { chain, chainArr, chainCount: chainArr.length };
}

function runDfs(nodes, startIdx, used, direction, maxSteps) {
  let best = [];
  let steps = 0;
  const current = [];

  function dfs(nodeIdx) {
    if (++steps > maxSteps) return;

    if (current.length > best.length) {
      best = [...current];
    }

    for (const neighborIdx of nodes[nodeIdx][direction]) {
      if (used[neighborIdx] || steps > maxSteps) continue;

      used[neighborIdx] = 1;
      current.push(neighborIdx);
      dfs(neighborIdx);
      current.pop();
      used[neighborIdx] = 0;
    }
  }

  dfs(startIdx);

  return direction === 'prev' ? best.reverse() : best;
}

function tryImproveSide(nodes, best, used, direction, stepLimit) {
  const isTail = direction === 'next';
  const start = isTail ? best.length - 1 : 0;
  const step = isTail ? -1 : 1;

  for (let i = start; i >= 0 && i < best.length; i += step) {
    const cutStart = isTail ? i + 1 : 0;
    const removed = isTail ? best.slice(i + 1) : best.slice(0, i);
    setUsed(used, removed, 0);
    const ext = runDfs(nodes, best[i], used, direction, stepLimit);
    if (ext.length > removed.length) {
      setUsed(used, ext, 1);
      best.splice(cutStart, removed.length, ...ext);
      return true;
    } else {
      setUsed(used, removed, 1);
    }
  }
  return false;
}

function improveChain(nodes, initialChain, used, stepLimit = 300) {
  const best = [...initialChain];
  used.fill(0);
  setUsed(used, best, 1);
  let improved = true;

  while (improved) {
    improved =
      tryImproveSide(nodes, best, used, 'next', stepLimit) ||
      tryImproveSide(nodes, best, used, 'prev', stepLimit);
  }

  return best;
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
    300,
    Math.floor(60_000 / Math.max(1, startOrder.length)),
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
    bestIndices = improveChain(nodes, bestIndices, used, 300);
  }

  return formatResult(nodes, bestIndices);
}
