import { createContext, useContext } from 'react';
import type { CellValueType } from '../../editor-types/src';

export type EditorTableContextValue = Readonly<{
  blockId: string;
  cellTypes: CellValueType[];
  columnBlockIds: string[];
  isCollapsed: boolean;
}>;

const defaultValue = {
  blockId: '',
  cellTypes: [],
  columnBlockIds: [],
  isCollapsed: false,
};

export const EditorTableContext =
  createContext<EditorTableContextValue>(defaultValue);

export const useEditorTableContext = (): EditorTableContextValue => {
  return useContext(EditorTableContext);
};
