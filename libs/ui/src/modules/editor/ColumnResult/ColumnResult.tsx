import { FC } from 'react';
import { concatMap, distinctUntilChanged, map } from 'rxjs';
import { useObservable } from 'rxjs-hooks';
import { dequal } from '@decipad/utils';
import { CodeResultProps } from '../../../types';
import { LabeledColumnResult } from './LabeledColumnResult';
import { SimpleColumnResult } from './SimpleColumnResult';
import { useComputer } from '@decipad/editor-hooks';

export const ColumnResult: FC<
  CodeResultProps<'materialized-column'> | CodeResultProps<'column'>
> = ({ element, ...result }) => {
  const computer = useComputer();

  const labels = useObservable(() =>
    computer.explainDimensions$.observe(result).pipe(
      map((p) => Promise.resolve(p)),
      concatMap((p) => p),
      distinctUntilChanged((a, b) => dequal(a, b))
    )
  );

  console.log('labels', labels);

  return labels ? (
    <LabeledColumnResult labels={labels} element={element} {...result} />
  ) : (
    <SimpleColumnResult element={element} {...result} />
  );
};
