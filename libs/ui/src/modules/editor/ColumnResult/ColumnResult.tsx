import { FC, useEffect, useState } from 'react';
import { concatMap, distinctUntilChanged } from 'rxjs';
import { CodeResultProps } from '../../../types';
import { LabeledColumnResult } from './LabeledColumnResult';
import { SimpleColumnResult } from './SimpleColumnResult';
import { useComputer } from '@decipad/editor-hooks';
import { DimensionExplanation } from '@decipad/computer-interfaces';
import { dequal } from '@decipad/utils';

export const ColumnResult: FC<
  CodeResultProps<'materialized-column'> | CodeResultProps<'column'>
> = ({ element, ...result }) => {
  const computer = useComputer();
  const [labels, setLabels] = useState<DimensionExplanation[] | undefined>(
    undefined
  );

  useEffect(() => {
    const sub = computer.explainDimensions$
      .observe(result)
      .pipe(
        concatMap(async (explanation) => explanation),
        distinctUntilChanged((a, b) => dequal(a, b))
      )
      .subscribe((explanation) => {
        if (explanation && !dequal(explanation, labels)) {
          setLabels(explanation);
        }
      });
    return () => sub.unsubscribe();
  }, [computer.explainDimensions$, labels, result]);

  return labels ? (
    <LabeledColumnResult labels={labels} element={element} {...result} />
  ) : (
    <SimpleColumnResult element={element} {...result} />
  );
};
