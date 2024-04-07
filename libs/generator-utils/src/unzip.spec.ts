import { all } from './all';
import { unzip } from './unzip';

describe('generators unzip', () => {
  it('should unzip', async () => {
    async function* gen() {
      yield [1, 'a'];
      yield [2, 'b'];
      yield [3, 'c'];
    }
    const unzipped = unzip(gen(), 2);
    const [[gen1, gen2]] = await all(unzipped);
    expect(await all(gen1)).toEqual([1, 2, 3]);
    expect(await all(gen2)).toEqual(['a', 'b', 'c']);
  });
});
