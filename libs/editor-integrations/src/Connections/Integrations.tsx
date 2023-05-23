import { useConnectionStore } from '@decipad/react-contexts';
import {
  Dialog,
  GoogleSheet,
  SelectIntegration,
  WebApi,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import { noop } from '@decipad/utils';
import { ComponentProps, FC } from 'react';
import { Connection } from './Connection';

const storeState = useConnectionStore.getState();

const integrations: ComponentProps<typeof SelectIntegration>['integrations'] = [
  {
    icon: <img alt="Google Sheet" src={GoogleSheet} />,
    title: 'Google sheet',
    description: 'This is a description',
    onClick: noop,
  },
  {
    icon: <img alt="Code Connection" src={WebApi} />,
    title: 'Code Connection',
    description: 'code-your-own: any data source at your fingertips',
    onClick: () => {
      storeState.setConnectionType('codeconnection');
      storeState.setStage('connect');
    },
  },
];

export const Integrations: FC = () => {
  const store = useConnectionStore();

  const child =
    store.stage === 'pick-integration-type' ? (
      <SelectIntegration integrations={integrations} />
    ) : store.stage === 'pick-source' ? null : store.stage === 'connect' ? (
      <Connection />
    ) : null;

  return (
    <Dialog open={store.open} setOpen={store.changeOpen}>
      <WrapperIntegrationModalDialog
        title="🐙 Connect Data"
        isConnectShown={false}
        showTabs={store.stage === 'connect' || store.stage === 'map'}
        onAbort={noop}
        onTabClick={noop}
        onConnect={noop}
      >
        {child}
      </WrapperIntegrationModalDialog>
    </Dialog>
  );
};
