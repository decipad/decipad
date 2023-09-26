import { useState, useEffect, useCallback, useImperativeHandle, useRef, forwardRef } from 'react';
import { useSelected } from 'slate-react';
import { last } from '@decipad/utils';
import { useTEditorRef } from '@decipad/editor-types';
import { useOverridableState } from '@decipad/react-utils';
import type { CellProps } from '../../types';
import { usePipedCellPluginOption } from '../../hooks/usePipedCellPluginOption';
import { changeColumnType } from '../../utils/changeColumnType';
import { TableCellDefaultReadOnly } from './TableCellDefaultReadOnly';
import { TableCellDefaultEditing } from './TableCellDefaultEditing';

export interface TableCellDefaultRef {
  startEditing: () => void;
}

export const TableCellDefault = forwardRef<
  TableCellDefaultRef,
  CellProps
>((cellProps, ref) => {
  const {
    path,
    plugins,
    value: initialValue,
    onChange,
  } = cellProps;

  const editor = useTEditorRef();
  const focused = useSelected();

  const useEditable = usePipedCellPluginOption(plugins, 'useEditable');
  const editable = useEditable(true, cellProps);

  const [editing, setEditing] = useState(false);
  const [value, _setValue] = useOverridableState(initialValue);
  const valueRef = useRef(value);

  const setValue = useCallback((newValue: string) => {
    valueRef.current = newValue;
    _setValue(newValue);
  }, []);

  const startEditing = useCallback(() => editable && setEditing(true), [editable]);
  const cancelEdit = useCallback(() => setEditing(false), []);

  const confirmEdit = useCallback(() => {
    onChange(valueRef.current);
    setEditing(false);
  }, [onChange]);

  const convertToFormula = useCallback(() => {
    const tablePath = path.slice(0, 1);
    const columnIndex = last(path)!;
    changeColumnType(editor, tablePath, { kind: 'table-formula' }, columnIndex);
    cancelEdit();
  }, [editor, path, cancelEdit]);

  // Stop editing when focus is lost
  useEffect(() => {
    if (!focused && editing) {
      confirmEdit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);

  useImperativeHandle(ref, () => ({ startEditing }));

  return editing ? (
    <TableCellDefaultEditing
      value={value}
      cellProps={cellProps}
      onChange={setValue}
      onConfirm={confirmEdit}
      onCancel={cancelEdit}
      onConvertToFormula={convertToFormula}
    />
  ) : (
    <TableCellDefaultReadOnly {...cellProps} />
  );
});
