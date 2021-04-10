import { createReplica as replica } from './replica';

describe('replica', () => {
  test('it works gets inactive when it has no subscribers', () => {
    const r = replica<string>('test', 'test actor id', '');

    expect(r.isActive()).toBe(false);

    const expectedValues = ['', 'A', 'B'];
    let first = true;
    const s = r.observable.subscribe(({ loading, data: s }) => {
      if (first) {
        expect(loading).toBe(true);
        first = false;
      } else {
        expect(loading).toBe(false);
        expect(s).toBe(expectedValues.shift());
      }
    });

    expect(r.isActive()).toBe(true);

    r.mutate((s) => s + 'A');
    r.mutate((s) => s + 'B');

    s.unsubscribe();

    expect(expectedValues).toHaveLength(0);
    expect(r.isActive()).toBe(false);

    const expectedValues2 = ['AB', 'ABC', 'ABCD'];
    first = true;
    const s2 = r.observable.subscribe(({ loading, data: s }) => {
      if (first) {
        expect(loading).toBe(true);
        first = false;
      } else {
        expect(loading).toBe(false);
        expect(s).toBe(expectedValues2.shift());
      }
    });

    expect(r.isActive()).toBe(true);

    r.mutate((s) => s + 'C');
    r.mutate((s) => s + 'D');

    expect(r.getValue()).toBe('ABCD');

    s2.unsubscribe();

    expect(expectedValues2).toHaveLength(0);
    expect(r.isActive()).toBe(false);
  });
});
