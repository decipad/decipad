import { FC, ReactChild, useCallback, useMemo, useState } from 'react';
import { Node } from 'slate';
import { Plate, TNode } from '@udecode/plate';
import { Computer } from '@decipad/language';
import { noop } from '@decipad/utils';
import { nanoid } from 'nanoid';
import * as configuration from '../../configuration';
import { createOnSubmitPlugin } from '../../plugins';
import { editorNodesFromValue, expressionFromEditorNodes } from '../../utils';

interface ExpressionEditorProps {
  value: string;
  computer: Computer;
  onChange?: (value: string) => void;
  onSubmit?: () => void;
  children?: ReactChild;
}

export const ExpressionEditor = ({
  value,
  computer,
  onChange = noop,
  onSubmit = noop,
  children,
}: ExpressionEditorProps): ReturnType<FC> => {
  const [id] = useState(nanoid);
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

  const onSubmitPlugin = useMemo(
    () => createOnSubmitPlugin(onSubmit)(),
    [onSubmit]
  );

  return (
    <Plate
      onChange={onPlateChange}
      initialValue={editorNodesFromValue(id, value)}
      plugins={[...configuration.plugins, onSubmitPlugin]}
    >
      {children}
    </Plate>
  );
};
