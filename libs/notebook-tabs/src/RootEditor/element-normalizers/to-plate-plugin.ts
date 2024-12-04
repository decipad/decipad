import { TEditor } from '@udecode/plate-common';
import { createNormalizer } from './element-normalizer';
import { ELEMENT_PLOT, MyPlatePlugin } from '@decipad/editor-types';

const editorNormalizers = <T extends TEditor = TEditor>(editor: T) =>
  [createNormalizer(ELEMENT_PLOT)].map((plugin) => plugin(editor));

export const generalEditorNormalizers: MyPlatePlugin = {
  key: 'GENERAL_EDITOR_NORMALIZERS',
  withOverrides: (editor) => {
    const { normalizeNode } = editor;
    const withEditorNormalizers = editorNormalizers(editor);

    editor.normalizeNode = (entry) => {
      for (const normalizer of withEditorNormalizers) {
        const op = normalizer(entry);

        if (op) {
          // Do not continue trying to normalize, since we have not normalized something.
          return;
        }
      }

      return normalizeNode(entry);
    };

    return editor;
  },
};

