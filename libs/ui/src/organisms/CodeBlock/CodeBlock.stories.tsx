import { ComponentProps } from 'react';
import { Meta, Story } from '@storybook/react';
import { AST, Type } from '@decipad/language';

import { withResults } from '../../storybook-utils/results';
import { CodeLine } from '../../atoms';
import { CodeBlock } from './CodeBlock';

function getStatement(): AST.Statement {
  return {
    type: 'column',
  } as AST.Statement;
}

export default {
  title: 'Organisms / Editor / Code',
  component: CodeBlock,
  args: {
    blockId: 'block-one',
    type: {
      cellType: {
        type: 'string',
      },
      columnSize: 5,
    },
    value: ['Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet'],
  },
  decorators: [
    withResults({
      'block-one': {
        blockId: 'block-one',
        isSyntaxError: false,
        results: [
          {
            blockId: 'block-one',
            statementIndex: 0,
            value: ['Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet'],
            valueType: {
              cellType: {
                type: 'string',
              } as Type,
              columnSize: 5,
            } as Type,
          },
        ],
      },
    }),
  ],
} as Meta;

export const Normal: Story<ComponentProps<typeof CodeBlock>> = (args) => (
  <CodeBlock {...args} getStatement={getStatement}>
    <CodeLine>["Lorem", "Ipsum", "Dolor", "Sit", "Amet"]</CodeLine>
  </CodeBlock>
);
