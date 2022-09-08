import { noop } from '@decipad/utils';
import { Meta, Story } from '@storybook/react';
import { StarterChecklist, StarterChecklistProps } from './StarterChecklist';

const args: StarterChecklistProps = {
  checklist: {
    items: {
      exp: {
        text: 'Widget text',
        state: false,
        type: 'interaction',
      },
      p: {
        text: 'Paragraph text',
        state: false,
        type: 'creation',
      },
      code_line: {
        text: 'codeline text',
        state: false,
        type: 'creation',
      },
    },
    completed: false,
    hidden: false,
  },
  show: true,
  setShow: noop,
  completed: false,
};

export default {
  title: 'Organisms / Editor / Starter Checklist',
  component: StarterChecklist,
  args,
} as Meta;

export const Normal: Story<StarterChecklistProps> = (props) => (
  <StarterChecklist {...props} />
);
