import { EditorController } from 'libs/notebook-tabs/src/EditorController';

export const checkEditorEmpty = (nodes: EditorController['children']) => {
  return (
    nodes.length === 0 ||
    (nodes.length === 1 && nodes[0]?.children.length === 1)
  );
};
