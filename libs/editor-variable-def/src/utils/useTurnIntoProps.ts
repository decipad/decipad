import { MyEditor, MyElement, useTEditorRef } from '@decipad/editor-types';
import { setNodes, findNodePath } from '@udecode/plate';
import { Path } from 'slate';
import { useMemo } from 'react';

export const defaultWidgetConversions: { title: string; value: string }[] = [
  { title: 'Input', value: 'expression' },
  { title: 'Toggle', value: 'toggle' },
  { title: 'Date', value: 'date' },
  { title: 'Slider', value: 'slider' },
  { title: 'Dropdown', value: 'dropdown' },
];

export const defaultConvertInto =
  (editor: MyEditor, at?: Path) => (value: string) => {
    const coercedKind =
      value === 'toggle'
        ? 'boolean'
        : value === 'date'
        ? 'date'
        : value === 'dropdown'
        ? 'string'
        : 'number';

    setNodes(
      editor,
      { variant: value, coerceToType: { kind: coercedKind, date: 'day' } },
      { at }
    );
  };

export const useTurnIntoProps = (element: MyElement) => {
  const editor = useTEditorRef();

  const onTurnInto = useMemo(
    () => defaultConvertInto(editor, findNodePath(editor, element)),
    [editor, element]
  );
  const turnInto = useMemo(
    () =>
      defaultWidgetConversions.filter(({ value }) => value !== element.variant),
    [element]
  );

  return {
    onTurnInto,
    turnInto,
  };
};
