import {
  ComponentProps,
  FC,
  ReactChild,
  useCallback,
  useMemo,
  useState,
} from 'react';
import { Transforms } from 'slate';
import { Plate, PlateProvider, TNode, usePlateEditorRef } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Computer, Parser } from '@decipad/language';
import { noop } from '@decipad/utils';
import { atoms } from '@decipad/ui';
import * as configuration from './configuration';
import { createOnLeavePlugin } from './plugins';
import { editorNodesFromValue, expressionFromEditorNodes } from './utils';

interface ExpressionEditorProps {
  value: string;
  computer: Computer;
  onFocus?: () => void;
  onChange?: (value: string) => void;
  onLeave?: () => void;
  children?: ReactChild;
}

interface ExpressionEditorEditorProps extends ExpressionEditorProps {
  id: string;
}

const parserErrorToCodeError = (
  error: Parser.ParserError
): ComponentProps<typeof atoms.CodeError> => {
  return {
    ...error,
    url: '/docs',
  };
};

export const ExpressionEditorEditor = ({
  id,
  value,
  computer,
  onFocus = noop,
  onChange = noop,
  onLeave = noop,
  children,
}: ExpressionEditorEditorProps): ReturnType<FC> => {
  const [parserError, setParserError] =
    useState<Parser.ParserError | undefined>();
  const editor = usePlateEditorRef(id);

  const onPlateChange = useCallback(
    (nodes: TNode[]) => {
      const { expression, error, source } = expressionFromEditorNodes(
        computer,
        nodes
      );
      if (error) {
        setParserError(error);
      } else if (expression) {
        onChange(source);
      }
    },
    [computer]
  );

  const onValueSubmit = useCallback(() => {
    if (editor) {
      Transforms.setSelection(editor, { focus: undefined });
    }
    onLeave();
  }, [editor, onLeave]);

  const onLeavePlugin = useMemo(
    () => createOnLeavePlugin(onValueSubmit),
    [onValueSubmit]
  );

  return (
    <Plate
      id={id}
      plugins={[...configuration.plugins, onLeavePlugin]}
      initialValue={editorNodesFromValue(id, value)}
      onChange={onPlateChange}
      editableProps={{ onFocus }}
    >
      {parserError && (
        <atoms.CodeError {...parserErrorToCodeError(parserError)} />
      )}
      {children}
    </Plate>
  );
};

export const ExpressionEditor = (
  props: ExpressionEditorProps
): ReturnType<FC> => {
  const [id] = useState(nanoid);
  return (
    <PlateProvider id={id}>
      <ExpressionEditorEditor {...props} id={id} />
    </PlateProvider>
  );
};
