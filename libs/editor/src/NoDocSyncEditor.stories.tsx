import { Meta, Story } from '@storybook/react';
import { NoDocSyncEditor } from './NoDocSyncEditor.component';

export default {
  title: 'No Doc Sync Editor',
  component: NoDocSyncEditor,
} as Meta;

export const Normal: Story = () => <NoDocSyncEditor />;
