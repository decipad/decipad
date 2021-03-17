import { runTests } from './run-tests';

runTests({
  'property accessor': {
    source: ' abc.def',
    ast: [
      {
        type: 'property-access',
        args: [
          {
            type: 'ref',
            args: ['abc'],
            location: 1,
            length: 3,
          },
          'def',
        ],
        start: {
          char: 1,
          line: 1,
          column: 2,
        },
        end: {
          char: 7,
          line: 1,
          column: 8,
        },
      },
    ],
  },

  'chained accessor': {
    source: ' abc.def.ghi',
    ast: [
      {
        type: 'property-access',
        args: [
          {
            type: 'property-access',
            args: [
              {
                type: 'ref',
                args: ['abc'],
                location: 1,
                length: 3,
              },
              'def',
            ],
            location: 1,
            length: 7,
          },
          'ghi',
        ],
        start: {
          char: 1,
          line: 1,
          column: 2,
        },
        end: {
          char: 11,
          line: 1,
          column: 12,
        },
      },
    ],
  },
});
