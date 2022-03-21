import { FC, ReactChild, useCallback, useMemo, useState } from 'react';
import { Node, Transforms } from 'slate';
import { Plate, TNode, usePlateEditorRef } from '@udecode/plate';
import { Computer } from '@decipad/language';
import { noop } from '@decipad/utils';
import { nanoid } from 'nanoid';
import * as configuration from '../../configuration';
import { createOnSubmitPlugin } from '../../plugins';
import { editorNodesFromValue, expressionFromEditorNodes } from '../../utils';

interface ExpressionEditorProps {
  value: string;
  computer: Computer;
  onFocus?: () => void;
  onChange?: (value: string) => void;
  onLeave?: () => void;
  children?: ReactChild;
}

export const ExpressionEditor = ({
  value,
  computer,
  onFocus = noop,
  onChange = noop,
  onLeave = noop,
  children,
}: ExpressionEditorProps): ReturnType<FC> => {
  const [id] = useState(nanoid);
  const [, setError] = useState<Error | undefined>();
  // const editor = usePlateEditorRef(id);

  const onPlateChange = useCallback(
    (nodes: TNode[]) => {
      try {
        const exp = expressionFromEditorNodes(computer, nodes);
        if (exp) {
          onChange(Node.string(nodes[0]));
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
        setError(err as Error);
      }
    },
    [computer]
  );

  // const onValueSubmit = useCallback(() => {
  //   if (editor) {
  //     Transforms.setSelection(editor, { focus: undefined });
  //   }
  //   onSubmit();
  // }, [editor, onSubmit]);

  // const onSubmitPlugin = useMemo(
  //   () => createOnSubmitPlugin(onValueSubmit),
  //   [onValueSubmit]
  // );

  // const plugins = useMemo(() => [...configuration.plugins], []);

  return (
    <Plate
      id={id}
      plugins={[...configuration.plugins]}
      initialValue={editorNodesFromValue(id, value)}
      onChange={onPlateChange}
      editableProps={{ onFocus }}
    >
      {children}
    </Plate>
  );
};
