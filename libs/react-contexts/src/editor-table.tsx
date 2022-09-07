import { createContext, useContext } from 'react';
import type { TableCellSuperType } from '../../editor-types/src';

export type EditorTableContextValue = Readonly<{
  blockId: string;
  cellTypes: TableCellSuperType[];
  isCollapsed: boolean;
}>;

const defaultValue = {
  blockId: '',
  cellTypes: [],
  isCollapsed: false,
};

export const EditorTableContext =
  createContext<EditorTableContextValue>(defaultValue);

export const useEditorTableContext = (): EditorTableContextValue => {
  return useContext(EditorTableContext);
};
