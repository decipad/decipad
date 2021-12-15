import { parensCountingTokenizer, tokenize } from './tokenizer';

const testTokenizer = (input: string) =>
  Array.from(parensCountingTokenizer.reset(input))
    .map((t) => {
      if (t.type === 'statementSep') return '/stmt/';
      return `${t.type}(${t.text})`;
    })
    .join(' ');

it('finds "==" not two "="', () => {
  expect(testTokenizer('==')).toMatchInlineSnapshot(`"equals(==)"`);
  expect(testTokenizer('!=')).toMatchInlineSnapshot(`"notEquals(!=)"`);
  expect(testTokenizer('<=')).toMatchInlineSnapshot(`"lessThanOrEquals(<=)"`);
  expect(testTokenizer('>=')).toMatchInlineSnapshot(
    `"greaterThanOrEquals(>=)"`
  );
  expect(testTokenizer('**')).toMatchInlineSnapshot(`"twoStars(**)"`);
  expect(testTokenizer('..')).toMatchInlineSnapshot(`"twoDots(..)"`);
  expect(testTokenizer('...')).toMatchInlineSnapshot(`"threeDots(...)"`);
});

it('can go into date mode and back', () => {
  // T is an identifier outside date() and a punctuation for ISO 8601 inside
  expect(testTokenizer('T date(T) T')).toMatchInlineSnapshot(
    `"identifier(T) ws( ) beginDate(date() punc(T) endDate()) ws( ) identifier(T)"`
  );
});

it('can find numbers', () => {
  expect(testTokenizer('100')).toMatchInlineSnapshot(`"number(100)"`);
  expect(testTokenizer('1.10')).toMatchInlineSnapshot(`"number(1.10)"`);
});

it('parses strings using JSON.parse', () => {
  const stringWithBS = '\n\f\b\\/ hello';
  const [stringToken] = tokenize(JSON.stringify(stringWithBS));
  expect(stringToken.value).toEqual(stringWithBS);
});

it('finds identifiers and keywords', () => {
  expect(testTokenizer('helloif')).toMatchInlineSnapshot(
    `"identifier(helloif)"`
  );
  expect(testTokenizer('$ident')).toMatchInlineSnapshot(`"identifier($ident)"`);
  expect(testTokenizer('ident2With3Numbers4')).toMatchInlineSnapshot(
    `"identifier(ident2With3Numbers4)"`
  );
  expect(testTokenizer('then')).toMatchInlineSnapshot(`"then keyword(then)"`);
});

it('does not crash when it sees an invalid token', () => {
  expect(testTokenizer('"hi')).toMatchInlineSnapshot(`"error(\\"hi)"`);
});

it('does not crash when it sees an invalid token in date mode', () => {
  expect(testTokenizer('date(")')).toMatchInlineSnapshot(
    `"beginDate(date() error(\\"))"`
  );
});

it('finds statement-ending lines', () => {
  expect(testTokenizer('1\n+\n1')).toMatchInlineSnapshot(
    `"number(1) /stmt/ plus(+) /stmt/ number(1)"`
  );
  expect(testTokenizer('(1\n+\n1)')).toMatchInlineSnapshot(`
    "leftParen(() number(1) ws(
    ) plus(+) ws(
    ) number(1) rightParen())"
  `);
  expect(testTokenizer(`X=date(2020-01-01)\nY=10`)).toMatchInlineSnapshot(
    `"identifier(X) equalSign(=) beginDate(date() digits(2020) punc(-) digits(01) punc(-) digits(01) endDate()) /stmt/ identifier(Y) equalSign(=) number(10)"`
  );
});

it('does not let parens count go to zero', () => {
  expect(testTokenizer('1) \nfn(\n)\n')).toMatchInlineSnapshot(`
    "number(1) rightParen()) /stmt/ identifier(fn) leftParen(() ws(
    ) rightParen()) /stmt/"
  `);
});
