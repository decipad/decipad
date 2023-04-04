import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import { DatabaseConnection, IntegrationModalDialog } from '.';
import { WrapperIntegrationModalDialog } from './WrapperIntegrationModalDialog';

export default {
  title: 'Organisms / UI / Data Integrations / Data Integrations Model',
  component: WrapperIntegrationModalDialog,
} as Meta;

export const Normal: Story<
  ComponentProps<typeof WrapperIntegrationModalDialog>
> = (props) => {
  return <WrapperIntegrationModalDialog {...props} />;
};

export const DataIntegrationScreen: Story<
  ComponentProps<typeof WrapperIntegrationModalDialog>
> = (props) => {
  return (
    <WrapperIntegrationModalDialog {...props}>
      <IntegrationModalDialog />
    </WrapperIntegrationModalDialog>
  );
};

export const DatabaseConnectionScreen: Story<
  ComponentProps<typeof WrapperIntegrationModalDialog>
> = (props) => {
  return (
    <WrapperIntegrationModalDialog {...props}>
      <DatabaseConnection />
    </WrapperIntegrationModalDialog>
  );
};
