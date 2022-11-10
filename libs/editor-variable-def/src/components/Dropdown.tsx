import {
  ELEMENT_DROPDOWN,
  PlateComponent,
  useTPlateEditorState,
} from '@decipad/editor-types';
import { useElementMutatorCallback, useNodePath } from '@decipad/editor-utils';
import { AutoCompleteMenu } from '@decipad/ui';
import { insertText } from '@udecode/plate';
import { Identifier } from 'libs/ui/src/organisms/AutoCompleteMenu/AutoCompleteMenu';
import { useEffect, useState } from 'react';
import { useFocused, useSelected } from 'slate-react';

export const Dropdown: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DROPDOWN) {
    throw new Error('Dropdown is meant to render dropdown element');
  }
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const selected = useSelected();
  const focused = useFocused();

  useEffect(() => {
    if (!(selected && focused)) {
      setDropdownOpen(false);
    }
  }, [selected, focused]);

  const dropdownIds: Identifier[] = element.options.map((n) => ({
    kind: 'variable',
    identifier: n,
    type: 'idk',
  }));

  const editor = useTPlateEditorState();
  const path = useNodePath(element);

  const elementChangeOptions = useElementMutatorCallback(
    editor,
    element,
    'options'
  );

  const addOption = (newOption: string) => {
    elementChangeOptions([...element.options, newOption]);
  };

  const changeOptions = (newOption: string) => {
    insertText(editor, newOption, {
      at: path,
    });
  };

  return (
    <div {...attributes} contentEditable={false} id={element.id}>
      <div
        css={{
          width: '100%',
          padding: 4,
          ':hover': {
            backgroundColor: 'lightgray',
          },
        }}
        onClick={() => setDropdownOpen(!dropdownOpen)}
      >
        {children}
      </div>
      {dropdownOpen && (
        <AutoCompleteMenu
          top={false}
          result="I am the result bitches"
          identifiers={dropdownIds}
          onExecuteItem={(i) => {
            changeOptions(i.identifier);
            setDropdownOpen(false);
          }}
          dropdown={true}
          addNew={addOption}
        />
      )}
    </div>
  );
};
