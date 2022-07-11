import { parseOneStatement } from '@decipad/language';
import { dependencies } from './dependencies';

it('Finds variables depended upon by a statement', () => {
  expect(dependencies(parseOneStatement('A = B / C'))).toMatchInlineSnapshot(`
    Array [
      "/",
      "B",
      "C",
    ]
  `);
});

it('does not show deps local to that statement', () => {
  expect(
    dependencies(parseOneStatement('Table = { Inner = 1, Col2 = Inner + Y }'))
  ).toMatchInlineSnapshot(`
    Array [
      "+",
      "Y",
    ]
  `);
  expect(dependencies(parseOneStatement('F(Inner) = Inner + Y')))
    .toMatchInlineSnapshot(`
    Array [
      "+",
      "Y",
    ]
  `);
});
