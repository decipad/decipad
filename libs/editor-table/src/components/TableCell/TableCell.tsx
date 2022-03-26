import { PlateComponent, ELEMENT_TD } from '@decipad/editor-types';
import {
  getTableColumnIndex,
  setTableColSize,
  usePlateEditorRef,
} from '@udecode/plate';
import { Resizable, ResizableProps } from 're-resizable';
import { useMemo } from 'react';
import { ReactEditor } from 'slate-react';
import { useTableContext } from '../../contexts';

export const TableCellElement: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (element?.type !== ELEMENT_TD) {
    throw new Error('Table is meant to render table cells');
  }
  const editor = usePlateEditorRef();
  const { setResizingCol, setHoveredColIndex } = useTableContext();
  const colIndex = useMemo(
    () => getTableColumnIndex(editor, { node: element }),
    [editor, element]
  );

  const onResize: ResizableProps['onResize'] = (_e, _dir, ref) => {
    setResizingCol({
      index: colIndex,
      width: ref.offsetWidth,
    });
  };

  const onResizeStop: ResizableProps['onResizeStop'] = (_e, _dir, ref) => {
    setTableColSize(
      editor,
      { colIndex, width: ref.offsetWidth },
      { at: ReactEditor.findPath(editor, element) }
    );

    setResizingCol(null);
  };

  return (
    <td {...attributes}>
      <div>{children}</div>

      <div
        contentEditable={false}
        onMouseOver={() => setHoveredColIndex(colIndex)}
        onFocus={() => setHoveredColIndex(colIndex)}
        onMouseOut={() => setHoveredColIndex(null)}
        onBlur={() => setHoveredColIndex(null)}
      >
        <Resizable
          size={{ width: '100%', height: '100%' }}
          enable={{ right: true }}
          handleStyles={{
            right: {
              top: -12,
              height: 'calc(100% + 12px)',
              zIndex: 20,
            },
          }}
          onResize={onResize}
          onResizeStop={onResizeStop}
        />
      </div>
    </td>
  );
};
