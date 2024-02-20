/* eslint decipad/css-prop-named-variable: 0 */
import { useEffect, useState, useMemo } from 'react';
import type { CellTextEditingProps } from './types';
import { usePipedCellPluginOption } from './usePipedCellPluginOption';
import { tdHorizontalPadding, tdVerticalPadding } from '../../../styles/table';
import isHotkey from 'is-hotkey';
import { css } from '@emotion/react';
import styled from '@emotion/styled';
import {
  toDOMNode,
  useEditorRef,
  focusEditor,
  getEndPoint,
  getBlockAbove,
  Plate,
  PlateContent,
  createPlateEditor,
  Value,
  PlatePlugin,
  TText,
  isText,
} from '@udecode/plate-common';
import { ELEMENT_PARAGRAPH, ELEMENT_SMART_REF, ELEMENT_TD, SmartRefElement } from '@decipad/editor-types';
import { decorateCode } from '@decipad/editor-utils';
import {getExprRef, RemoteComputer} from '@decipad/remote-computer';
import {useComputer} from '@decipad/react-contexts';
import { createAutoCompleteMenuPlugin } from './AutoCompleteMenu';
import { createSmartRefPlugin } from './SmartRef';
import {nanoid} from 'nanoid';

export const CellEditorDefaultEditing = (props: CellTextEditingProps) => {
  const { cellProps, value, onChange, onConfirm, onCancel } = props;

  const {
    value: initialValue,
    plugins,
    onConvertToFormula,
    onSelectNextCell,
  } = cellProps;

  const editor = useEditorRef();

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const cellEntry = getBlockAbove(editor, {
      at: editor.selection?.focus,
      match: { type: ELEMENT_TD },
    });
    if (!cellEntry) return;

    /**
     * Note: onConfirm must be called before setting the selection to ensure
     * that the selection is set correctly.
     */

    switch (event.key) {
      case 'Tab': {
        onConfirm();
        event.preventDefault();
        onSelectNextCell?.(event.shiftKey ? 'before' : 'after');
        break;
      }
      case 'Enter': {
        onConfirm();
        onSelectNextCell?.(event.shiftKey ? 'top' : 'bottom');
        break;
      }
      case 'ArrowUp': {
        onConfirm();
        onSelectNextCell?.('top');
        break;
      }
      case 'ArrowDown': {
        onConfirm();
        onSelectNextCell?.('bottom');
        break;
      }
      case 'Escape': {
        onChange(initialValue);
        onCancel();
        break;
      }
    }
  };

  // Convert to formula if the value becomes '='
  useEffect(() => {
    if (value === '=') {
      onConvertToFormula?.();
      onCancel();
    }
  }, [value, onConvertToFormula, onCancel]);

  /**
   * COMPAT: In Chrome and WebKit, pressing the up arrow when on the first line
   * of a nested contenteditable, or the down arrow on the last line, moves the
   * cursor to the parent contenteditable. In the absence of a workaround to
   * prevent this, we should ensure that the cell editor stops editing when
   * this happens.
   */
  useEffect(() => {
    const editorEl = toDOMNode(editor, editor);
    editorEl?.addEventListener('focus', onConfirm);
    return () => {
      editorEl?.removeEventListener('focus', onConfirm);
    };
  }, [onConfirm, editor]);

  const useRenderAboveTextEditor = usePipedCellPluginOption(
    plugins,
    'useRenderAboveTextEditor'
  );

  const useTextAlign = usePipedCellPluginOption(plugins, 'useTextAlign');

  const textAlign = useTextAlign('left', cellProps);

  const cellInput = useRenderAboveTextEditor(
    <CellInput
      initialText={value}
      textAlign={textAlign}
      onChange={(newValue) => onChange(newValue)}
      onKeyDown={handleKeyDown}
    />,
    props
  );

  return (
    <>
      <ValueContentSize aria-hidden>{value}</ValueContentSize>
      {cellInput}
    </>
  );
};

const ValueContentSize = styled.div`
  opacity: 0;
  pointer-events: none;
`;

interface CellInputProps {
  initialText: string;
  textAlign?: React.CSSProperties['textAlign'];
  onChange?: (value: string) => void;
  onKeyDown?: (event: React.KeyboardEvent) => void;
}

const cellInputStyles = css({
  cursor: 'text',
  // Ensure the input is flush against the cell border
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  '&, & [data-slate-editor], & [data-slate-node=element]': {
    height: '100%',
  },
  '& [data-slate-node=element]': {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  paddingTop: tdVerticalPadding,
  paddingBottom: tdVerticalPadding,
  /**
   * --td-placeholder-width ensures that the content of the cell input does not
   * overlap with the placeholder.
   */
  paddingLeft: `var(--td-placeholder-width, ${tdHorizontalPadding}px)`,
  paddingRight: tdHorizontalPadding,
});

export const createCellEditorInputPlugin = (
  computer: RemoteComputer
): PlatePlugin => ({
  key: 'cell-editor-input',
  decorate: decorateCode(computer, ELEMENT_PARAGRAPH),
  withOverrides: (editor) => {
    const { insertText, insertTextData } = editor;

    // Prevent inserting text containing line breaks
    // eslint-disable-next-line no-param-reassign
    editor.insertText = (text) => {
      insertText(text.replace(/\n+/g, ' '));
    };

    // Prevent pasting Slate fragments
    // eslint-disable-next-line no-param-reassign
    editor.insertData = insertTextData;

    return editor;
  },
});

type CellInputValue = [
  {
    type: typeof ELEMENT_PARAGRAPH;
    children: CellInputInlineValue[];
  }
];

type CellInputInlineValue = TText | SmartRefElement;

const CellInput = ({
  initialText,
  textAlign,
  onChange,
  onKeyDown,
}: CellInputProps) => {
  const computer = useComputer();

  const [editor] = useState(() => createPlateEditor({
    plugins: [
      createCellEditorInputPlugin(computer),
      createAutoCompleteMenuPlugin(),
      createSmartRefPlugin(),
    ],
  }));

  // Serialize the value to a string
  const handleChange = (value: CellInputValue) => {
    const inlines = value[0].children;

    const serializedValue = inlines.map((inline) => {
      if (isText(inline))
        return inline.text;

      if (inline.type === ELEMENT_SMART_REF)
        return getExprRef(inline.blockId);

      throw new Error(`Unexpected inline type: ${inline.type}`);
    }).join('');

    onChange?.(serializedValue);
  };

  const initialValue: Value = useMemo(
    () => [
      {
        id: nanoid(),
        type: ELEMENT_PARAGRAPH,
        children: [{ text: initialText }],
      },
    ],
    [initialText]
  );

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
    focusEditor(editor, getEndPoint(editor, []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      // Prevent keyboard shortcuts from interfering with the outer editor
      onKeyDown={(event) => event.stopPropagation()}
      css={[cellInputStyles, { textAlign }]}
    >
      <Plate
        editor={editor}
        initialValue={initialValue}
        onChange={handleChange as any}
      >
        <PlateContent
          onKeyDown={handleKeyDown}
        />
      </Plate>
    </div>
  );
};
