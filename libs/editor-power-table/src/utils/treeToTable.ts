/* eslint-disable no-param-reassign */
type BaseNode = {
  rowspan?: number;
  colspan?: number;
  depth?: number;
};

export type Element<TElement> = BaseNode &
  TElement & {
    children: Array<Element<TElement>>;
  };

function hasChildren<TElement>(n: Element<TElement>): boolean {
  return n.children.length > 0;
}

function traversalRowSpan<TElement>(
  tree: Element<TElement>
): Element<TElement> {
  if (!hasChildren(tree)) {
    return {
      ...tree,
      rowspan: 1,
      depth: 1,
    };
  }
  const res = {
    ...tree,
    rowspan: 0,
    depth: 0,
    children: [],
  } as Element<TElement>;
  for (const node of tree.children) {
    const nSpan = traversalRowSpan(node);
    res.children.push(nSpan);
    res.rowspan = (res.rowspan || 0) + (nSpan.rowspan || 0);
    res.depth = Math.max(res.depth || 0, (nSpan.depth || 0) + 1); // parentNode - current
  }
  return res;
}

function traversalColSpan<TElement>(
  tree: Element<TElement>,
  pDepth = 0
): Element<TElement> {
  if (!pDepth) {
    tree.colspan = 1;
  } else {
    tree.colspan = pDepth - (tree.depth || 0);
  }
  if (hasChildren(tree)) {
    tree.children.forEach((child, index) => {
      tree.children[index] = traversalColSpan(child, tree.depth || 0);
    });
  }
  return tree;
}

function traversalToTable<TElement>(
  root: Element<TElement>
): Array<Element<TElement>>[] {
  if (!hasChildren(root)) {
    throw new Error('Expected root to be element with children');
  }
  const res: Array<Element<TElement>[]> = [];
  const toArray = (tree: Element<TElement>, i: number, p = 0) => {
    if (p > 0) {
      for (let j = 0; j < (tree.rowspan || 0); j += 1) {
        const index = i + j;
        res[index] = res[index] || [];
      }
      res[i].push({
        ...tree,
        colspan: tree.colspan || 0,
        rowspan: tree.rowspan || 0,
      });
    }
    if (hasChildren(tree)) {
      tree.children.forEach((child, q) => {
        toArray(child, i, q);
        i += child.rowspan || 0;
      });
    }
  };
  toArray(root, 0);
  return res;
}

export function treeToTable<TElement>(
  root: Element<TElement>
): Array<Element<TElement>>[] {
  return traversalToTable(traversalColSpan(traversalRowSpan(root)));
}
