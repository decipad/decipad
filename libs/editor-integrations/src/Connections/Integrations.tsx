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
    description: 'Connect to a web api with JavaScript for data manipulation.',
    onClick: () => {
      storeState.setConnectionType('codeconnection');
      storeState.setStage('connect');
    },
    enabled: true,
  },
  {
    icon: <img alt="Google Sheet" src={GoogleSheet} />,
    title: 'Google sheet',
    description:
      'Connect to Google Sheets for data import, collaboration, and analysis.',
    onClick: noop,
    enabled: false,
  },

  {
    icon: <img alt="SQL" src={OtherSql} />,
    title: 'SQL',
    description:
      'Connect to SQL DBs for easy data access using simple queries.',
    onClick: noop,
    enabled: false,
  },
  {
    icon: <img alt="MongoDB" src={MongoDb} />,
    title: 'MongoDB',
    description: 'Connect to MongoDB to easily access your documents.',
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
