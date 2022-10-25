import { createContext, useContext } from 'react';

export type EditorBubblesContextValue = Readonly<{}>;

const defaultValue: EditorBubblesContextValue = {};

export const EditorBubblesContext =
  createContext<EditorBubblesContextValue>(defaultValue);

export const useEditorBubblesContext = (): EditorBubblesContextValue => {
  return useContext(EditorBubblesContext);
};
