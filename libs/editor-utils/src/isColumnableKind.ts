import {
  ColumnableElement,
  UNCOLUMNABLE_KINDS,
  topLevelBlockKinds,
} from '@decipad/editor-types';

export const isColumnableKind = <K extends string>(
  kind: K
): K extends ColumnableElement['type']
  ? true
  : string extends K
  ? boolean
  : false =>
  (topLevelBlockKinds.includes(kind) &&
    !UNCOLUMNABLE_KINDS.includes(kind as any)) as any;
