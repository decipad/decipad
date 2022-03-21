import {
  FC,
  ReactChild,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Node, Transforms } from 'slate';
import { createPlateEditor, Plate, PlateEditor, TNode } from '@udecode/plate';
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
  onSubmit?: () => void;
  children?: ReactChild;
}

export const ExpressionEditor = ({
  value,
  computer,
  onFocus = noop,
  onChange = noop,
  onSubmit = noop,
  children,
}: ExpressionEditorProps): ReturnType<FC> => {
  const [id] = useState(nanoid);
  const [editor, setEditor] = useState<undefined | PlateEditor>();
  const [, setError] = useState<Error | undefined>();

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

  const onValueSubmit = useCallback(() => {
    if (editor) {
      Transforms.setSelection(editor, { focus: undefined });
    }
    onSubmit();
  }, [editor, onSubmit]);

  const onSubmitPlugin = useMemo(
    () => createOnSubmitPlugin(onValueSubmit),
    [onValueSubmit]
  );

  const plugins = useMemo(
    () => [...configuration.plugins, onSubmitPlugin],
    [onSubmitPlugin]
  );

  useEffect(() => {
    if (!editor) {
      setEditor(createPlateEditor({ id, plugins }));
    }
  }, [editor]);

  return (
    <Plate
      id={id}
      editor={editor}
      plugins={plugins}
      initialValue={editorNodesFromValue(id, value)}
      onChange={onPlateChange}
      editableProps={{ onFocus }}
    >
      {children}
    </Plate>
  );
};
