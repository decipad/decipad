import { importFromUnknownJson } from '@decipad/import';
import {
  ExecutionContext,
  TExecution,
  useCodeConnectionStore,
} from '@decipad/react-contexts';
import { CodeEditor } from '@decipad/ui';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import { FC, useCallback, useContext, useEffect, useState } from 'react';
import { ConnectionProps } from './Connection';

export const CodeConnection: FC<ConnectionProps> = (props) => {
  const codeStore = useCodeConnectionStore();
  const { onExecute, info } = useContext(ExecutionContext);
  const [log, setLog] = useState<TExecution<boolean>[]>(
    [] as TExecution<boolean>[]
  );

  const msgStream = useCallback(
    (msg: string) => {
      codeStore.set({ latestResult: msg });
      try {
        const jsonMsg = JSON.parse(msg);
        if (jsonMsg == null) {
          return onExecute({ status: 'warning', err: 'No value returned' });
        }

        const res = importFromUnknownJson(jsonMsg, {});
        props.setResultPreview(res);
        onExecute({ status: 'success', ok: true });
      } catch (err) {
        console.error(err);
        onExecute({
          status: 'error',
          err: err as Error,
        });
      }
    },
    [codeStore, onExecute, props]
  );

  const errorStream = useCallback(
    (err: Error) => {
      onExecute({ status: 'error', err });
    },
    [onExecute]
  );

  const worker = useWorker(msgStream, errorStream);

  const runCode = useCallback(() => {
    try {
      worker?.execute(codeStore.code);
    } catch (err) {
      console.error(err);
      onExecute({ status: 'error', err: err as Error });
    }
  }, [onExecute, codeStore, worker]);

  useEffect(() => {
    if (info.status === 'run') {
      onExecute({ status: 'unset' });
      setLog([{ status: 'run' }]);
      runCode();
    }
  }, [info, info.status, onExecute, runCode]);

  return (
    <CodeEditor
      code={codeStore.code}
      setCode={(code) => codeStore.set({ code })}
      log={log}
      setLog={setLog}
    />
  );
};
