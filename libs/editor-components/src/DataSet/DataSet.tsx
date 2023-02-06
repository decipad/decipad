import {
  ELEMENT_DATA_SET,
  ELEMENT_DATA_SET_ROW,
  ELEMENT_STRUCTURED_VARNAME,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  insertNodes,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { Button, MenuItem, MenuList, StructuredInputLines } from '@decipad/ui';
import { css } from '@emotion/react';
import { findNodePath, nanoid } from '@udecode/plate';
import { Number } from 'libs/ui/src/icons';
import { Children, useCallback, useState } from 'react';
import { DraggableBlock } from '../block-management';
import { triggerStyles } from './DataSetRow';

export const DataSet: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_DATA_SET);

  const [open, setOpen] = useState(false);

  const childrenArray = Children.toArray(children);
  const editor = useTEditorRef();
  const computer = useComputer();
  const changeSource = useElementMutatorCallback(editor, element, 'source');
  const tables = computer.getAllTables$.use();

  const addMapping = useCallback(() => {
    const path = findNodePath(editor, element);
    if (!path) return;

    insertNodes(
      editor,
      {
        id: nanoid(),
        type: ELEMENT_DATA_SET_ROW,
        sourceColumn: null,
        children: [
          {
            id: nanoid(),
            type: ELEMENT_STRUCTURED_VARNAME,
            children: [{ text: `Column${element.children.length}` }],
          },
        ],
      },
      {
        at: [...path, element.children.length],
      }
    );
  }, [editor, element]);

  return (
    <DraggableBlock element={element} blockKind="structured" {...attributes}>
      <StructuredInputLines>
        <div css={parentStyles}>
          <div css={nameStyles}>{childrenArray[0]}</div>
          <div css={contentStyles}>
            <div contentEditable={false}>
              <MenuList
                root
                dropdown
                open={open}
                onChangeOpen={setOpen}
                trigger={
                  <div css={triggerStyles}>
                    {
                      tables.find((table) => table.id === element.source)
                        ?.tableName
                    }
                  </div>
                }
              >
                {tables.map((table) => (
                  <MenuItem
                    icon={<Number />}
                    key={nanoid()}
                    onSelect={() => changeSource(table.id)}
                  >
                    {table.tableName}
                  </MenuItem>
                ))}
              </MenuList>
            </div>
            {childrenArray.slice(1).map((c) => (
              <div css={childStyles} key={nanoid()}>
                {c}
              </div>
            ))}
            <div contentEditable={false}>
              <Button type="secondary" onClick={addMapping}>
                + Add Mapping
              </Button>
            </div>
          </div>
        </div>
      </StructuredInputLines>
    </DraggableBlock>
  );
};

const parentStyles = css({
  display: 'flex',
});

const nameStyles = css({
  display: 'flex',
  width: 'min-content',
  border: '1px solid red',
});

const contentStyles = css({
  display: 'flex',
  flexDirection: 'column',
  border: '1px solid red',
  width: '100%',
});

const childStyles = css({
  display: 'flex',
  padding: '4px',
  border: '1px solid red',
});
