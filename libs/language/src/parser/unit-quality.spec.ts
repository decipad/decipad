import { F } from '../utils';
import { runTests } from './run-tests';

runTests({
  of: {
    source: '10 grams of butter',
    ast: [
      {
        type: 'directive',
        args: [
          'of',
          [
            {
              type: 'function-call',
              args: [
                {
                  type: 'funcref',
                  args: ['*'],
                },
                {
                  type: 'argument-list',
                  args: [
                    {},
                    {
                      type: 'ref',
                      args: ['grams'],
                      start: 3,
                      end: 7,
                    },
                  ],
                  start: 0,
                  end: 7,
                },
              ],
              start: 0,
              end: 7,
            },
            {
              type: 'generic-identifier',
              args: ['butter'],
              start: 12,
              end: 17,
            },
          ],
        ],
        start: {
          char: 0,
          line: 1,
          column: 1,
        },
        end: {
          char: 17,
          line: 1,
          column: 18,
        },
      },
    ],
  },
});
