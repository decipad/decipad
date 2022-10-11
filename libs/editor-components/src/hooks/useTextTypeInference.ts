import {
  MyEditor,
  CellValueType,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { useComputer, useEditorChange } from '@decipad/react-contexts';
import { MutableRefObject, useCallback, useState } from 'react';
import { dequal } from 'dequal';
import { getNode, findNodePath, getNodeString } from '@udecode/plate';
import { inferType } from '@decipad/parse';
import { resolveNode } from '@decipad/editor-utils';

export const useTextTypeInference = (
  element:
    | VariableDefinitionElement
    | MutableRefObject<VariableDefinitionElement>
): CellValueType => {
  const computer = useComputer();
  const [inferredType, setInferredType] = useState<CellValueType>(() => ({
    kind: 'anything',
  }));

  const selectTextValue = useCallback(
    (editor: MyEditor): string | undefined => {
      const path = findNodePath(editor, resolveNode(element));
      if (path) {
        const node = getNode(editor, [...path, 1]);
        if (node) {
          return getNodeString(node);
        }
      }
      return undefined;
    },
    [element]
  );

  const inferAndSetType = useCallback(
    (text: string | undefined) => {
      (async () => {
        if (text != null) {
          const { type: newType } = await inferType(computer, text);
          if (!dequal(newType, inferredType)) {
            setInferredType(newType);
          }
        }
      })();
    },
    [computer, inferredType]
  );

  useEditorChange(inferAndSetType, selectTextValue);

  return inferredType;
};
