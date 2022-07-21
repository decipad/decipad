import { n } from '.';
import { col, F } from '../utils';
import { runTests } from './run-tests';

runTests({
  'empty tiered': {
    source: ' tiered (x) { } ',
    ast: [
      {
        type: 'tiered',
        args: [
          {
            args: ['x'],
            type: 'ref',
          },
          [],
        ],
      },
    ],
  },
  'tiered with layers': {
    source: ` tiered (x) {
      def1: 1
      def2: 2
      def3: 3
    } `,
    ast: [
      {
        args: [
          {
            type: 'ref',
            args: ['x'],
          },
          [
            {
              type: 'tiered-def',
              args: [
                {
                  args: ['def1'],
                  end: 23,
                  start: 20,
                  type: 'ref',
                },
                {
                  type: 'literal',
                  args: ['number', F(1)],
                  end: 26,
                  start: 26,
                },
              ],
              end: 26,
              start: 20,
            },
            {
              args: [
                {
                  args: ['def2'],
                  end: 37,
                  start: 34,
                  type: 'ref',
                },
                {
                  args: ['number', F(2)],
                  end: 40,
                  start: 40,
                  type: 'literal',
                },
              ],
              end: 40,
              start: 34,
              type: 'tiered-def',
            },
            {
              type: 'tiered-def',
              args: [
                {
                  type: 'ref',
                  args: ['def3'],
                  end: 51,
                  start: 48,
                },
                {
                  type: 'literal',
                  args: ['number', F(3)],
                  end: 54,
                  start: 54,
                },
              ],
              end: 54,
              start: 48,
            },
          ],
        ],
        end: {
          char: 60,
          column: 5,
          line: 5,
        },
        start: {
          char: 1,
          column: 2,
          line: 1,
        },
        type: 'tiered',
      },
    ],
  },
});
