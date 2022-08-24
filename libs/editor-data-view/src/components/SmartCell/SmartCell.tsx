import { FC, useEffect, useState } from 'react';
import { templates } from '@decipad/ui';
import { useComputer } from '@decipad/react-contexts';
import { Result } from '@decipad/computer';
import { EMPTY } from 'rxjs';
import { SmartProps } from '../DataViewDataLayout';
import { maybeAggregate } from '../../utils/maybeAggregate';

export const SmartCell: FC<SmartProps> = ({
  column,
  tableName,
  aggregationType,
  rowSpan,
  colSpan,
  onHover,
  hover,
  alignRight,
}: SmartProps) => {
  const computer = useComputer();
  const [result, setResult] = useState<Result.Result | null>(null);
  const expression = maybeAggregate(
    tableName,
    column.name,
    column.type.kind,
    aggregationType
  );

  useEffect(() => {
    const sub = (
      (typeof expression === 'string' &&
        computer.expressionResultFromText$(expression)) ||
      EMPTY
    ).subscribe((r) => {
      setResult(r);
    });
    return () => sub.unsubscribe();
  }, [computer, expression]);

  return result === null ? null : (
    <templates.SmartCell
      aggregationType={aggregationType}
      result={result}
      rowSpan={rowSpan}
      colSpan={colSpan}
      onHover={onHover}
      hover={hover}
      alignRight={alignRight}
    ></templates.SmartCell>
  );
};
