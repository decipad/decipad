import { importFromUnknownJson, tableFlip } from '@decipad/import';
import {
  ExecutionContext,
  TExecution,
  useCodeConnectionStore,
  useConnectionStore,
} from '@decipad/react-contexts';
import { CodeEditor } from '@decipad/ui';
import type { WorkerMessageType } from '@decipad_org/safejs';
import { FC, useCallback, useContext, useEffect, useState } from 'react';
import { useWorker } from '../hooks';
import { ConnectionProps } from './Connection';

export const CodeConnection: FC<ConnectionProps> = (props) => {
  const connection = useConnectionStore();
  const codeStore = useCodeConnectionStore();
  const { onExecute, info } = useContext(ExecutionContext);
  const [log, setLog] = useState<TExecution<boolean>[]>(
    [] as TExecution<boolean>[]
  );
  const { setResultPreview } = props;
  const { stage } = connection;

  useEffect(() => {
    if (stage === 'connect') {
      onExecute({ status: 'unset' });
      setLog([]);
    }
  }, [onExecute, stage]);

  const msgStream = useCallback(
    (msg: WorkerMessageType) => {
      if (msg.type === 'internal-safe-js-log') {
        onExecute({ status: 'log', log: msg.message });
        return;
      }
      codeStore.setLatestResult(msg.message);
      try {
        let jsonMsg = JSON.parse(msg.message);
        if (jsonMsg == null) {
          setResultPreview(undefined);
          return onExecute({ status: 'warning', err: 'No value returned' });
        }

        if (
          typeof jsonMsg === 'object' &&
          Array.isArray(jsonMsg) &&
          jsonMsg.length > 0 &&
          typeof jsonMsg[0] === 'object'
        ) {
          jsonMsg = tableFlip(jsonMsg);
        }

        const res = importFromUnknownJson(jsonMsg, {});
        setResultPreview(res);

        onExecute({ status: 'success', ok: true });
      } catch (err) {
        setResultPreview(undefined);
        console.error(err);
        onExecute({
          status: 'error',
          err: err as Error,
        });
      }
    },
    [codeStore, onExecute, setResultPreview]
  );

  const errorStream = useCallback(
    (err: Error) => {
      setResultPreview(undefined);
      onExecute({ status: 'error', err });
    },
    [onExecute, setResultPreview]
  );

  const worker = useWorker(msgStream, errorStream);

  const runCode = useCallback(() => {
    try {
      worker?.execute(codeStore.code);
    } catch (err) {
      console.error(err);
      setResultPreview(undefined);
      onExecute({ status: 'error', err: err as Error });
    }
  }, [worker, codeStore.code, setResultPreview, onExecute]);

  useEffect(() => {
    if (info.status === 'run') {
      onExecute({ status: 'unset' });
      setLog([{ status: 'run' }]);
      runCode();
    }
  }, [info.status, onExecute, runCode]);

  return (
    <CodeEditor
      code={codeStore.code}
      setCode={(code) => codeStore.setCode(code)}
      log={log}
      setLog={setLog}
    />
  );
};
