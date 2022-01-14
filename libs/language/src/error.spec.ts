import { runCode } from './run';

describe('Errors being thrown', () => {
  it('Can error during runtime if the dimensions are wrong', async () => {
    await expect(
      runCode(`
        [ [1, 2], [3, 4], [5, 6] ] + [ [100, 300, 500], [200, 400, 600] ]
      `)
    ).rejects.toBeInstanceOf(Error);
  });
});

describe('wat', () => {
  it('runs', async () => {
    await expect(() => runCode(`1 m * 1 m * 1 cm in ya`)).rejects.toThrowError(
      "Don't know how to convert between units cm³ and 1.0000000000000001e-24A"
    );
  });
});
