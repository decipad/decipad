import { TDescendant, Decorate } from '@udecode/plate';
import { Element } from '@decipad/editor-types';
import { NodeEntry } from 'slate';
import { Computer } from '@decipad/computer';
import { syntaxErrorDecorations } from './syntaxErrorDecorations';
import { variableDecorations } from './variableDecorations';
import { autoCompleteMenuDecoration } from './autoCompleteMenuDecoration';

export const decorateCodeLine =
  (computer: Computer, elementType: Element['type']): Decorate =>
  (editor) => {
    return (entry: NodeEntry<TDescendant>) => {
      const [node] = entry;
      if (node.type !== elementType) {
        return [];
      }

      return syntaxErrorDecorations(computer, entry)
        .concat(variableDecorations(editor, entry))
        .concat(autoCompleteMenuDecoration(editor, entry));
    };
  };
