export function createNodes(parts) {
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
