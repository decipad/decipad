import {
  CellValueType,
  VariableDefinitionElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useCallback, useState } from 'react';
import { dequal } from 'dequal';
import { getNode, getNodeString } from '@udecode/plate';
import { inferType } from '@decipad/parse';
import { useBlockSelector } from '@decipad/editor-utils';
import { Path } from 'slate';

export const useTextTypeInference = (
  element: VariableDefinitionElement
): CellValueType => {
  const editor = useTEditorRef();
  const computer = useComputer();
  const [inferredType, setInferredType] = useState<CellValueType>(() => ({
    kind: 'anything',
  }));

  const selectTextValue = useCallback(
    (_: VariableDefinitionElement, path: Path): string | undefined => {
      const node = getNode(editor, [...path, 1]);
      if (node) {
        return getNodeString(node);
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
