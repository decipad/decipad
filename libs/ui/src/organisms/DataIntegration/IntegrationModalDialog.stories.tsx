import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { withCode } from '../../storybook-utils';
import { IntegrationModalDialog } from './IntegrationModalDialog';

export default {
  title: 'Organisms / UI / Data Integrations / Data Integrations Model',
  component: IntegrationModalDialog,
  decorators: [withCode('[1, 2, 3]')],
} as Meta;

export const Normal: Story<ComponentProps<typeof IntegrationModalDialog>> = (
  props
) => {
  return <IntegrationModalDialog {...props} />;
};
