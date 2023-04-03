import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { withCode } from '../../storybook-utils';
import { DataIntegrationModel } from './DataIntegrationModel';

export default {
  title: 'Organisms / UI / Data Integrations / Data Integrations Model',
  component: DataIntegrationModel,
  decorators: [withCode('[1, 2, 3]')],
} as Meta;

export const Normal: Story<ComponentProps<typeof DataIntegrationModel>> = (
  props
) => {
  return <DataIntegrationModel {...props} />;
};
