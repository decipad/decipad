/* eslint decipad/css-prop-named-variable: 0 */
import { useRef, useEffect } from 'react';
import type { CellTextEditingProps } from './types';
import { usePipedCellPluginOption } from './usePipedCellPluginOption';
import styled from '@emotion/styled';
import { editNextCell } from './editNextCell';
import { useEditorRef } from '@udecode/plate-common';

export const CellEditorDefaultEditing = (props: CellTextEditingProps) => {
  const {
    cellProps: { value: initialValue, plugins, onConvertToFormula, path },
    value,
    onChange,
    onConfirm,
    onCancel,
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);
  const editor = useEditorRef();

  // Auto-focus end of input
  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(value.length, value.length);
    }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      // Must convert to formula inside keydown handler to auto-focus formula
      case '=':
        if (value.length === 0) {
          onConvertToFormula?.();
          onCancel();
        }
        break;
      case 'Tab':
        event.preventDefault();
        onConfirm();
        editNextCell(editor, path);
        break;
      case 'Enter':
        onConfirm();
        break;
      case 'Escape':
        onChange(initialValue);
        onCancel();
        break;
    }
  };

  const useRenderAboveTextEditor = usePipedCellPluginOption(
    plugins,
    'useRenderAboveTextEditor'
  );

  return useRenderAboveTextEditor(
    <StyledInput
      size={Math.max(value.length - 2, 5)}
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
    />,
    props
  );
};

const StyledInput = styled.input({
  background: 'transparent',
});
