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
import {
  Button,
  grey100,
  MenuItem,
  MenuList,
  p13Bold,
  StructuredInputLines,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { Children, useCallback, useState } from 'react';
import { findNodePath, getNodeString, nanoid } from '@udecode/plate';
import { FolderOpen, Number } from 'libs/ui/src/icons';
import { DraggableBlock } from '../block-management';

export const DataSet: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_DATA_SET);

  const [open, setOpen] = useState(false);

  const childrenArray = Children.toArray(children);
  const editor = useTEditorRef();
  const computer = useComputer();
  const changeSource = useElementMutatorCallback(editor, element, 'source');
  const tables = computer.getAllTables$.use();
  const tableColumns = computer.getAllColumns$.use(element.source);
  const datasetName = getNodeString(element.children[0]);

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
            <div contentEditable={false} css={topRowStyles}>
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
                {tables
                  .filter((table) => table.tableName !== datasetName)
                  .map((table) => (
                    <MenuItem
                      icon={<Number />}
                      key={nanoid()}
                      onSelect={() => changeSource(table.id)}
                    >
                      {table.tableName}
                    </MenuItem>
                  ))}
              </MenuList>
              <div css={{ width: 16, height: 16 }}>
                <FolderOpen />
              </div>
              <span css={p13Bold}>
                {element.source && <>{tableColumns.length} Columns</>}
              </span>
            </div>
            {childrenArray.slice(1).map((c) => (
              <div css={childStyles} key={nanoid()}>
                {c}
              </div>
            ))}
            <div contentEditable={false} css={{ marginTop: '4px' }}>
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

const triggerStyles = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '6px',
  borderRadius: '4px',
  minWidth: '80px',
  width: 'min-content',
  height: '100%',
  backgroundColor: grey100.rgb,
});

const parentStyles = css({
  display: 'flex',
  paddingTop: '4px',
  paddingBottom: '4px',
});

const nameStyles = css({
  display: 'flex',
  width: 'min-content',
  marginRight: '12px',
});

const topRowStyles = css({
  display: 'flex',
  justifyContent: 'start',
  alignItems: 'center',
  gap: '4px',
});

const contentStyles = css({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
});

const childStyles = css({
  display: 'flex',
  width: '100%',
});
