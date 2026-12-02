function setUsed(used, indices, flag) {
  for (const idx of indices) {
    used[idx] = flag;
  }
}

export function runDfs(nodes, startIdx, used, direction, maxSteps) {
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

export function improveChain(nodes, initialChain, used, stepLimit = 300) {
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
