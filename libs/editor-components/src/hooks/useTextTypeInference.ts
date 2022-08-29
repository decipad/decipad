import { MyEditor, MyElement } from '@decipad/editor-types';
import { SerializedType } from '@decipad/computer';
import { useEditorChange } from '@decipad/react-contexts';
import { useCallback, useState } from 'react';
import { dequal } from 'dequal';
import { findNodePath, getNode, getNodeString } from '@udecode/plate';
import { getDefined } from '@decipad/utils';
import { inferType } from '../utils/inferType';

export const useTextTypeInference = (element: MyElement): SerializedType => {
  const [inferredType, setInferredType] = useState<SerializedType>(() => ({
    kind: 'anything',
  }));

  const selectTextValue = useCallback(
    (editor: MyEditor): string | undefined => {
      const path = findNodePath(editor, element);
      if (path) {
        return getNodeString(getDefined(getNode(editor, path)));
      }
      return undefined;
    },
    [element]
  );

  const inferAndSetType = useCallback(
    (text: string | undefined) => {
      if (text != null) {
        const newType = inferType(text);
        if (!dequal(newType, inferredType)) {
          setInferredType(newType);
        }
      }
    },
    [inferredType]
  );

  useEditorChange(inferAndSetType, selectTextValue);

  return inferredType;
};
