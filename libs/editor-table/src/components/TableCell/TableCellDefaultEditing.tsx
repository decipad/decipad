import { useRef, useEffect } from 'react';
import type { CellTextEditingProps } from '../../types';
import { usePipedCellPluginOption } from '../../hooks/usePipedCellPluginOption';

export const TableCellDefaultEditing = (props: CellTextEditingProps) => {
  const {
    cellProps: {
      value: initialValue,
      plugins,
    },
    value,
    onChange,
    onConfirm,
    onCancel,
    onConvertToFormula,
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus
  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.select();
    }, 0);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      // Must convert to formula inside keydown handler to auto-focus formula
      case '=':
        if (value.length === 0) {
          onConvertToFormula();
        }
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

  const useRenderAboveTextEditor = usePipedCellPluginOption(plugins, 'useRenderAboveTextEditor');

  return useRenderAboveTextEditor(
    <input
      css={{
        width: '100%',
      }}
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
    />,
    props,
  );
};
