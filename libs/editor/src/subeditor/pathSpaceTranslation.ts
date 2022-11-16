import { TOperation } from '@udecode/plate';
import { Path, BaseRange, SetSelectionOperation, Point } from 'slate';

/**
 * Construct a Path=>Path translator that you can pass to other functions in this module
 */
export const pathTranslators = {
  toParent: (pathAtParent: Path) => (path: Path) => {
    if (!Path.equals(path, [0, 0])) {
      throw new Error('not implemented');
    }
    return [...pathAtParent, 0];
  },
  toChild: (pathAtParent: Path) => (path: Path) => {
    if (!Path.equals(path, [...pathAtParent, 0])) {
      throw new Error('not implemented');
    }
    return [0, 0];
  },
};

export const translatePartialRange = (
  translatePath: (path: Path) => Path,
  props: Partial<BaseRange> | null
): Partial<BaseRange> | null => {
  if (!props) return props;

  return Object.fromEntries(
    Object.entries(props).map(([prop, point]) => [
      prop,
      Point.isPoint(point)
        ? { ...point, path: translatePath(point.path) }
        : point,
    ])
  );
};

export const translateRange = (
  translatePath: (path: Path) => Path,
  range: BaseRange | null
) => {
  return translatePartialRange(translatePath, range) as BaseRange | null;
};

export const translateOperation = (
  translatePath: (path: Path) => Path,
  operation: TOperation
): TOperation => {
  switch (operation.type) {
    case 'set_selection': {
      return {
        ...operation,
        newProperties: translatePartialRange(
          translatePath,
          operation.newProperties
        ),
        properties: translatePartialRange(translatePath, operation.properties),
      } as SetSelectionOperation;
    }
    default: {
      return {
        ...operation,
        path: translatePath(operation.path),
      };
    }
  }
};
