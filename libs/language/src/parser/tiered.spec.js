import { n } from '.';
import { col } from '../utils';
import { runTests } from './run-tests';

runTests({
  'empty tiered': {
    source: ' tiered = { } ',
    ast: [
      {
        args: [
          {
            args: ['tiered'],
            end: {
              char: 6,
              column: 7,
              line: 1,
            },
            start: {
              char: 1,
              column: 2,
              line: 1,
            },
            type: 'def',
          },
          {
            args: [],
            end: {
              char: 12,
              column: 13,
              line: 1,
            },
            start: {
              char: 10,
              column: 11,
              line: 1,
            },
            type: 'table',
          },
        ],
        end: {
          char: 12,
          column: 13,
          line: 1,
        },
        start: {
          char: 1,
          column: 2,
          line: 1,
        },
        type: 'assign',
      },
    ],
  },
  'tiered with layers': {
    source: ` tiered = {
      def1: 1
      def2: 2
      def3: 3
    } `,
    ast: [],
  },
});
