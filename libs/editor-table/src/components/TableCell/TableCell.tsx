import { PlateComponent, ELEMENT_TH, ELEMENT_TD } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { getTableColumnIndex, usePlateEditorRef } from '@udecode/plate';
import { Resizable } from 're-resizable';
import { useCallback, useMemo } from 'react';
import { primitives } from '@decipad/ui';
import { useTableContext } from '../../contexts';

const dataStyles = css(primitives.p14Medium, {
  padding: '8px 12px',
});

export const TableCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const type = element?.type;
  if (!element || (type !== ELEMENT_TH && type !== ELEMENT_TD)) {
    throw new Error(
      `TableCell is meant to render table cells, not ${element?.type}`
    );
  }
  const editor = usePlateEditorRef();
  const { resizingColumnStopped, setResizingCol, setHoveredColIndex } =
    useTableContext();
  const colIndex = useMemo(
    () => getTableColumnIndex(editor, { node: element }),
    [editor, element]
  );

  const onResize = useCallback(
    (_e, _dir, ref) => {
      setResizingCol({
        index: colIndex,
        width: ref.offsetWidth,
      });
    },
    [colIndex, setResizingCol]
  );

  const onResizeStop = useCallback(
    (_e, _dir, ref) => {
      resizingColumnStopped({
        index: colIndex,
        width: ref.offsetWidth,
      });
    },
    [colIndex, resizingColumnStopped]
  );

  return (
    <td {...attributes} css={dataStyles}>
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
