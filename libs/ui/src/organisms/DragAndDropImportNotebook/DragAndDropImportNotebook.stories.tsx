import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { DragAndDropImportNotebook } from './DragAndDropImportNotebook';

export default {
  title: 'Organisms / Workspace / Drag and Drop Import Notebook handler',
  component: DragAndDropImportNotebook,
} as Meta;

export const Normal: Story<ComponentProps<typeof DragAndDropImportNotebook>> = (
  props
) => <DragAndDropImportNotebook {...props}>block</DragAndDropImportNotebook>;
