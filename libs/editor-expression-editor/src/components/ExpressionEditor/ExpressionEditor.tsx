import {
  FC,
  ReactChild,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Plate, TNode } from '@udecode/plate';
import { AST, Computer } from '@decipad/language';
import { noop } from '@decipad/utils';
import * as configuration from '../../configuration';
import { createOnSubmitPlugin } from '../../plugins';
import { editorNodesFromValue, expressionFromEditorNodes } from '../../utils';
import { nanoid } from 'nanoid';

interface ExpressionEditorProps {
  value: string;
  computer: Computer;
  onChange?: (value: AST.Expression) => void;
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
  const [expression, setExpression] = useState<AST.Expression | undefined>();
  const [, setError] = useState<Error | undefined>();
  const onPlateChange = useCallback(
    (children: TNode[]) => {
      try {
        const exp = expressionFromEditorNodes(computer, children);
        if (exp) {
          setExpression(exp);
        }
      } catch (err) {
        setError(err as Error);
      }
    },
    [computer]
  );

  useEffect(() => {
    if (expression) {
      onChange(expression);
    }
  }, [onChange, expression]);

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
