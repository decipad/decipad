import { useConnectionStore } from '@decipad/react-contexts';
import {
  Dialog,
  GoogleSheet,
  SelectIntegration,
  WebApi,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import { noop } from '@decipad/utils';
import { ComponentProps, FC, ReactNode, useMemo } from 'react';
import { Connection } from './Connection';
import { ResultPreview } from './ResultPreview';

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

// Map between stages and what components to show,
// A bit neater than a big switch or ternary statement.
const componentMap: Record<typeof storeState['stage'], ReactNode> = {
  'pick-integration-type': <SelectIntegration integrations={integrations} />,
  'pick-source': null,
  connect: <Connection />,
  'create-query': null,
  map: <ResultPreview />,
};

export const Integrations: FC = () => {
  const store = useConnectionStore();

  const screen = useMemo(() => componentMap[store.stage], [store.stage]);

  return (
    <Dialog open={store.open} setOpen={store.changeOpen}>
      <WrapperIntegrationModalDialog
        title="🐙 Connect Data"
        isConnectShown={
          store.stage !== 'pick-integration-type' &&
          store.stage !== 'pick-source'
        }
        showTabs={store.stage === 'connect' || store.stage === 'map'}
        onAbort={noop}
        onTabClick={noop}
        onConnect={() => {
          if (
            store.stage === 'connect' &&
            store.connectionType === 'codeconnection'
          ) {
            store.setStage('map');
          }
        }}
      >
        {screen}
      </WrapperIntegrationModalDialog>
    </Dialog>
  );
};
