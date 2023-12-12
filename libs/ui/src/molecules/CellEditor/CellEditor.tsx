import { AnyElement, CellValueType } from '@decipad/editor-types';
import { Path } from 'slate';
import { FC, HTMLAttributes, useMemo, RefObject } from 'react';
import type { CellProps } from './types';
import { cellPlugins } from './cell-plugins';
import { CellEditorDefault } from './CellEditorDefault';
import { CellEditorDefaultRef } from './types';

export type { CellEditorDefaultRef };

export interface CellEditorProps extends HTMLAttributes<HTMLTableCellElement> {
  isTableFrozen?: boolean;
  selected?: boolean;
  focused?: boolean;
  type?: CellValueType;
  value?: string;
  onValueChange?: (value: string) => void;
  onConvertToFormula?: () => void;
  onSelectNextCell?: () => void;
  path: Path;
  element?: AnyElement;
  onEditingChange?: (editing: boolean) => void;
  defaultEditorRef?: RefObject<CellEditorDefaultRef>;
}

export const CellEditor = ({
  isTableFrozen = false,
  type,
  value = '',
  onValueChange,
  onConvertToFormula,
  onSelectNextCell,
  path,
  element,
  onEditingChange,
  defaultEditorRef,
}: CellEditorProps): ReturnType<FC> => {
  const activePlugins = useMemo(() => {
    return cellPlugins.filter(({ query }) => query(type));
  }, [type]);

  const CustomComponent = useMemo(
    () => activePlugins.find(({ customCell }) => customCell)?.customCell,
    [activePlugins]
  );

  const cellComponent = useMemo(() => {
    // Remount component when cell type changes (since hooks may change)
    const key = element ? `${element.id}-${type?.kind}` : type?.kind;

    const props: CellProps = {
      isTableFrozen,
      element,
      path,
      cellType: type,
      plugins: activePlugins,
      value,
      onChange: onValueChange,
      onConvertToFormula,
      onSelectNextCell,
      onEditingChange,
    };

    if (CustomComponent) {
      return <CustomComponent key={key} {...props} />;
    }

    return <CellEditorDefault key={key} ref={defaultEditorRef} {...props} />;
  }, [
    element,
    type,
    isTableFrozen,
    path,
    activePlugins,
    value,
    onValueChange,
    onConvertToFormula,
    onSelectNextCell,
    CustomComponent,
    onEditingChange,
    defaultEditorRef,
  ]);

  return cellComponent;
};
