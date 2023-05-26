import { useTEditorRef } from '@decipad/editor-types';
import { insertNodes } from '@decipad/editor-utils';
import { useConnectionStore } from '@decipad/react-contexts';
import {
  Dialog,
  GoogleSheet,
  MongoDb,
  OtherSql,
  SelectIntegration,
  WebApi,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import { noop } from '@decipad/utils';
import { ComponentProps, FC, ReactNode, useEffect, useMemo } from 'react';
import { getNewIntegration } from '../utils';
import { Connection } from './Connection';
import { ResultPreview } from './ResultPreview';

const storeState = useConnectionStore.getState();

const integrations: ComponentProps<typeof SelectIntegration>['integrations'] = [
  {
    icon: <img alt="Code Connection" src={WebApi} />,
    title: 'Code',
    description:
      'Harness the power of JavaScript to manipulate data from web APIs.',
    onClick: () => {
      storeState.setConnectionType('codeconnection');
      storeState.setStage('connect');
    },
    enabled: true,
  },
  {
    icon: <img alt="Google Sheet" src={GoogleSheet} />,
    title: 'Google sheet',
    description: 'Import, collaborate, and analyze Google Sheets data.',
    onClick: noop,
    enabled: false,
  },

  {
    icon: <img alt="SQL" src={OtherSql} />,
    title: 'SQL',
    description:
      'Effortlessly access data from SQL databases through simple queries.',
    onClick: noop,
    enabled: false,
  },
  {
    icon: <img alt="MongoDB" src={MongoDb} />,
    title: 'MongoDB',
    description: 'Easily retrieve your documents by connecting to MongoDB.',
    onClick: noop,
    enabled: false,
  },
];

// Map between stages and what components to show,
// A bit neater than a big switch or ternary statement.
const componentMap: Record<typeof storeState['stage'], ReactNode> = {
  'pick-integration-type': <SelectIntegration integrations={integrations} />,
  'pick-source': null,
  connect: <Connection setResultPreview={storeState.setResultPreview} />,
  'create-query': null,
  map: <ResultPreview />,
};

export const Integrations: FC = () => {
  const store = useConnectionStore();
  const editor = useTEditorRef();

  useEffect(() => {
    if (store.createIntegration && store.connectionType && store.varName) {
      const newIntegration = getNewIntegration(
        store.connectionType,
        store.varName
      );
      insertNodes(editor, newIntegration, { at: [1] });
      store.abort();
    }
  }, [editor, store]);

  const screen = useMemo(() => componentMap[store.stage], [store.stage]);

  return (
    <Dialog open={store.open} setOpen={store.changeOpen}>
      <WrapperIntegrationModalDialog
        title="Connect to your data"
        tabStage={store.stage}
        showTabs={store.stage !== 'pick-integration-type'}
        isConnectDisabled={!store.isNextAllowed}
        onTabClick={(stage) => store.setStage(stage)}
        onBack={store.back}
        onContinue={store.next}
      >
        {screen}
      </WrapperIntegrationModalDialog>
    </Dialog>
  );
};
