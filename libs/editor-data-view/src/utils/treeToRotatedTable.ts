import type { Element } from './types';

const colSpan = <TElement>(elements: Element<TElement>[]): number =>
  elements.reduce((span, child) => (child.colspan ?? 1) + span, 0) || 1;

const traverseColSpan = <TElement>(
  element: Element<TElement>
): Element<TElement> => {
  const children = element.children.map(traverseColSpan);
  const result = {
    ...element,
    children,
    colspan: colSpan(children),
    rowspan: 1,
  };
  return result;
};

const toTable = <TElement>(
  children: Element<TElement>[]
): Array<Element<TElement>>[] => {
  // const row = children;
  const next = children
    .map((child) =>
      child.children.length ? toTable(child.children) : undefined
    )
    .filter(Boolean)
    .flat() as Array<Element<TElement>>[];
  return next.length ? [children, ...next] : [children];
};

export const treeToRotatedTable = <TElement>(
  root: Element<TElement>
): Array<Element<TElement>>[] => {
  const newRoot = {
    ...root,
    children: root.children.map(traverseColSpan),
  };

  const table = toTable(newRoot.children);
  return table;
};
