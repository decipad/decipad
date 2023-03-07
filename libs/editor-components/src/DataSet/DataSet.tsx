import {
  DataSetElement,
  DataSetRowElement,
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
import { IdentifiedResult, parseSimpleValue } from '@decipad/computer';
import {
  Button,
  grey100,
  MenuItem,
  MenuList,
  p12Medium,
  p13Bold,
  StructuredInputLines,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { Children, useCallback, useMemo, useState } from 'react';
import {
  findNodePath,
  getNodeString,
  nanoid,
  removeNodes,
} from '@udecode/plate';
import { FolderOpen, Number } from 'libs/ui/src/icons';
import { DraggableBlock } from '../block-management';
import { getSyntaxError } from '../CodeLine/getSyntaxError';
import { SimpleValueContext, VarResultContext } from '../CodeLine';

export const DataSet: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_DATA_SET);

  const [open, setOpen] = useState(false);

  const childrenArray = Children.toArray(children);
  const editor = useTEditorRef();
  const computer = useComputer();

  const changeSource = useElementMutatorCallback(editor, element, 'source');
  const changeSourceType = useElementMutatorCallback(
    editor,
    element,
    'sourceType'
  );

  const results = computer.results$.useWithSelector(({ blockResults }) =>
    Object.values(blockResults)
      .map((blockResult) => {
        const kind = blockResult.result?.type.kind;
        if (blockResult.type === 'identified-error') return undefined;
        if (
          !(
            kind === 'string' ||
            kind === 'number' ||
            kind === 'boolean' ||
            kind === 'type-error'
          )
        ) {
          return undefined;
        }
        return blockResult;
      })
      .filter((n): n is IdentifiedResult => n !== undefined)
  );

  const tables = computer.getAllTables$.use();
  const deciTables = tables.filter((t) => t.tableName.length > 0);
  const liveTables = tables
    .filter((t) => t.tableName.length === 0)
    .map((t) => ({
      id: t.id,
      tableName: computer.getSymbolDefinedInBlock(t.id),
    }));

  const tableColumns = computer.getAllColumns$.use(element.source);
  const datasetName = getNodeString(element.children[0]);

  const [, lineResult] = computer.getBlockIdResult$.useWithSelector(
    (line) => [getSyntaxError(line), line] as const,
    element.id
  );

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

  const onSelectSource = useCallback(
    (sourceId: string, sourceType: DataSetElement['sourceType']) => {
      changeSourceType(sourceType);
      changeSource(sourceId);

      const path = findNodePath(editor, element);
      if (!path) return;

      if (element.children.length > 1) {
        for (let i = 1; i < element.children.length; i += 1) {
          removeNodes(editor, {
            at: [...path, 1],
          });
        }
      }

      if (sourceType === 'notebook-var') return;

      const availableColumns = computer.getAllColumns$.get(sourceId);

      let counter = 1;
      for (const column of availableColumns) {
        insertNodes<DataSetRowElement>(
          editor,
          {
            id: nanoid(),
            type: ELEMENT_DATA_SET_ROW,
            sourceColumn:
              sourceType === 'notebook-table'
                ? column.blockId!
                : column.columnName,
            children: [
              {
                id: nanoid(),
                type: ELEMENT_STRUCTURED_VARNAME,
                children: [{ text: `Column${counter}` }],
              },
            ],
          },
          {
            at: [...path, 1],
          }
        );
        counter += 1;
      }
    },
    [editor, computer.getAllColumns$, element, changeSource, changeSourceType]
  );

  const sourceName =
    element.sourceType === 'notebook-table'
      ? deciTables.find((t) => t.id === element.source)?.tableName
      : element.sourceType === 'live-connection'
      ? liveTables.find((t) => t.id === element.source)?.tableName
      : element.sourceType === 'notebook-var'
      ? computer.getSymbolDefinedInBlock(element.source || '') ?? 'No name'
      : '----';

  // HACK: To display the right colour on the varname, we give it a dummy simple value.
  const dummySimpleValue = useMemo(() => parseSimpleValue('0'), []);

  return (
    <DraggableBlock element={element} blockKind="structured">
      <StructuredInputLines>
        <div css={parentStyles} {...attributes}>
          <SimpleValueContext.Provider value={dummySimpleValue}>
            <VarResultContext.Provider value={lineResult}>
              <div css={nameStyles}>{childrenArray[0]}</div>
            </VarResultContext.Provider>
          </SimpleValueContext.Provider>
          <div css={contentStyles}>
            <div contentEditable={false} css={topRowStyles}>
              <MenuList
                root
                dropdown
                open={open}
                onChangeOpen={setOpen}
                trigger={
                  <div css={[triggerStyles, p12Medium]}>{sourceName}</div>
                }
              >
                {deciTables
                  .filter((table) => table.tableName !== datasetName)
                  .map((table) => (
                    <MenuItem
                      icon={<Number />}
                      key={nanoid()}
                      onSelect={() => {
                        changeSourceType('notebook-table');
                        changeSource(table.id);
                        onSelectSource(table.id, 'notebook-table');
                      }}
                    >
                      {table.tableName}
                    </MenuItem>
                  ))}
                {liveTables.map((table) => (
                  <MenuItem
                    icon={<Number />}
                    key={nanoid()}
                    onSelect={() => {
                      onSelectSource(table.id, 'live-connection');
                    }}
                  >
                    {table.tableName}
                  </MenuItem>
                ))}
                {results
                  .filter((r) => r.id !== element.id)
                  .map((res) => (
                    <MenuItem
                      icon={<Number />}
                      key={nanoid()}
                      onSelect={() => {
                        onSelectSource(res.id, 'notebook-var');
                      }}
                    >
                      {computer.getSymbolDefinedInBlock(res.id) ?? 'No name'}
                    </MenuItem>
                  ))}
              </MenuList>
              {element.sourceType && element.sourceType !== 'notebook-var' && (
                <>
                  <div css={{ width: 16, height: 16 }}>
                    <FolderOpen />
                  </div>
                  <span css={p13Bold}>
                    {element.source && <>{tableColumns.length} Columns</>}
                  </span>
                </>
              )}
            </div>
            {childrenArray.slice(1)}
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
