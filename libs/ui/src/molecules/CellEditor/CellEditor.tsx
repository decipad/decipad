import { AnyElement, CellValueType } from '@decipad/editor-types';
import { Path } from 'slate';
import { FC, HTMLAttributes, useMemo, RefObject } from 'react';
import type { CellProps } from './types';
import { cellPlugins } from './cell-plugins';
import { CellEditorDefaultRef, CellEditorDefault } from './CellEditorDefault';
import { Result } from '@decipad/remote-computer';

export type { CellEditorDefaultRef };

export interface CellEditorProps extends HTMLAttributes<HTMLTableCellElement> {
  isTableFrozen?: boolean;
  selected?: boolean;
  focused?: boolean;
  type?: CellValueType;
  value?: string;
  onValueChange?: (value: string) => void;
  onConvertToFormula?: () => void;
  path: Path;
  element?: AnyElement;
  defaultEditorRef?: RefObject<CellEditorDefaultRef>;

  // Only present when cellType.kind === 'dropdown'
  dropdownOptions?: {
    options: Array<[string, string]>;
    result: Result.Result | undefined;
  };
}

export const CellEditor = ({
  isTableFrozen = false,
  type,
  value = '',
  onValueChange,
  onConvertToFormula,
  path,
  element,
  defaultEditorRef,
  dropdownOptions,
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
      dropdownOptions,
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
    dropdownOptions,
    CustomComponent,
    defaultEditorRef,
  ]);

  return cellComponent;
};
