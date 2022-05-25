function traversalRowSpan<TLeaf, TElement extends Element>(
  tree: Tree<TLeaf, TElement>
) {
  // [widths,depth]
  if (typeof tree == 'string') {
    return {
      rowspan: 1,
      depth: 1,
    };
  }
  const res = {
    rowspan: 0,
    depth: 0,
    child: {},
  };
  for (const index in tree) {
    const node = tree[index];
    const nSpan = traversalRowSpan(node);
    res.child[index] = nSpan;
    res.rowspan += nSpan.rowspan;
    res.depth = Math.max(res.depth, nSpan.depth + 1); // parentNode - current
  }
  return res;
}

function traversalColSpan(tree, pDepth) {
  if (!pDepth) {
    tree.colspan = 1;
  } else {
    tree.colspan = pDepth - tree.depth;
  }
  if (tree.child) {
    for (const index in tree.child) {
      tree.child[index] = traversalColSpan(tree.child[index], tree.depth);
    }
  }
  return tree;
}
function traversalToTable(tree) {
  const res = [];
  var toArray = (tree, i, p) => {
    if (p) {
      for (let j = 0; j < tree.rowspan; j++) {
        res[i + j] = res[i + j] || [];
      }
      res[i].push({
        trace: p,
        colspan: tree.colspan,
        rowspan: tree.rowspan,
      });
    }
    for (const q in tree.child) {
      toArray(tree.child[q], i, q);
      i += tree.child[q].rowspan;
    }
  };
  toArray(tree, 0);
  return res;
}

interface Element {
  children: Array<Element>;
}

type Node<TLeaf, TElement> = TElement | TLeaf;

type Tree<TLeaf, TElement> = Array<Node<TLeaf, TElement>>;

export function treeToTable<TLeaf, TElement extends Element = Element>(
  tree: Tree<TLeaf, TElement>
) {
  return traversalToTable(traversalColSpan(traversalRowSpan(tree)));
}
