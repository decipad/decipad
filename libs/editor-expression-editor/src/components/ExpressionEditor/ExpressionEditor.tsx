import { FC, ReactChild, useCallback, useEffect, useState } from 'react';
import { Plate, TNode } from '@udecode/plate';
import { AST, Computer } from '@decipad/language';
import * as configuration from '../../configuration';
import { editorNodesFromValue, expressionFromEditorNodes } from '../../utils';

interface ExpressionEditorProps {
  id: string;
  value: string;
  computer: Computer;
  onChange: (value: AST.Expression) => void;
  onSubmit: () => void;
  children: ReactChild;
}

export const ExpressionEditor = ({
  id,
  value,
  computer,
  onChange,
}: ExpressionEditorProps): ReturnType<FC> => {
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

  return (
    <Plate
      onChange={onPlateChange}
      initialValue={editorNodesFromValue(id, value)}
      plugins={configuration.plugins}
    ></Plate>
  );
};
