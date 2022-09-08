import { useEffect } from 'react';
import { Computer } from '@decipad/computer';
import { MyEditor } from '@decipad/editor-types';
import { parseBlock } from '@decipad/language';
import { useComputer } from '@decipad/react-contexts';

export const useCodeLineClickReference = (
  editor: MyEditor,
  isSelected: boolean,
  code: string
) => {
  const computer = useComputer();

  useEffect(() => {
    if (!isSelected) return;

    const onClick = (ev: MouseEvent) => {
      const elementId = getClickedInlineDef(ev);
      if (!elementId) return;

      ev.preventDefault();

      const variableName = getVariableName(computer, elementId);
      if (!variableName) return;

      const insertName = getInsertableName(editor, code, variableName);
      if (!insertName) return;

      editor.insertText(insertName);
    };

    document.addEventListener('mousedown', onClick);

    return () => {
      document.removeEventListener('mousedown', onClick);
    };
  }, [editor, isSelected, code, computer]);
};

const getInsertableName = (
  editor: MyEditor,
  code: string,
  variable: string
) => {
  const offset = editor.selection?.anchor.offset;
  const [left, right] = [code.slice(0, offset), code.slice(offset)];

  const block = `${left} ${variable} ${right}`;
  const insertable = parseBlock(block).error == null;
  if (!insertable) return null;

  let insertableName = variable;

  if (!left.endsWith(' ') && left) insertableName = ` ${insertableName}`;
  if (!right.endsWith(' ')) insertableName = `${insertableName} `;

  return insertableName;
};

const getVariableName = (computer: Computer, elementId: string) => {
  const res = computer.getStatement(elementId, 0);
  return res?.type === 'assign' ? res.args[0].args[0] : null;
};

const getClickedInlineDef = (ev: MouseEvent): string => {
  const target = ev.target;
  const inlineNumberEl =
    target instanceof HTMLElement ? getInlineElementParent(target) : null;

  return inlineNumberEl?.id || '';
};

const getInlineElementParent = (
  childElement: HTMLElement
): HTMLElement | null => {
  let element: HTMLElement | null = childElement;

  while (element) {
    const isInline =
      element?.dataset?.slateNode === 'element' &&
      element?.dataset?.slateInline === 'true';

    if (isInline) return element;

    element = element.parentElement;
  }

  return null;
};
