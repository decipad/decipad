import { useTEditorRef } from '@decipad/editor-types';
import { insertNodes } from '@decipad/editor-utils';
import {
  ExecutionContext,
  TExecution,
  useConnectionStore,
} from '@decipad/react-contexts';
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
import {
  ComponentProps,
  FC,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { getNewIntegration } from '../utils';
import { Connection } from './Connection';
import { ResultPreview } from './ResultPreview';

export const Integrations: FC = () => {
  const store = useConnectionStore();
  const editor = useTEditorRef();

  const [info, onExecute] = useState<TExecution<boolean>>({
    status: 'unset',
  });

  const storeState = useConnectionStore.getState();
  const integrations: ComponentProps<typeof SelectIntegration>['integrations'] =
    useMemo(
      () => [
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
          description:
            'Easily retrieve your documents by connecting to MongoDB.',
          onClick: noop,
          enabled: false,
        },
      ],
      [storeState]
    );

  const componentMap: Record<typeof storeState['stage'], ReactNode> = useMemo(
    () => ({
      'pick-integration-type': (
        <SelectIntegration integrations={integrations} />
      ),
      'pick-source': null,
      connect: <Connection setResultPreview={storeState.setResultPreview} />,
      'create-query': null,
      map: <ResultPreview />,
      settings: null,
    }),
    [integrations, storeState.setResultPreview]
  );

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

  const screen = useMemo(
    () => componentMap[store.stage],
    [componentMap, store.stage]
  );

  return (
    <ExecutionContext.Provider value={{ info, onExecute }}>
      <Dialog open={store.open} setOpen={store.changeOpen}>
        <WrapperIntegrationModalDialog
          title="Connect to your data"
          tabStage={store.stage}
          showTabs={store.stage !== 'pick-integration-type'}
          isConnectDisabled={!store.isNextAllowed}
          onTabClick={(stage) => store.setStage(stage)}
          onBack={store.back}
          onContinue={store.next}
          setOpen={store.changeOpen}
        >
          {screen}
        </WrapperIntegrationModalDialog>
      </Dialog>
    </ExecutionContext.Provider>
  );
};
