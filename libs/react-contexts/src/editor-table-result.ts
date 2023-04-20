import { createContext, useContext } from 'react';
import { Result } from '@decipad/computer';

export type EditorTableResultContextValue =
  | Result.Result<'table'>
  | Result.Result<'pending'>;

const defaultValue: Result.Result<'pending'> = {
  type: {
    kind: 'pending',
  },
  value: Result.Unknown,
};

export const EditorTableResultContext =
  createContext<EditorTableResultContextValue>(defaultValue);

export const useEditorTableResultContext =
  (): EditorTableResultContextValue => {
    return useContext(EditorTableResultContext);
  };
