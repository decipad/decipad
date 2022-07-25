import { F } from '../utils';
import { runTests } from './run-tests';

runTests({
  'empty tiered': {
    source: ' tiered x { } ',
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
    source: ` tiered x {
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
                  end: 21,
                  start: 18,
                  type: 'ref',
                },
                {
                  type: 'literal',
                  args: ['number', F(1)],
                  end: 24,
                  start: 24,
                },
              ],
              end: 24,
              start: 18,
            },
            {
              args: [
                {
                  args: ['def2'],
                  end: 35,
                  start: 32,
                  type: 'ref',
                },
                {
                  args: ['number', F(2)],
                  end: 38,
                  start: 38,
                  type: 'literal',
                },
              ],
              end: 38,
              start: 32,
              type: 'tiered-def',
            },
            {
              type: 'tiered-def',
              args: [
                {
                  type: 'ref',
                  args: ['def3'],
                  end: 49,
                  start: 46,
                },
                {
                  type: 'literal',
                  args: ['number', F(3)],
                  end: 52,
                  start: 52,
                },
              ],
              end: 52,
              start: 46,
            },
          ],
        ],
        end: {
          char: 58,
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
