import { EmptyColumn } from './EmptyColumn';

it('forbids access into it', () => {
  expect(() => new EmptyColumn([]).lowLevelGet()).toThrow();
  expect(() =>
    new EmptyColumn([{ dimensionLength: 1 }]).lowLevelGet()
  ).toThrow();
});

it('can be materialized', () => {
  expect(new EmptyColumn([]).getData()).toMatchInlineSnapshot(`Array []`);
});
