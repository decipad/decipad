import { Meta, Story } from '@storybook/react';
import { padding } from '../../storybook-utils';
import { EditorInteractiveInput } from './EditorInteractiveInput';

export default {
  title: 'Molecules / Editor / Input',
  component: EditorInteractiveInput,
  decorators: [padding(10)],
} as Meta;

export const Normal: Story = () => <EditorInteractiveInput />;

const withNameArgs = { name: 'DiscountRate' };
export const WithName: Story<typeof withNameArgs> = (props) => (
  <EditorInteractiveInput {...props} />
);
WithName.args = withNameArgs;

const withValueArgs = { name: 'DiscountRate', value: '5' };
export const WithValue: Story<typeof withValueArgs> = (props) => (
  <EditorInteractiveInput {...props} />
);
WithValue.args = withValueArgs;

const withUnitArgs = { name: 'DiscountRate', unit: 'percent', value: '5' };
export const WithUnit: Story<typeof withUnitArgs> = (props) => (
  <EditorInteractiveInput {...props} />
);
WithUnit.args = withUnitArgs;

const withReadOnlyArgs = {
  name: 'DiscountRate',
  unit: 'percent',
  readOnly: true,
  value: '5',
};
export const ReadOnly: Story<typeof withReadOnlyArgs> = (props) => (
  <EditorInteractiveInput {...props} />
);
ReadOnly.args = withReadOnlyArgs;
