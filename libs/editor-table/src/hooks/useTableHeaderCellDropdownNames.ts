import {
  TableHeaderElement,
  ELEMENT_VARIABLE_DEF,
  useTEditorRef,
  ColumnMenuDropdown,
  VariableDropdownElement,
  MyEditor,
} from '@decipad/editor-types';
import { useCallback, useState } from 'react';
import {
  UseElementObserverCallback,
  useElementObserver,
} from '@decipad/editor-components';
import { getNodeString } from '@udecode/plate';

function getDropdowns(editor: MyEditor): ColumnMenuDropdown[] {
  return editor.children
    .filter(
      (c): c is VariableDropdownElement =>
        c.type === ELEMENT_VARIABLE_DEF && c.variant === 'dropdown'
    )
    .map(
      (n): ColumnMenuDropdown => ({
        id: n.id,
        value: getNodeString(n.children[0]),
        type: n.coerceToType?.kind === 'number' ? 'number' : 'string',
      })
    );
}

export const useTableHeaderCellDropdownNames = (
  element: TableHeaderElement
) => {
  const editor = useTEditorRef();

  const [dropdownNames, setDropdownNames] = useState<ColumnMenuDropdown[]>([]);

  useElementObserver(
    useCallback<UseElementObserverCallback<typeof ELEMENT_VARIABLE_DEF>>(
      (value) => {
        if (value === 'on_mount' || value.element.variant === 'dropdown') {
          setDropdownNames(getDropdowns(editor));
        }
      },
      [editor]
    ),
    editor,
    ELEMENT_VARIABLE_DEF
  );

  if (element.definedCategory) {
    return [
      ...dropdownNames,
      {
        id: element.id,
        value: getNodeString(element),
        type: element.definedCategory?.type,
      },
    ];
  }

  return [...dropdownNames];
};
