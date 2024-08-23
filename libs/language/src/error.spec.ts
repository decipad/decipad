import { expect, describe, it } from 'vitest';
import { runCode } from './run';
import { describe, it, expect } from 'vitest';

describe('Contracts to be upheld', () => {
  it('Assert a condition that is false', async () => {
    await expect(async () => runCode(`assert(1==2)`)).rejects.toThrow(
      'User defined pre-condition was not met'
    );
  });
});
