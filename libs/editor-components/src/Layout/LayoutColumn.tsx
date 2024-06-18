import { FC, ReactNode } from 'react';
import {
  ColumnableElement,
  ELEMENT_PARAGRAPH,
  ELEMENT_H1,
  ELEMENT_H2,
  ELEMENT_H3,
} from '@decipad/editor-types';
import {
  LayoutColumnBorderMode,
  LayoutColumn as UILayoutColumn,
} from '@decipad/ui';
import { isEmptyColumn } from '@decipad/editor-utils';

const showColumnBorderKinds: ColumnableElement['type'][] = [
  ELEMENT_PARAGRAPH,
  ELEMENT_H1,
  ELEMENT_H2,
  ELEMENT_H3,
];

export const hasPaddingInsideColumnKinds = showColumnBorderKinds;

interface LayoutColumnProps {
  readonly element: ColumnableElement;
  readonly layoutSelected?: boolean;
  readonly children: ReactNode;
}

export const LayoutColumn: FC<LayoutColumnProps> = ({
  element,
  layoutSelected = false,
  children,
}) => {
  const isEmpty = isEmptyColumn(element);

  const borderMode: LayoutColumnBorderMode = (() => {
    if (isEmpty) return 'always';
    if (!showColumnBorderKinds.includes(element.type)) return 'never';
    if (layoutSelected) return 'always';
    return 'hover';
  })();

  return <UILayoutColumn borderMode={borderMode}>{children}</UILayoutColumn>;
};
