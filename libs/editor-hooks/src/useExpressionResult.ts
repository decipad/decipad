import { useState, useEffect } from 'react';
import { useComputer } from './useComputer';
import { ResultType } from '@decipad/computer-interfaces';

export const useExpressionResult = (expression: string) => {
  const computer = useComputer();
  const [result, setResult] = useState<ResultType | null>(null);

  useEffect(() => {
    const observable = computer.expressionResultFromText$(expression);
    const sub = observable.subscribe(setResult);
    return () => sub.unsubscribe();
  }, [computer, expression]);

  return result;
};
