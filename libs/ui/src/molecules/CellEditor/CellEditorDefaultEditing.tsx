/* eslint decipad/css-prop-named-variable: 0 */
import { useEffect, useState, useMemo } from 'react';
import type { CellTextEditingProps } from './types';
import { usePipedCellPluginOption } from './usePipedCellPluginOption';
import { tdHorizontalPadding, tdVerticalPadding } from '../../styles/table';
import { withHistory } from 'slate-history';
import { Editable, ReactEditor, Slate, withReact } from 'slate-react';
import { createEditor } from 'slate';
import isHotkey from 'is-hotkey';

export const CellEditorDefaultEditing = (props: CellTextEditingProps) => {
  const {
    cellProps: {
      value: initialValue,
      plugins,
      onConvertToFormula,
      onSelectNextCell,
    },
    value,
    onChange,
    onConfirm,
    onCancel,
  } = props;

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
        onSelectNextCell?.();
        onConfirm();
        event.preventDefault();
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
    <CellInput
      initialValue={value}
      onChange={(newValue) => onChange(newValue)}
      onKeyDown={handleKeyDown}
    />,
    props
  );
};

interface CellInputProps {
  initialValue: string;
  onChange?: (value: string) => void;
  onKeyDown?: (event: React.KeyboardEvent) => void;
}

type CellInputValue = [
  {
    type: 'p';
    children: [{ text: string }];
  }
];

const CellInput = ({ initialValue, onChange, onKeyDown }: CellInputProps) => {
  const [editor] = useState(() => withHistory(withReact(createEditor())));

  const initialSlateValue: CellInputValue = useMemo(
    () => [
      {
        type: 'p',
        children: [{ text: initialValue }],
      },
    ],
    [initialValue]
  );

  const handleChange = (value: CellInputValue) => {
    onChange?.(value[0].children[0].text);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (isHotkey('mod+a', event)) {
      editor.select([]);
      event.preventDefault();
      return;
    }

    onKeyDown?.(event);
  };

  // Auto-focus end of input
  useEffect(() => {
    setTimeout(() => {
      ReactEditor.focus(editor);
      editor.select(editor.end([]));
    }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      // Prevent keyboard shortcuts from interfering with the outer editor
      onKeyDown={(event) => event.stopPropagation()}
      css={{
        cursor: 'text',
        minHeight: '100%',
        // Ensure the input is flush against the cell border
        paddingTop: tdVerticalPadding,
        paddingBottom: tdVerticalPadding,
        paddingLeft: 'var(--td-padding-left)',
        paddingRight: tdHorizontalPadding,
      }}
    >
      <Slate
        editor={editor}
        initialValue={initialSlateValue}
        onChange={handleChange as any}
      >
        <Editable onKeyDown={handleKeyDown} />
      </Slate>
    </div>
  );
};
