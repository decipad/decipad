import { Result } from '@decipad/language-interfaces';
import { N } from '@decipad/number';
import { describe, it, expect } from 'vitest';
import {
  decodeResultBuffer,
  encodeResultToBuffer,
} from './full-binary-encoding';

describe('Encoding', () => {
  it('Can encode a simple number', async () => {
    const numberResult: Result.Result<'number'> = {
      type: {
        kind: 'number',
      },
      value: N(5),
    };

    const encodedBuffer = await encodeResultToBuffer(numberResult);
    const decodedResult = await decodeResultBuffer(encodedBuffer);

    expect(decodedResult).toMatchInlineSnapshot(`
      {
        "type": {
          "kind": "number",
        },
        "value": DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 5n,
          "s": 1n,
        },
      }
    `);
  });
});

