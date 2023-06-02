import { useTEditorRef } from '@decipad/editor-types';
import { insertNodes } from '@decipad/editor-utils';
import {
  ExecutionContext,
  TExecution,
  useCodeConnectionStore,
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
import { findNode, setNodes } from '@udecode/plate';
import { Paperclip } from 'libs/ui/src/icons';
import { getNewIntegration } from '../utils';
import { Connection } from './Connection';
import { ResultPreview } from './ResultPreview';
import { IntegrationBlock } from 'libs/editor-types/src/integrations';

export const Integrations: FC = () => {
  const store = useConnectionStore();
  const codeStore = useCodeConnectionStore();
  const editor = useTEditorRef();

  const [info, onExecute] = useState<TExecution<boolean>>({
    status: 'unset',
  });

  const integrations: ComponentProps<typeof SelectIntegration>['integrations'] =
    useMemo(
      () => [
        {
          icon: <img alt="Code Connection" src={WebApi} />,
          title: 'Code',
          description:
            'Harness the power of JavaScript to manipulate data from web APIs.',
          onClick: () => {
            store.setConnectionType('codeconnection');
            store.setStage('connect');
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
          icon: <Paperclip />,
          title: 'CSV',
          description: 'Loads a CSV to Decipad',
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
      [store]
    );

  const componentMap: Record<typeof store['stage'], ReactNode> = useMemo(
    () => ({
      'pick-integration': <SelectIntegration integrations={integrations} />,
      'pick-source': null,
      connect: (
        <Connection
          type={store.connectionType}
          setResultPreview={store.setResultPreview}
        />
      ),
      'create-query': null,
      map: (
        <ResultPreview
          result={store.resultPreview}
          name={store.varName || ''}
          setName={store.setVarName}
        />
      ),
      settings: null,
    }),
    [integrations, store]
  );

  useEffect(() => {
    if (store.createIntegration && store.connectionType && store.varName) {
      if (store.existingIntegration) {
        const integrationBlock = findNode<IntegrationBlock>(editor, {
          at: [],
          match: { id: store.existingIntegration },
        });

        if (!integrationBlock) return;
        const [node, path] = integrationBlock;

        // We were editing the integration
        setNodes(
          editor,
          {
            ...node,
            integrationType: {
              code: codeStore.code,
              latestResult: codeStore.latestResult,
              type: 'codeconnection',
            } satisfies IntegrationBlock['integrationType'],
          },
          { at: path }
        );
        store.abort();
        return;
      }

      const newIntegration = getNewIntegration(
        store.connectionType,
        store.varName
      );
      insertNodes(editor, newIntegration, { at: [1] });
      store.abort();
      onExecute({ status: 'unset' });
    }
  }, [editor, store, codeStore]);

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
          showTabs={store.stage !== 'pick-integration'}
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
