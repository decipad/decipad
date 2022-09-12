import { useEffect } from 'react';
import { Computer, parseBlock } from '@decipad/computer';
import { MyEditor } from '@decipad/editor-types';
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

      const insertName = getInsertableValue(editor, computer, elementId, code);
      if (!insertName) return;

      editor.insertText(insertName);
    };

    document.addEventListener('mousedown', onClick);

    return () => {
      document.removeEventListener('mousedown', onClick);
    };
  }, [editor, isSelected, code, computer]);
};

const DELIM_END = /[\s({[,]$/;

const getInsertableValue = (
  editor: MyEditor,
  computer: Computer,
  elementId: string,
  code: string
) => {
  const offset = editor.selection?.anchor.offset;
  const [left, right] = [code.slice(0, offset), code.slice(offset)];

  const variableName =
    getVariableName(computer, elementId) ||
    getVariableExpr(computer, elementId);
  if (!variableName) return null;

  const block = `${left} ${variableName} ${right}`;
  const insertable = parseBlock(block).error == null;
  if (!insertable) return null;

  let insertableName = `${variableName} `;

  if (!left.match(DELIM_END) && left) insertableName = ` ${insertableName}`;

  return insertableName;
};

const getVariableName = (computer: Computer, elementId: string) => {
  const res = computer.getStatement(elementId, 0);
  return res?.type === 'assign' ? res.args[0].args[0] : null;
};

const getVariableExpr = (computer: Computer, elementId: string) => {
  const result = computer.results.getValue().blockResults[elementId];

  if (result.type !== 'computer-result') return null;
  if (result.result.type.kind !== 'number') return null;

  return result.result.value?.toString() || null;
};

const getClickedInlineDef = (ev: MouseEvent): string => {
  const { target } = ev;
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
