import { createContext, useContext } from 'react';

type BlockId = string;
type Expression = string;

export type EditorBubblesContextValue = Readonly<{
  // FIXME: we may use counter to create unique ids for bubbles
  counter: number;
  editing?: BlockId;
  all: Record<BlockId, Expression>;
}>;

const defaultValue: EditorBubblesContextValue = {
  counter: 0,
  all: {},
};

export const EditorBubblesContext =
  createContext<EditorBubblesContextValue>(defaultValue);

export const useEditorBubblesContext = (): EditorBubblesContextValue => {
  return useContext(EditorBubblesContext);
};
