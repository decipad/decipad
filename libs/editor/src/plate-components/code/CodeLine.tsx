import { types } from '@decipad/editor-config';
import { ELEMENT_CODE_LINE, ELEMENT_INPUT } from '@decipad/editor-types';
import {
  IdentifiedResult,
  isBracketError,
  isSyntaxError,
} from '@decipad/language';
import { useResults } from '@decipad/react-contexts';
import { docs } from '@decipad/routing';
import { organisms } from '@decipad/ui';
import { useEditorState } from '@udecode/plate';
import { Editor, Node, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { useComputer } from '../../contexts';

export const CodeLine: types.PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const editor = useEditorState();

  if (!element || element.type !== ELEMENT_CODE_LINE) {
    throw new Error('CodeLine is meant to render code line elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeLine is not a leaf');
  }

  const computer = useComputer();
  const { blockResults: lineResults } = useResults();

  const { id: lineId } = element;

  const line = lineResults[lineId];
  const lineResult = line?.results[0];
  const statement = computer.getStatement(line?.blockId, 0);
  const syntaxError = getSyntaxError(line);

  return (
    <div {...attributes}>
      <organisms.CodeLine
        displayInline={!computer.isLiteralValueOrAssignment(statement)}
        displayConvertInfo={computer.isLiteralOrUnitAssignment(line?.blockId)}
        onConvert={(): void => {
          const at = ReactEditor.findPath(editor, element);
          if (!statement || statement.type !== 'assign') {
            return;
          }
          const variableName = statement?.args[0].args[0];
          const lineText = Editor.string(editor, at);
          const expression = statement.args[1];
          if (!expression) {
            return;
          }
          const valueString = lineText.slice(
            expression.start?.char || 0,
            (expression.end?.char || 0) + 1
          );
          Editor.withoutNormalizing(editor, () => {
            Transforms.setNodes(
              editor,
              {
                type: ELEMENT_INPUT,
                value: valueString,
                variableName,
              } as Partial<Node>,
              { at }
            );
            Transforms.liftNodes(editor, {
              at,
              // split: true,
            });
          });
        }}
        result={lineResult}
        syntaxError={syntaxError}
      >
        {children}
      </organisms.CodeLine>
    </div>
  );
};

function getSyntaxError(line: IdentifiedResult) {
  if (!line || !line.error) {
    return undefined;
  }
  const { error } = line;
  if (!line.isSyntaxError) {
    return {
      message: error.message,
      url: docs({}).page({ name: 'errors' }).$,
    };
  }
  return isSyntaxError(error)
    ? {
        line: isSyntaxError(error) && error.line != null ? error.line : 1,
        column: isSyntaxError(error) && error.column != null ? error.column : 1,
        message: error.message,
        detailMessage: error.detailMessage,
        expected: error.expected,
        url: `${docs({}).page({ name: 'errors' }).$}#syntax-error`,
      }
    : isBracketError(error.bracketError)
    ? {
        message: 'Bracket error',
        bracketError: error.bracketError,
        url: `${docs({}).page({ name: 'errors' }).$}#syntax-error`,
      }
    : {
        message: error.message,
        url: docs({}).page({ name: 'errors' }).$,
      };
}
