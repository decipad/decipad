import { noop } from '@decipad/utils';
import { Meta, Story } from '@storybook/react';
import { StarterChecklist, StarterChecklistProps } from './StarterChecklist';

const args: StarterChecklistProps = {
  checklist: {
    items: {
      textCreation: {
        text: 'Create text',
        state: false,
      },
      widget: {
        text: 'interact widget',
        state: true,
      },
      codelineCreation: {
        text: 'Create codeline',
        state: true,
      },
    },
  },
  show: true,
  setShow: noop,
};

export default {
  title: 'Organisms / Editor / Starter Checklist',
  component: StarterChecklist,
  args,
} as Meta;

export const Normal: Story<StarterChecklistProps> = (props) => (
  <StarterChecklist {...props} />
);
