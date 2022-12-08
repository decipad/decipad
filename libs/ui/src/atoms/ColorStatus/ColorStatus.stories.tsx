import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { ColorStatus } from './ColorStatus';

const args: ComponentProps<typeof ColorStatus> = {
  name: 'Draft',
  selected: false,
};

export default {
  title: 'Atoms / UI / Color Status',
  component: ColorStatus,
  decorators: [
    (St) => (
      <div style={{ margin: '5px' }}>
        <St />
      </div>
    ),
  ],
  args,
} as Meta<typeof args>;

export const Normal: Story<typeof args> = (props) => (
  <>
    <ColorStatus {...props} name={'No Status'} />
    <ColorStatus {...props} name={'Draft'} />
    <ColorStatus {...props} name={'Feedback'} />
    <ColorStatus {...props} name={'Done'} />
  </>
);

export const Selected: Story<typeof args> = (props) => (
  <>
    <ColorStatus {...props} selected={true} name={'No Status'} />
    <ColorStatus {...props} selected={true} name={'Draft'} />
    <ColorStatus {...props} selected={true} name={'Feedback'} />
    <ColorStatus {...props} selected={true} name={'Done'} />
  </>
);
