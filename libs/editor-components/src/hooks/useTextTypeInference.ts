import {
  CellValueType,
  VariableDefinitionElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useCallback, useState } from 'react';
import { dequal } from 'dequal';
import { findNodePath, getNode, getNodeString } from '@udecode/plate';
import { inferType } from '@decipad/parse';
import { useBlockSelector } from '@decipad/editor-utils';

export const useTextTypeInference = (
  element: VariableDefinitionElement
): CellValueType => {
  const editor = useTEditorRef();
  const computer = useComputer();
  const [inferredType, setInferredType] = useState<CellValueType>(() => ({
    kind: 'anything',
  }));

  const selectTextValue = useCallback(
    (el: VariableDefinitionElement): string | undefined => {
      const path = findNodePath(editor, el);
      if (path) {
        const node = getNode(editor, [...path, 1]);
        if (node) {
          return getNodeString(node);
        }
      }
      return undefined;
    },
    [editor]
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

  useBlockSelector(element, selectTextValue, { callback: inferAndSetType });

  return inferredType;
};
