import {
  ELEMENT_VARIABLE_DEF,
  useTEditorRef,
  VariableDropdownElement,
  ColumnMenuDropdown,
} from '@decipad/editor-types';
import { useCallback, useState } from 'react';
import {
  ElementObserverCallback,
  useElementObserver,
} from '@decipad/editor-components';
import { getNodeString } from '@udecode/plate';

/**
 * Hook to handle categories within a table
 */
export const useTableHeaderCellDropdownNames = () => {
  const editor = useTEditorRef();

  const [editorDropdowns, setEditorDropdowns] = useState<
    Array<ColumnMenuDropdown>
  >([]);

  const observerCallback = useCallback<
    ElementObserverCallback<typeof ELEMENT_VARIABLE_DEF>
  >(
    (event) => {
      if (event === 'on-mount' || event.opType === 'insert_node') {
        setEditorDropdowns(
          editor.children
            .filter(
              (n): n is VariableDropdownElement =>
                n.type === ELEMENT_VARIABLE_DEF && n.variant === 'dropdown'
            )
            .map((n) => ({
              id: n.id,
              value: getNodeString(n.children[0]),
              type: n.coerceToType?.kind === 'number' ? 'number' : 'string',
            }))
        );
      }
    },
    [editor.children]
  );

  useElementObserver(observerCallback, editor, ELEMENT_VARIABLE_DEF);

  return editorDropdowns;
};
