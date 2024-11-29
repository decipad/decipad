/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable func-names */
import { it, expect } from 'vitest';
import { filterLongResult } from './filterLongResults';
import { NotebookResults, Result, buildResult } from '..';
import { N } from '@decipad/number';
import omit from 'lodash/omit';

const TEST_LIMIT = 10;
const filterResults = filterLongResult(TEST_LIMIT);

it('returns all results if none are columns', async () => {
  const smallResults: NotebookResults = {
    blockResults: {
      id1: {
        id: 'id1',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult({ kind: 'number' }, N(10)) as Result.Result,
      },
      id2: {
        id: 'id2',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult({ kind: 'string' }, 'abc') as Result.Result,
      },
      id3: {
        id: 'id3',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult({ kind: 'number' }, N(20)) as Result.Result,
      },
      id4: {
        id: 'id4',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult({ kind: 'boolean' }, false) as Result.Result,
      },
    },
  };

  await expect(filterResults(smallResults)).resolves.toMatchObject(
    smallResults
  );
});

it('returns all results if none are long enough', async () => {
  const smallResults: NotebookResults = {
    blockResults: {
      id1: {
        id: 'id1',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult(
          {
            kind: 'column',
            cellType: { kind: 'number' },
            indexedBy: null,
            atParentIndex: null,
          },
          async function* () {
            yield N(1);
            yield N(2);
            yield N(3);
          }
        ) as Result.Result,
      },
    },
  };

  await expect(filterResults(smallResults)).resolves.toMatchObject(
    smallResults
  );
});

it('filters out longer columns', async () => {
  const smallResults: NotebookResults = {
    blockResults: {
      id1: {
        id: 'id1',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult(
          {
            kind: 'column',
            cellType: { kind: 'number' },
            indexedBy: null,
            atParentIndex: null,
          },
          async function* () {
            while (true) {
              yield N(1);
            }
          }
        ) as Result.Result,
      },
    },
  };

  await expect(filterResults(smallResults)).resolves.toEqual({
    blockResults: {},
  });
});

it('filters out longer columns, marginal test', async () => {
  const smallResults: NotebookResults = {
    blockResults: {
      id1: {
        id: 'id1',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult(
          {
            kind: 'column',
            cellType: { kind: 'number' },
            indexedBy: null,
            atParentIndex: null,
          },
          async function* () {
            for (let i = 0; i < TEST_LIMIT + 1; i++) {
              yield N(1);
            }
          }
        ) as Result.Result,
      },
      id2: {
        id: 'id2',
        type: 'computer-result',
        epoch: 0n,
        result: buildResult(
          {
            kind: 'column',
            cellType: { kind: 'number' },
            indexedBy: null,
            atParentIndex: null,
          },
          async function* () {
            for (let i = 0; i < TEST_LIMIT - 1; i++) {
              yield N(1);
            }
          }
        ) as Result.Result,
      },
    },
  };

  const filteredResult: NotebookResults = {
    blockResults: omit(smallResults.blockResults, 'id1') as any,
  };

  await expect(filterResults(smallResults)).resolves.toEqual(filteredResult);
});
