import { useTEditorRef, IntegrationTypes } from '@decipad/editor-types';
import { insertNodes } from '@decipad/editor-utils';
import {
  ExecutionContext,
  TExecution,
  useCodeConnectionStore,
  useConnectionStore,
} from '@decipad/react-contexts';
import { Dialog, WrapperIntegrationModalDialog } from '@decipad/ui';
import { FC, useEffect, useState } from 'react';
import { findNode, setNodes } from '@udecode/plate';
import { getNewIntegration } from '../utils';
import { useCreateIntegration, useIntegrationScreenFactory } from '../hooks';

export const Integrations: FC = () => {
  const store = useConnectionStore();
  const codeStore = useCodeConnectionStore();
  const editor = useTEditorRef();

  const [info, onExecute] = useState<TExecution<boolean>>({
    status: 'unset',
  });

  const screen = useIntegrationScreenFactory();
  useCreateIntegration();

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
