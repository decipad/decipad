import { getUTCDateSpecificity, parseUTCDate } from '../date';
import { build as t } from '../type';
import { l, n, seq, date } from '../utils';

import { makeContext } from './context';
import {
  getDateSequenceLength,
  getNumberSequenceCount,
  inferSequence,
} from './sequence';

const nilCtx = makeContext();

it('infers sequences of numbers', async () => {
  expect(await inferSequence(nilCtx, seq(l(1), l(10), l(1)))).toEqual(
    t.column(t.number(), 10)
  );
});

it('catches multiple errors', async () => {
  const msg = async (start: number, end: number, by: number) =>
    (await inferSequence(nilCtx, seq(l(start), l(end), l(by)))).errorCause
      ?.message;

  expect(await msg(10, 1, 1)).toEqual('Divergent sequence');
  expect(await msg(1, 10, -1)).toEqual('Divergent sequence');
  expect(await msg(1, 10, 0)).toEqual('Sequence interval must not be zero');
});

it('refuses variable references anywhere in the sequence', async () => {
  const ctx = makeContext({
    initialGlobalScope: [
      ['Bad', t.number()],
      ['Month', t.date('month')],
    ],
  });

  const err = async (...args: Parameters<typeof seq>) =>
    (await inferSequence(ctx, seq(...args))).errorCause;

  expect(await err(n('ref', 'Bad'), l(10), l(2))).not.toBeNull();
  expect(await err(l(10), n('ref', 'Bad'), l(2))).not.toBeNull();
  expect(await err(l(10), l(2), n('ref', 'Bad'))).not.toBeNull();

  // Dates
  const d = date('2020-01', 'month');
  expect(await err(n('ref', 'Month'), d, n('ref', 'month'))).not.toBeNull();
  expect(await err(d, n('ref', 'Month'), n('ref', 'month'))).not.toBeNull();
  expect(await err(d, d, n('ref', 'Month'))).not.toBeNull();
});

describe('sequences of dates', () => {
  it('infers sequences of dates', async () => {
    expect(
      await inferSequence(
        nilCtx,
        seq(date('2020-01', 'year'), date('2021-01', 'year'), n('ref', 'year'))
      )
    ).toMatchObject({
      columnSize: 2,
      cellType: t.date('year'),
    });

    expect(
      (
        await inferSequence(
          nilCtx,
          seq(
            date('2020-01', 'month'),
            date('2020-01', 'month'),
            n('ref', 'year')
          )
        )
      ).errorCause
    ).toMatchInlineSnapshot(`
      InferError {
        "spec": ErrSpec:free-form("url" => "https://dev.decipad.com/docs/docs/language", "message" => "An increment clause of year is too broad"),
      }
    `);
  });

  it('ensures start and end have the same specificity', async () => {
    expect(
      (
        await inferSequence(
          nilCtx,
          seq(
            date('2020-01', 'year'),
            date('2020-01', 'month'),
            n('ref', 'month')
          )
        )
      ).errorCause?.spec.errType
    ).toMatchInlineSnapshot(`"expectedButGot"`);
  });
});

describe('sequence counts', () => {
  it('gets the size of a sequence of numbers', () => {
    expect(getNumberSequenceCount(1, 1, 1)).toEqual(1);
    expect(getNumberSequenceCount(1, 2, 1)).toEqual(2);
    expect(getNumberSequenceCount(1, 8, 3)).toEqual(3);
    expect(getNumberSequenceCount(10, 1, -1)).toEqual(10);
  });

  it('avoids overflow', () => {
    expect(getNumberSequenceCount(1, 7, 5)).toEqual(2);
    expect(getNumberSequenceCount(7, 1, -5)).toEqual(2);
  });

  const dateSeqSize = (
    start: string,
    end: string,
    by: 'year' | 'quarter' | 'month' | 'day' | 'hour' | 'minute'
  ) => {
    const spec = getUTCDateSpecificity(start);
    return getDateSequenceLength(
      parseUTCDate(start),
      parseUTCDate(end),
      spec,
      by
    );
  };

  it('gets the size of a sequence of dates', () => {
    // Years
    expect(dateSeqSize('2020', '2020', 'year')).toEqual(1);

    // Quarters
    expect(dateSeqSize('2020-01', '2020-02', 'quarter')).toEqual(1);
    expect(dateSeqSize('2020-01', '2020-03', 'quarter')).toEqual(1);
    expect(dateSeqSize('2020-01', '2020-04', 'quarter')).toEqual(2);
    expect(dateSeqSize('2020-01', '2020-05', 'quarter')).toEqual(2);
    expect(dateSeqSize('2020-01', '2021-01', 'quarter')).toEqual(5);

    // Months
    expect(dateSeqSize('2020-01', '2020-01', 'month')).toEqual(1);
    expect(dateSeqSize('2020-01', '2020-03', 'month')).toEqual(3);

    // Days
    expect(dateSeqSize('2021-01-01', '2022-01-01', 'day')).toEqual(366);
    expect(dateSeqSize('2020-01-01', '2021-01-01', 'day')).toEqual(367);
    expect(dateSeqSize('2021-02-01', '2021-03-01', 'day')).toEqual(29);

    // Time
    expect(dateSeqSize('2021-02-01T10:30', '2021-02-02T10:30', 'hour')).toEqual(
      25
    );

    // Across DST
    expect(dateSeqSize('2021-03-01T10:30', '2021-03-02T10:30', 'hour')).toEqual(
      25
    );
    expect(
      dateSeqSize('2021-02-01T10:30', '2021-02-02T10:30', 'minute')
    ).toEqual(60 * 24 + 1);
  });

  it('gets the size of a sequence of dates with a more granular increment', () => {
    expect(dateSeqSize('2020', '2020', 'month')).toEqual(12);
    expect(dateSeqSize('2020', '2021', 'month')).toEqual(24);

    expect(dateSeqSize('2020-02', '2020-02', 'day')).toEqual(29);
    expect(dateSeqSize('2020-01', '2020-02', 'day')).toEqual(31 + 29);

    expect(dateSeqSize('2020-02-01', '2020-02-01', 'hour')).toEqual(24);
    expect(dateSeqSize('2020-02-01', '2020-02-02', 'hour')).toEqual(48);
    expect(dateSeqSize('2020-02-01', '2020-02-01', 'minute')).toEqual(24 * 60);
  });
});
