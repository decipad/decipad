import {
  addReturn,
  replaceNumericLiterals,
  transformArithmetic,
} from './compileJS';

describe('addReturn', () => {
  it('should add a return statement to single expression', () => {
    const js = `1`;
    expect(addReturn(js)).toMatchInlineSnapshot(`"return 1"`);
  });

  it('should add a return statement to multiple expressions', () => {
    const js = `1;\n2;`;
    expect(addReturn(js)).toMatchInlineSnapshot(`
      "1;
      return 2;"
    `);
  });

  it('should not add a return statement where one already exists', () => {
    const js = `1;\nreturn 2;`;
    expect(addReturn(js)).toMatchInlineSnapshot(`
      "1;
      return 2;"
    `);
  });

  it('should return a variable when it alone is declared', () => {
    const js = `const x = 5;`;
    expect(addReturn(js)).toMatchInlineSnapshot(`"const x = 5;; return x"`);
  });

  it('should return the last declared variable', () => {
    const js = `x = 5;\n const y = 3;`;
    expect(addReturn(js)).toMatchInlineSnapshot(`
      "x = 5;
       const y = 3;; return y"
    `);
  });

  it('should replace addition with a function call', () => {});
});

describe('transformArithmetic', () => {
  it('should transform 1 + 1', () => {
    const js = '1 + 1;';
    expect(transformArithmetic(js)).toMatchInlineSnapshot(
      `"__arithmetic_operation__(1, \\"+\\", 1);"`
    );
  });

  it('should transform 1 * 2 + 3', () => {
    const js = '1 * 2 + 3';
    expect(transformArithmetic(js)).toMatchInlineSnapshot(
      `"__arithmetic_operation__(__arithmetic_operation__(1, \\"*\\", 2), \\"+\\", 3)"`
    );
  });
  it('should transform 1 + 2 * 3', () => {
    const js = '1 + 2 * 3';
    expect(transformArithmetic(js)).toMatchInlineSnapshot(
      `"__arithmetic_operation__(1, \\"+\\", __arithmetic_operation__(2, \\"*\\", 3))"`
    );
  });
});

describe('replaceNumericLiterals', () => {
  it('replace a simple number', () => {
    const js = '20';
    expect(replaceNumericLiterals(js)).toMatchInlineSnapshot(
      `"new DeciNumber(\\"20\\")"`
    );
  });

  it('replace numbers in "12 + 20"', () => {
    const js = '12 + 20';
    expect(replaceNumericLiterals(js)).toMatchInlineSnapshot(
      `"new DeciNumber(\\"12\\") + new DeciNumber(\\"20\\")"`
    );
  });
});
