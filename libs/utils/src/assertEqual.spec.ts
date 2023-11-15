import { assertEqual } from './assertEqual';

it('doesnt through if objects are equal', () => {
  expect(() =>
    assertEqual({ hello: { world: true } }, { hello: { world: true } })
  ).not.toThrow();
});

it('throws error if different', () => {
  expect(() =>
    assertEqual({ hello: { world: true } }, { hello: { world: false } })
  ).toThrow();
});

it('throws error that contains the diff', () => {
  expect(() =>
    assertEqual({ hello: { world: true } }, { hello: { world: false } })
  ).toThrowErrorMatchingInlineSnapshot(`
    "[32m- Expected[39m
    [31m+ Received[39m

    [2m  Object {[22m
    [2m    \\"hello\\": Object {[22m
    [32m-     \\"world\\": true,[39m
    [31m+     \\"world\\": false,[39m
    [2m    },[22m
    [2m  }[22m"
  `);
});
