import { F } from '../utils';
import { runTests } from './run-tests';

runTests({
  'empty match': {
    source: ' match { } ',
    ast: [
      {
        args: [],
        end: {
          char: 9,
          column: 10,
          line: 1,
        },
        start: {
          char: 1,
          column: 2,
          line: 1,
        },
        type: 'match',
      },
    ],
  },

  'match with one match def': {
    source: ' match { true: 1 } ',
    ast: [
      {
        type: 'match',
        args: [
          {
            args: [
              {
                args: ['boolean', true],
                type: 'literal',
              },
              {
                args: ['number', F(1)],
                type: 'literal',
              },
            ],
            type: 'matchdef',
          },
        ],
      },
    ],
  },
});
