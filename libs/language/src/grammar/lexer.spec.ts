import { lexer } from './lexer';

const stringifyTokValue = (tokVal: string | unknown) =>
  typeof tokVal === 'string' ? tokVal : JSON.stringify(tokVal);

const testLexer = (input: string) =>
  Array.from(lexer.reset(input))
    .map((t) => `${t.type}(${stringifyTokValue(t.value)})`)
    .join(' ');

it('can go into date mode and back', () => {
  // T is an identifier outside date() and a punctuation for ISO 8601 inside
  expect(testLexer('T date(T) T')).toMatchInlineSnapshot(
    `"identifier(T) ws( ) beginDate(date() punc(T) endDate()) ws( ) identifier(T)"`
  );
});

it('can find numbers and exponents', () => {
  expect(testLexer('100')).toMatchInlineSnapshot(`"number(100)"`);
  expect(testLexer('1.10')).toMatchInlineSnapshot(`"number(1.10)"`);
  expect(testLexer('1e420')).toMatchInlineSnapshot(`"number(1e420)"`);
  expect(testLexer('1.1e-420')).toMatchInlineSnapshot(`"number(1.1e-420)"`);
});
