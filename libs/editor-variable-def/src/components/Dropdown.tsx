import { useCallback, useState } from 'react';
import {
  ELEMENT_DROPDOWN,
  PlateComponent,
  useTPlateEditorState,
} from '@decipad/editor-types';
import { useElementMutatorCallback, useNodePath } from '@decipad/editor-utils';
import { DropdownMenu, WidgetDisplay } from '@decipad/ui';
import { getNodeString, insertText } from '@udecode/plate';
import { useIsEditorReadOnly } from '@decipad/react-contexts';

interface SelectItemProps {
  item: string;
  focused: boolean;
  editing: boolean;
}

export const Dropdown: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DROPDOWN) {
    throw new Error('Dropdown is meant to render dropdown element');
  }
  const [dropdownOpen, setDropdownOpen] = useState(false);

  /*
  const dropdownIds: Identifier[] = element.options.map((n) => ({
    kind: 'variable',
    identifier: n,
    type: 'var',
    editing: false,
  }));
  */

  const selected = getNodeString(element);
  const dropdownIds: SelectItemProps[] = element.options.map((n) => ({
    item: n,
    focused: selected === n,
    editing: false,
  }));

  const editor = useTPlateEditorState();
  const path = useNodePath(element);
  const readOnly = useIsEditorReadOnly();

  const elementChangeOptions = useElementMutatorCallback(
    editor,
    element,
    'options'
  );

  const addOption = useCallback(
    (newOption: string) => {
      elementChangeOptions([...element.options, newOption]);
    },
    [element.options, elementChangeOptions]
  );

  const removeOption = useCallback(
    (removeOptionn: string) => {
      elementChangeOptions(element.options.filter((n) => n !== removeOptionn));
    },
    [element.options, elementChangeOptions]
  );

  const changeOptions = useCallback(
    (newOption: string) => {
      insertText(editor, newOption, {
        at: path,
      });
    },
    [editor, path]
  );

  const editOption = useCallback(
    (old: string, newV: string) => {
      const newOps = element.options.map((e) => {
        if (e === old) {
          return newV;
        }
        return e;
      });
      elementChangeOptions(newOps);
    },
    [element.options, elementChangeOptions]
  );

  return (
    <div {...attributes} contentEditable={false} id={element.id}>
      <WidgetDisplay
        openMenu={dropdownOpen}
        setOpenMenu={setDropdownOpen}
        readOnly={readOnly}
      >
        {children}
      </WidgetDisplay>
      <DropdownMenu
        open={dropdownOpen}
        items={dropdownIds}
        addOption={addOption}
        removeOption={removeOption}
        editOptions={editOption}
        onExecute={(i) => {
          changeOptions(i);
          setDropdownOpen(false);
        }}
      />
    </div>
  );
};
