import { Meta, Story } from '@storybook/react';
import { NoDocSyncEditor } from './NoDocSyncEditor.component';

export default {
  title: 'Pages / Editor / Playground',
  component: NoDocSyncEditor,
  args: {
    children: 'Foo',
  },
} as Meta;

export const Normal: Story<{ children: string }> = (args) => (
  <NoDocSyncEditor {...args} />
);
