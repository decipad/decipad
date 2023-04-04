import { noop } from '@decipad/utils';
import { Meta, Story } from '@storybook/react';
import { ComponentProps } from 'react';
import {
  DatabaseConnectionScreen as UIDatabaseConnection,
  DatabaseQuery,
  IntegrationModalDialog,
} from '.';
import { WrapperIntegrationModalDialog } from './WrapperIntegrationModalDialog';

export default {
  title: 'Organisms / UI / Data Integrations / Data Integrations Model',
  component: WrapperIntegrationModalDialog,
  argTypes: {
    isConnectDisabled: {
      control: 'boolean',
      defaultValue: true,
    },
    isConnectShown: {
      control: 'boolean',
      defaultValue: true,
    },
  },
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
      <IntegrationModalDialog onSelectSource={noop} />
    </WrapperIntegrationModalDialog>
  );
};

export const DatabaseConnectionScreen: Story<
  ComponentProps<typeof WrapperIntegrationModalDialog>
> = (props) => {
  return (
    <WrapperIntegrationModalDialog {...props}>
      <UIDatabaseConnection
        values={{
          connectionString: '',
        }}
        setValues={noop}
      />
    </WrapperIntegrationModalDialog>
  );
};

export const DatabaseQueryScreen: Story<
  ComponentProps<typeof WrapperIntegrationModalDialog>
> = (props) => {
  return (
    <WrapperIntegrationModalDialog {...props}>
      <DatabaseQuery />
    </WrapperIntegrationModalDialog>
  );
};
