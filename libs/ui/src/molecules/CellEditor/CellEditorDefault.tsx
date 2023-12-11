import {
  useState,
  useEffect,
  useCallback,
  useImperativeHandle,
  useRef,
  forwardRef,
  useMemo,
} from 'react';
import { useSelected } from 'slate-react';
import { useOverridableState } from '@decipad/react-utils';
import type { CellProps } from './types';
import { useIsCellEditable } from './useIsCellEditable';
import { CellEditorDefaultReadOnly } from './CellEditorDefaultReadOnly';
import { CellEditorDefaultEditing } from './CellEditorDefaultEditing';
import { focusEditor } from '@udecode/plate-common';
import {
  ELEMENT_TD,
  TableCellElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';

export interface CellEditorDefaultRef {
  startEditing: (replacementValue?: string) => void;
}

export const TABLE_CELL_TO_CELL_EDITOR: WeakMap<
  TableCellElement,
  CellEditorDefaultRef
> = new WeakMap();

export const CellEditorDefault = forwardRef<CellEditorDefaultRef, CellProps>(
  (cellProps, ref) => {
    const {
      value: initialValue,
      onChange,
      onEditingChange,
      element,
    } = cellProps;

    const readOnlyComponent = <CellEditorDefaultReadOnly {...cellProps} />;

    const editor = useTEditorRef();
    const focused = useSelected();
    const editable = useIsCellEditable(cellProps);

    const [editing, setEditing] = useState(false);
    const [value, _setValue] = useOverridableState(initialValue);
    const valueRef = useRef(value);

    const setValue = useCallback(
      (newValue: string) => {
        valueRef.current = newValue;
        _setValue(newValue);
      },
      [_setValue]
    );

    const startEditing: CellEditorDefaultRef['startEditing'] = useCallback(
      (replacementValue) => {
        if (!editable) return;

        if (replacementValue !== undefined) {
          setValue(replacementValue);
        }

        setEditing(true);
      },
      [editable, setValue]
    );

    const stopEditing = useCallback(() => {
      setEditing(false);

      /**
       * Unless the stopEditing was caused by a blur event, we want to return
       * focus to the editor.
       */
      if (focused) {
        focusEditor(editor);
      }
    }, [editor, focused]);

    const cancelEdit = stopEditing;

    const confirmEdit = useCallback(() => {
      onChange?.(valueRef.current);
      stopEditing();
    }, [onChange, stopEditing]);

    // Keep onEditingChange up to date
    useEffect(() => {
      onEditingChange?.(editing);
    }, [editing, onEditingChange]);

    // Stop editing when focus is lost
    useEffect(() => {
      if (!focused && editing) {
        confirmEdit();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [focused]);

    const imperativeHandle: CellEditorDefaultRef = useMemo(
      () => ({
        startEditing,
      }),
      [startEditing]
    );

    useImperativeHandle(ref, () => imperativeHandle, [imperativeHandle]);

    useEffect(() => {
      if (!isElementOfType(element, ELEMENT_TD)) return;
      TABLE_CELL_TO_CELL_EDITOR.set(element, imperativeHandle);
      return () => {
        TABLE_CELL_TO_CELL_EDITOR.delete(element);
      };
    }, [element, imperativeHandle]);

    return editing ? (
      <CellEditorDefaultEditing
        value={value}
        cellProps={cellProps}
        onChange={setValue}
        onConfirm={confirmEdit}
        onCancel={cancelEdit}
      />
    ) : (
      readOnlyComponent
    );
  }
);
