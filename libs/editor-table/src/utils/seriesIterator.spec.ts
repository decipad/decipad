import { dateIterator } from './seriesIterator';

describe('dates interator', () => {
  test('years', () => {
    const it = dateIterator('year', '2020');
    expect(it.next()).equals('2021');
    expect(it.next()).equals('2022');
    expect(it.next()).equals('2023');
  });
});
