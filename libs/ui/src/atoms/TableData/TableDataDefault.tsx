import { useState, useEffect, useCallback, useImperativeHandle, useRef, forwardRef } from 'react';
import { useSelected } from 'slate-react';
import { useOverridableState } from '@decipad/react-utils';
import type { CellProps } from './types';
import { useIsCellEditable } from './useIsCellEditable';
import { TableDataDefaultReadOnly } from './TableDataDefaultReadOnly';
import { TableDataDefaultEditing } from './TableDataDefaultEditing';

export interface TableDataDefaultRef {
  startEditing: () => void;
}

export const TableDataDefault = forwardRef<
  TableDataDefaultRef,
  CellProps
>((cellProps, ref) => {
  const {
    isUserContent,
    value: initialValue,
    onChange,
  } = cellProps;

  const readOnlyComponent = <TableDataDefaultReadOnly {...cellProps} />;

  if (!isUserContent) return readOnlyComponent;

  const focused = useSelected();
  const editable = useIsCellEditable(cellProps);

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
    onChange?.(valueRef.current);
    setEditing(false);
  }, [onChange]);

  // Stop editing when focus is lost
  useEffect(() => {
    if (!focused && editing) {
      confirmEdit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);

  useImperativeHandle(ref, () => ({ startEditing }));

  return editing ? (
    <TableDataDefaultEditing
      value={value}
      cellProps={cellProps}
      onChange={setValue}
      onConfirm={confirmEdit}
      onCancel={cancelEdit}
    />
  ) : readOnlyComponent;
});
