import { createContext, useContext } from 'react';

export type EditingCodeLine = {
  id: string;
  portal: HTMLElement;
  numberOffsetY: number; // FIXME: not used anymore
};

export type EditorBubblesContextValue = Readonly<{
  codeLine?: EditingCodeLine;
  setCodeLine(line?: EditingCodeLine): void;
}>;

const defaultValue: EditorBubblesContextValue = {
  setCodeLine() {},
};

export const EditorBubblesContext =
  createContext<EditorBubblesContextValue>(defaultValue);

export const useEditorBubblesContext = (): EditorBubblesContextValue => {
  return useContext(EditorBubblesContext);
};
