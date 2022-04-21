import { Result } from '@decipad/language';
import { css } from '@emotion/react';
import { FC, Fragment, useEffect, useState } from 'react';
import { ErrorMessage } from '../../atoms';
import { CodeResult } from '../../organisms';
import { cssVar, p16Bold, setCssVar } from '../../primitives';

const fnStyles = css(
  p16Bold,
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  { textTransform: 'uppercase' }
);

const styles = css({
  display: 'grid',
  gridTemplateColumns: 'auto auto',
  placeContent: 'start',
  alignItems: 'center',

  border: 'none',
});

interface AggregateTableDataProps<F extends string> {
  readonly aggregateFunctions: Set<F>;
  readonly aggregate: (fn: F) => Promise<Result>;
}
export function AggregateTableData<F extends string>({
  aggregate,
  aggregateFunctions,
}: AggregateTableDataProps<F>): ReturnType<FC> {
  return (
    <td css={styles}>
      {[...aggregateFunctions].map((fn) => {
        return (
          <Fragment key={fn}>
            <em css={fnStyles}>{fn}</em>
            <div>
              {' '}
              <Aggregate aggregate={() => aggregate(fn)} />
            </div>
          </Fragment>
        );
      })}
    </td>
  );
}
// TODO test and stories

// TODO extract
const Aggregate: FC<{ readonly aggregate?: () => Promise<Result> }> = ({
  aggregate,
}) => {
  const [result, setResult] = useState<Result | Error>();
  useEffect(() => {
    if (aggregate) {
      aggregate().then(setResult).catch(setResult);
    }
  }, [aggregate]);

  if (!result) {
    return <>Loading...</>;
  }
  if (result instanceof Error) {
    return <ErrorMessage message={result.message} />;
  }
  return <CodeResult {...result} variant="block" />;
};
