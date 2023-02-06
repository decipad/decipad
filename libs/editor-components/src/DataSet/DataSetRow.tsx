import {
  DataSetElement,
  ELEMENT_DATA_SET_ROW,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { grey100, MenuItem, MenuList } from '@decipad/ui';
import { css } from '@emotion/react';
import { findNodePath, getParentNode } from '@udecode/plate';
import { Number } from 'libs/ui/src/icons';
import { useState } from 'react';

export const DataSetRow: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_DATA_SET_ROW);
  const [open, setOpen] = useState(false);

  const computer = useComputer();
  const editor = useTEditorRef();
  const path = findNodePath(editor, element);
  const parent = getParentNode<DataSetElement>(editor, path!)![0];
  const changeSourceColumn = useElementMutatorCallback(
    editor,
    element,
    'sourceColumn'
  );

  const columns = computer.getAllColumns$.use(parent.source);

  return (
    <div {...attributes} css={styles}>
      {children}
      <div contentEditable={false}>
        <MenuList
          root
          dropdown
          open={open}
          onChangeOpen={setOpen}
          trigger={
            <div css={triggerStyles}>
              {
                columns.find(
                  (column) => column.blockId === element.sourceColumn
                )?.columnName
              }
            </div>
          }
        >
          {parent.source &&
            columns.map((column) => (
              <MenuItem
                icon={<Number />}
                onSelect={() => changeSourceColumn(column.blockId!)}
              >
                {column.columnName}
              </MenuItem>
            ))}
        </MenuList>
      </div>
    </div>
  );
};

const styles = css({
  display: 'flex',
  gap: '8px',
});

export const triggerStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '4px',
  borderRadius: '4px',
  minWidth: '120px',
  height: '100%',
  backgroundColor: grey100.rgb,
});
