import {
  ELEMENT_DROPDOWN,
  PlateComponent,
  useTPlateEditorState,
} from '@decipad/editor-types';
import { useElementMutatorCallback, useNodePath } from '@decipad/editor-utils';
import { AutoCompleteMenu, cssVar } from '@decipad/ui';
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
    type: 'var',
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

  const removeOption = (removeOptionn: string) => {
    elementChangeOptions(element.options.filter((n) => n !== removeOptionn));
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
          borderRadius: 8,
          padding: '0px 6px 0px 8px',
          fontSize: 24,
          minHeight: 44,
          height: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          transition: 'all 0.2s ease-in-out',
          ...(dropdownOpen && { backgroundColor: cssVar('highlightColor') }),
          border: `1px solid ${cssVar('strongerHighlightColor')}`,
          ':hover': {
            backgroundColor: cssVar('highlightColor'),
          },
          cursor: 'pointer',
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
          removeOption={removeOption}
        />
      )}
    </div>
  );
};
