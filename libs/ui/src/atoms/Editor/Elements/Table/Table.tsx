import { css } from '@emotion/react';
import {
  addRow,
  getPreventDefaultHandler,
  PlatePluginComponent,
  SPEditor,
  useEventEditorId,
  useStoreEditorState,
} from '@udecode/plate';
import { Create } from '../../../../icons';

const tableStyles = css({
  width: '100%',
  borderCollapse: 'collapse',
  borderRadius: '6px',
  fontFamily: 'monospace',
});

const addRowButtonStyles = css({
  display: 'flex',
  alignItems: 'center',
  border: '1px solid #ECF0F6',
  width: '100%',
  borderTop: 'none',
  backgroundColor: '#fff',
  height: '35px',
  paddingLeft: '12px',
  fontSize: '14px',
  color: '#777E89',
  cursor: 'pointer',
  gap: '6px',
  '> svg': {
    fill: '#777E89',
    stroke: '#777E89',
  },
});

export const TableElement: PlatePluginComponent = ({
  attributes,
  children,
  nodeProps,
}) => {
  const editor = useStoreEditorState(useEventEditorId('focus'));
  return (
    <div>
      <table css={tableStyles} {...attributes} {...nodeProps}>
        <tbody>{children}</tbody>
      </table>

      {/* 'Add row' button under the table */}
      <button
        contentEditable={false}
        css={addRowButtonStyles}
        onMouseDown={getPreventDefaultHandler(addRow, editor as SPEditor, {
          header: false,
        })}
      >
        <span css={{ width: '16px', height: '16px' }}>
          <Create />
        </span>{' '}
        Add row
      </button>
    </div>
  );
};
