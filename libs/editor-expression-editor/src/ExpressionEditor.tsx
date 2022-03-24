import {
  ComponentProps,
  FC,
  ReactChild,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Transforms } from 'slate';
import { Plate, PlateProvider, TNode, usePlateEditorRef } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { Computer, Parser } from '@decipad/language';
import { noop } from '@decipad/utils';
import { atoms } from '@decipad/ui';
import { css } from '@emotion/react';
import * as configuration from './configuration';
import { createOnLeavePlugin, createCodeLinePlugin } from './plugins';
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

const baseWrapperStyles = css({
  minWidth: '299px',
});

const errorContainerStyles = css({
  gridColumnStart: 2,
  gridColumnEnd: 2,
  alignSelf: 'center',
  padding: '0.5rem',
});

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
  const parserErrorRef = useRef<Parser.ParserError | undefined>();

  const onPlateChange = useCallback(
    (nodes: TNode[]) => {
      const { expression, error, source } = expressionFromEditorNodes(
        computer,
        nodes
      );
      if (error) {
        setParserError(error);
      } else if (expression) {
        setParserError(undefined);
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

  const plugins = useMemo(
    () => [
      ...configuration.plugins,
      createCodeLinePlugin(parserErrorRef),
      createOnLeavePlugin(onValueSubmit),
    ],
    [onValueSubmit]
  );

  useEffect(() => {
    parserErrorRef.current = parserError;
  }, [parserError]);

  return (
    <div
      css={{
        ...baseWrapperStyles,
        display: 'grid',
        gridTemplateColumns: parserError ? '0.95fr 0.05fr' : '1fr',
      }}
    >
      <div
        css={{
          overflow: 'hidden',
          gridColumnStart: 1,
          gridColumnEnd: parserError ? 1 : 2,
        }}
      >
        <Plate
          id={id}
          plugins={plugins}
          initialValue={editorNodesFromValue(id, value)}
          onChange={onPlateChange}
          editableProps={{ onFocus }}
        >
          {children}
        </Plate>
      </div>
      {parserError && (
        <div css={errorContainerStyles}>
          <atoms.CodeError {...parserErrorToCodeError(parserError)} />
        </div>
      )}
    </div>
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
