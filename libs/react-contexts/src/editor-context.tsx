import { EditorController } from '@decipad/editor-types';
import { createContext, useContext } from 'react';

export type DeciEditorContextValue = EditorController | undefined;

export const DeciEditorContext =
  createContext<DeciEditorContextValue>(undefined);

export const DeciEditorContextProvider = DeciEditorContext.Provider;

export const useDeciEditorContextProvider = (): DeciEditorContextValue =>
  useContext(DeciEditorContext);
