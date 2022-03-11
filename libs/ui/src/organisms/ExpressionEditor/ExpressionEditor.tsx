import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { Parser } from '@decipad/language';
import { noop } from '@decipad/utils';
import {
  createAutoformatPlugin,
  createHistoryPlugin,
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

const components = {
  ELEMENT_CODE_LINE: PlateCodeLine,
} as Record<string, PlatePluginComponent>;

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
  createAutoformatPlugin({
    rules: [],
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
  console.log('expression editor', initialValue);
  return (
    <div style={{ border: '1 px solid red' }}>
      <Plate
        initialValue={initialValue}
        plugins={plugins}
        id={editorId}
        components={components}
        editableProps={{ readOnly }}
      />
    </div>
  );
};
