import { getEditorString, isElement, TRange } from '@udecode/plate';
import {
  DECORATE_CODE_VARIABLE,
  MyDecorate,
  MyElement,
  MyElementEntry,
} from '@decipad/editor-types';
import { Computer } from '@decipad/computer';
import { getVariableRanges } from './getVariableRanges';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';

export const decorateTextSyntax =
  (computer: Computer, elementType: MyElement['type']): MyDecorate =>
  (editor) => {
    const syntaxErrorDecorations = ([node, path]: MyElementEntry): TRange[] => {
      const lineResult = computer.results.getValue().blockResults[node.id];
      if (!lineResult) {
        return [];
      }
      return getSyntaxErrorRanges(path, lineResult);
    };

    const variableDecorations = ([node, path]: MyElementEntry): TRange[] => {
      return getVariableRanges(
        getEditorString(editor, path),
        path,
        node.id
      ).map((range) => ({
        ...range,
        [DECORATE_CODE_VARIABLE]: true,
      }));
    };

    return (entry) => {
      const [node, path] = entry;
      if (!isElement(node) || node.type !== elementType) {
        return [];
      }

      const decorations = syntaxErrorDecorations([node, path]).concat(
        variableDecorations([node, path])
      );

      return decorations;
    };
  };
