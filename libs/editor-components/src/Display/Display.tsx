import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DisplayElement,
  ELEMENT_CODE_LINE,
  ELEMENT_COLUMNS,
  ELEMENT_DISPLAY,
  ELEMENT_VARIABLE_DEF,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { useFocused, useSelected } from 'slate-react';
import { distinctUntilChanged, map } from 'rxjs';
import { dequal } from 'dequal';
import {
  findNodePath,
  getNodeString,
  PlateEditor,
  serializeHtml,
} from '@udecode/plate';
import {
  useComputer,
  useIsEditorReadOnly,
  useResult,
} from '@decipad/react-contexts';
import { DisplayWidget, VariableEditor } from 'libs/ui/src/organisms';
import { parseStatement } from '@decipad/computer';
import { DraggableBlock } from '@decipad/editor-components';
import {
  insertNodeIntoColumns,
  safeDelete,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import copy from 'copy-to-clipboard';
import { nanoid } from 'nanoid';

interface DropdownWidgetOptions {
  type: 'var' | 'calc';
  id: string;
  text: string;
}

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }
  const [openMenu, setOpenMenu] = useState(false);
  const [availableIds, setAvailableIds] = useState<string[]>([]);
  const [deleted, setDeleted] = useState(false);

  const selected = useSelected();
  const focused = useFocused();

  // Avoids flickers, if the user clicked away when menu is open,
  // the state still thinks it is open, so if the user clicked again,
  // the menu would open and instanly close.
  useEffect(() => {
    if (!(selected && focused)) {
      setOpenMenu(false);
    }
  }, [selected, focused]);

  const editor = useTEditorRef();
  const changeBlockId = useElementMutatorCallback(editor, element, 'blockId');
  const res = useResult(element.blockId);
  const computer = useComputer();

  useEffect(() => {
    const sub = computer.results
      .pipe(
        map(({ blockResults }) =>
          Object.keys(blockResults).filter((blockId) => {
            const kind = blockResults[blockId].result?.type.kind;
            return (
              kind === 'string' ||
              kind === 'number' ||
              kind === 'boolean' ||
              kind === 'type-error'
            );
          })
        ),
        distinctUntilChanged(dequal)
      )
      .subscribe(setAvailableIds);
    return () => {
      sub.unsubscribe();
    };
  }, [computer]);

  const onDelete = useCallback(() => {
    const path = findNodePath(editor, element);
    if (path) {
      setDeleted(true);
      safeDelete(editor, path);
    }
  }, [editor, element]);

  const onCopy = useCallback(() => {
    copy(serializeHtml(editor as PlateEditor, { nodes: [element] }), {
      format: 'text/html',
    });
  }, [editor, element]);

  const codeLines = useMemo(
    () =>
      editor.children
        .flatMap((child) =>
          child.type === ELEMENT_COLUMNS ? child.children : child
        )
        .filter(
          (n) => n.type === ELEMENT_CODE_LINE || n.type === ELEMENT_VARIABLE_DEF
        )
        .filter((n) => availableIds.includes(n.id))
        .map((n) => {
          if (n.type === ELEMENT_VARIABLE_DEF) {
            return {
              type: 'var',
              id: n.id,
              text: getNodeString(n.children[0]),
            };
          }
          const text = getNodeString(n);
          if (text.length === 0) return undefined;

          const computerParsed = parseStatement(text);
          if (computerParsed.error) return undefined;

          if (computerParsed.solution.type === 'assign') {
            return {
              type: 'var',
              id: n.id,
              text: computerParsed.solution.args[0].args[0],
            };
          }
          return {
            type: 'calc',
            id: n.id,
            text,
          };
        })
        .filter((n): n is DropdownWidgetOptions => n !== undefined),
    [editor.children, availableIds]
  );

  const onAdd = useCallback(() => {
    const at = findNodePath(editor, element);
    if (!at) return;
    insertNodeIntoColumns(
      editor,
      {
        id: nanoid(),
        type: ELEMENT_DISPLAY,
        children: [
          {
            text: '',
          },
        ],
      } as DisplayElement,
      at
    );
  }, [editor, element]);

  const selectedLine = codeLines.find((i) => i.id === element.blockId);
  const readOnly = useIsEditorReadOnly();

  if (deleted) return <></>;

  return (
    <div {...attributes} contentEditable={false} id={element.id}>
      <DraggableBlock blockKind="interactive" element={element}>
        <VariableEditor
          variant="display"
          onAdd={onAdd}
          onCopy={onCopy}
          onDelete={onDelete}
        >
          <DisplayWidget
            dropdownContent={codeLines}
            openMenu={openMenu && focused && selected}
            onChangeOpen={setOpenMenu}
            selectedId={element.blockId}
            setSelectedId={(id) => changeBlockId(id)}
            lineResult={res}
            result={selectedLine ? selectedLine.text : null}
            readOnly={readOnly}
          >
            {children}
          </DisplayWidget>
        </VariableEditor>
      </DraggableBlock>
    </div>
  );
};
