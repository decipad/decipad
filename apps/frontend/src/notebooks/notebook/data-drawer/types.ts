import { Computer } from '@decipad/computer-interfaces';
import { CodeLineV2Element } from '@decipad/editor-types';
import { EditorController } from '@decipad/notebook-tabs';
import { createContext, useContext } from 'react';

export type DataDrawerEditorValue = [CodeLineV2Element];

export const DataDrawerContext = createContext<{
  computer: Computer;
  controller: EditorController;
}>({
  computer: {} as any,
  controller: {} as any,
});

export const useDataDrawerContext = () => useContext(DataDrawerContext);
