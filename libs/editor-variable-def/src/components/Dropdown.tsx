import { useCallback, useState } from 'react';
import {
  ELEMENT_DROPDOWN,
  PlateComponent,
  useTPlateEditorRef,
} from '@decipad/editor-types';
import { useElementMutatorCallback, useNodePath } from '@decipad/editor-utils';
import {
  DropdownMenu,
  SelectItems,
  SelectItemTypes,
  WidgetDisplay,
} from '@decipad/ui';
import { getNodeString, insertText } from '@udecode/plate';
import { useComputer, useIsEditorReadOnly } from '@decipad/react-contexts';
import { formatResultPreview } from '@decipad/format';
import { Table } from 'libs/ui/src/icons';
import { useActiveElement } from '@decipad/react-utils';

export const Dropdown: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DROPDOWN) {
    throw new Error('Dropdown is meant to render dropdown element');
  }

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedCol, setSelectedCol] = useState<string | null>(null);

  const selected = getNodeString(element);
  const computer = useComputer();

  const columns = computer.getAllColumns$.useWithSelector((cols) => {
    if (!dropdownOpen || !element.smartSelection) return [];
    // STUB: Computer getAllColumns returns some duplicates but will need help to fix.
    return cols.filter(
      (c, pos) => cols.findIndex((i) => c.name === i.name) === pos
    );
  });

  const dropdownIds: SelectItems[] = element.options.map((n) => ({
    item: n,
    focused: n === selected,
  }));

  const editor = useTPlateEditorRef();
  const path = useNodePath(element);
  const readOnly = useIsEditorReadOnly();
  const ref = useActiveElement(() => {
    setDropdownOpen(false);
  });

  // For the dropdown options to be permenant in the editor state,
  // I save to a field in the dropdown child, this array can be
  // modifiedwith this functions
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

  const changeOptions = useCallback(
    (newOption: string) => {
      insertText(editor, newOption, {
        at: path,
      });
    },
    [editor, path]
  );

  const removeOption = useCallback(
    (removeOptionn: string) => {
      elementChangeOptions(element.options.filter((n) => n !== removeOptionn));
      if (removeOptionn === selected) {
        insertText(editor, 'Select', {
          at: path,
        });
      }
    },
    [element.options, elementChangeOptions, editor, path, selected]
  );

  const editOption = useCallback(
    (old: string, newV: string) => {
      const newOps = element.options.map((e) => {
        if (e === old) {
          return newV;
        }
        return e;
      });

      if (old === selected) {
        changeOptions(newV);
      }
      elementChangeOptions(newOps);
    },
    [element.options, elementChangeOptions, changeOptions, selected]
  );

  const onExecute = useCallback(
    (item: string, type?: SelectItemTypes) => {
      if (type === 'column') {
        if (selectedCol === item) {
          setSelectedCol(null);
        } else {
          setSelectedCol(item);
        }
      } else {
        if (selected === item) {
          changeOptions('Select');
        } else {
          changeOptions(item);
        }
        setDropdownOpen(false);
      }
    },
    [changeOptions, selected, selectedCol]
  );

  const otherItems: Array<{ title?: string; items: Array<SelectItems> }> = [
    {
      title: 'Table category',
      items: columns.map((c) => ({
        item: c.name,
        type: 'column',
        focused: selectedCol === c.name,
        icon: <Table />,
      })),
    },
  ];

  const colValues = columns.find((c) => c.name === selectedCol);
  if (colValues) {
    otherItems.push({
      title: 'Values',
      items: colValues.colValues.map((v) => ({
        item: formatResultPreview({
          value: v,
          type: colValues.type,
        }),
      })),
    });
  }

  return (
    <div {...attributes} contentEditable={false} id={element.id} ref={ref}>
      <WidgetDisplay
        allowOpen={true}
        openMenu={dropdownOpen}
        setOpenMenu={setDropdownOpen}
        readOnly={readOnly}
      >
        {children}
      </WidgetDisplay>
      <DropdownMenu
        open={dropdownOpen}
        isReadOnly={readOnly}
        items={!element.smartSelection ? dropdownIds : []}
        otherItems={element.smartSelection ? otherItems : []}
        addOption={addOption}
        onRemoveOption={removeOption}
        onEditOption={editOption}
        onExecute={onExecute}
        dropdownOpen={setDropdownOpen}
      />
    </div>
  );
};
