/* eslint-disable no-param-reassign */
type BaseNode = {
  rowspan?: number;
  colspan?: number;
  depth?: number;
};

type Leaf<TLeaf = Record<string, unknown>> = BaseNode & TLeaf;

type Element<TLeaf, TElement> = BaseNode & {
  children: Array<Node<TLeaf, TElement>>;
};

type Node<TLeaf, TElement> = Element<TLeaf, TElement> | Leaf<TLeaf>;

type Trace<TLeaf, TElement> = {
  trace: number;
  colspan: number;
  rowspan: number;
};

function isElement<
  TLeaf extends BaseNode,
  TElement extends Element<TLeaf, TElement>
>(n: Node<TLeaf, TElement>): n is Element<TLeaf, TElement> {
  return (
    'children' in n && Array.isArray((n as Element<TLeaf, TElement>).children)
  );
}

function traversalRowSpan<
  TLeaf extends Leaf,
  TElement extends Element<TLeaf, TElement>
>(tree: Node<TLeaf, TElement>): Node<TLeaf, TElement> {
  if (!isElement(tree)) {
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
  } as unknown as TElement;
  for (const node of tree.children) {
    const nSpan = traversalRowSpan(node);
    res.children.push(nSpan);
    res.rowspan = (res.rowspan || 0) + (nSpan.rowspan || 0);
    res.depth = Math.max(res.depth || 0, (nSpan.depth || 0) + 1); // parentNode - current
  }
  return res;
}

function traversalColSpan<TLeaf, TElement>(
  tree: Node<TLeaf, TElement>,
  pDepth = 0
): Node<TLeaf, TElement> {
  if (!pDepth) {
    tree.colspan = 1;
  } else {
    tree.colspan = pDepth - (tree.depth || 0);
  }
  if (isElement(tree)) {
    tree.children.forEach((child, index) => {
      tree.children[index] = traversalColSpan(child, tree.depth || 0);
    });
  }
  return tree;
}

function traversalToTable<TLeaf, TElement>(
  root: Node<TLeaf, TElement>
): Array<Trace<TLeaf, TElement>>[] {
  if (!isElement(root)) {
    throw new Error('Expected root to be element with children');
  }
  const res: Array<Trace<TLeaf, TElement>[]> = [];
  const toArray = (tree: Node<TLeaf, TElement>, i: number, p = 0) => {
    if (p > 0) {
      for (let j = 0; j < (tree.rowspan || 0); j += 1) {
        const index = i + j;
        res[index] = res[index] || [];
      }
      res[i].push({
        trace: p,
        colspan: tree.colspan || 0,
        rowspan: tree.rowspan || 0,
      });
    }
    if (isElement(tree)) {
      tree.children.forEach((child, q) => {
        toArray(child, i, q);
        i += tree.children[q]?.rowspan || 0;
      });
    }
  };
  toArray(root, 0);
  return res;
}

export function treeToTable<TLeaf, TElement>(
  root: Element<TLeaf, TElement>
): Array<Trace<TLeaf, TElement>>[] {
  return traversalToTable(traversalColSpan(traversalRowSpan(root)));
}
