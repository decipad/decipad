import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { Parser } from '@decipad/language';
import { noop } from '@decipad/utils';
import {
  createHistoryPlugin,
  createPlateOptions,
  createPluginFactory,
  createReactPlugin,
  Plate,
  PlatePlugin,
  PlatePluginComponent,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { FC, useMemo, useState } from 'react';
import { Descendant } from 'slate';
import { createOnChangePlugin } from './createOnChangePlugin';
import { PlateCodeLine } from './PlateCodeLine';

const components: Record<string, PlatePluginComponent> = {
  [ELEMENT_CODE_LINE]: PlateCodeLine,
};

interface ExpressionEditorProps {
  readOnly?: boolean;
  blockId: string;
  onChangeValue?: (block: Parser.Solution) => void;
  onParserError?: (block: Parser.ParserError) => void;
  value?: string;
}

const initialPlugins: PlatePlugin[] = [
  createReactPlugin(),
  createHistoryPlugin(),
  createPluginFactory({
    key: ELEMENT_CODE_LINE,
    isElement: true,
    component: PlateCodeLine,
  }),
];

function initialValueFromText(text: string): Descendant[] {
  return [
    {
      type: ELEMENT_CODE_LINE,
      children: [{ text }],
    } as Descendant,
  ];
}

export const ExpressionEditor = ({
  readOnly = false,
  blockId,
  value = '',
  onChangeValue = noop,
  onParserError = noop,
}: ExpressionEditorProps): ReturnType<FC> => {
  const [editorId] = useState(nanoid);
  const plugins = useMemo(() => {
    const onChange = createOnChangePlugin({
      blockId,
      onChange: onChangeValue,
      onParserError,
    });
    return [...initialPlugins, onChange];
  }, [blockId, onChangeValue, onParserError]);
  const initialValue = initialValueFromText(value);
  console.log({ components, initialValue });
  return (
    <Plate
      initialValue={initialValue}
      plugins={plugins}
      id={editorId}
      components={components}
      editableProps={{ readOnly }}
      options={createPlateOptions()}
    />
  );
};
