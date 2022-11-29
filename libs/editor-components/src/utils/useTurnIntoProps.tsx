import {
  ELEMENT_BLOCKQUOTE,
  ELEMENT_CALLOUT,
  ELEMENT_CODE_LINE,
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_PARAGRAPH,
  MyEditor,
  MyElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { findNodePath, setNodes } from '@udecode/plate';
import { icons } from '@decipad/ui';
import { useMemo, ReactNode } from 'react';
import { Path } from 'slate';

export const defaultTextConversions: {
  icon: ReactNode;
  title: string;
  value: string;
}[] = [
  {
    icon: <icons.Calculations />,
    title: 'Calculation',
    value: ELEMENT_CODE_LINE,
  },
  { icon: <icons.Callout />, title: 'Callout', value: ELEMENT_CALLOUT },
  { icon: <icons.Heading1 />, title: 'Heading', value: ELEMENT_H2 },
  { icon: <icons.Heading2 />, title: 'Sub-heading', value: ELEMENT_H3 },
  { title: 'Paragraph', value: ELEMENT_PARAGRAPH },
  { icon: <icons.Quote />, title: 'Quote', value: ELEMENT_BLOCKQUOTE },
];

export const defaultConvertInto =
  (editor: MyEditor, at?: Path) => (value: string) => {
    setNodes(editor, { type: value }, { at });
  };

export const useTurnIntoProps = (element: MyElement) => {
  const editor = useTEditorRef();

  const onTurnInto = useMemo(
    () => defaultConvertInto(editor, findNodePath(editor, element)),
    [editor, element]
  );
  const turnInto = useMemo(
    () => defaultTextConversions.filter(({ value }) => value !== element.type),
    [element]
  );

  return {
    onTurnInto,
    turnInto,
  };
};
