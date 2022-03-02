import { noop } from '@decipad/utils';
import { FC, useMemo, useState } from 'react';
import {
  Plate,
  PlatePlugin,
  createAutoformatPlugin,
  createReactPlugin,
  createHistoryPlugin,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Parser } from '@decipad/language';
import { createOnChangePlugin } from './createOnChangePlugin';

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
  return <Plate plugins={plugins} id={editorId} editableProps={{ readOnly }} />;
};
