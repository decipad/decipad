import { toEqual } from 'vitest';
import { expect, describe, it } from 'vitest';
import { parseUTCDate as d } from '.';
import { addTime } from './addTime';

it('can add time quantities to a date', async () => {
  expect(await addTime(d('2020'), 'decade', 1n)).toEqual(d('2030'));

  // Rolling over powered by the JS Date API
  expect(await addTime(d('2020-01-01'), 'second', 69n)).toEqual(
    d('2020-01-01T00:01:09')
  );
});

it("rounds down the day if it's over the end of a month", async () => {
  // February is a good example
  expect(await addTime(d('2020-01-31'), 'month', 1n)).toEqual(d('2020-02-29'));
  expect(await addTime(d('2021-01-31'), 'month', 1n)).toEqual(d('2021-02-28'));

  // Same thing but with DST -- we use Date.UTC but just in case
  expect(await addTime(d('2020-05-31'), 'month', 1n)).toEqual(d('2020-06-30'));

  expect(await addTime(d('2020-05-31'), 'quarter', 1n)).toEqual(
    d('2020-08-31')
  );

  // How about an entire year?
  expect(await addTime(d('2020-02-29'), 'year', 1n)).toEqual(d('2021-02-28'));
});
