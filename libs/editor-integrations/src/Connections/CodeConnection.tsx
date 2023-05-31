import { importFromUnknownJson, tableFlip } from '@decipad/import';
import {
  ExecutionContext,
  TExecution,
  useCodeConnectionStore,
} from '@decipad/react-contexts';
import { CodeEditor } from '@decipad/ui';
import type { WorkerMessageType } from '@decipad_org/safejs';
import { FC, useCallback, useContext, useEffect, useState } from 'react';
import { useWorker } from '../hooks';
import { ConnectionProps } from './Connection';

export const CodeConnection: FC<ConnectionProps> = (props) => {
  const codeStore = useCodeConnectionStore();
  const { onExecute, info } = useContext(ExecutionContext);
  const [log, setLog] = useState<TExecution<boolean>[]>(
    [] as TExecution<boolean>[]
  );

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
          props.setResultPreview(undefined);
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
        props.setResultPreview(res);

        onExecute({ status: 'success', ok: true });
      } catch (err) {
        props.setResultPreview(undefined);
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
      props.setResultPreview(undefined);
      onExecute({ status: 'error', err });
    },
    [onExecute, props]
  );

  const worker = useWorker(msgStream, errorStream);

  const runCode = useCallback(() => {
    try {
      worker?.execute(codeStore.code);
    } catch (err) {
      console.error(err);
      props.setResultPreview(undefined);
      onExecute({ status: 'error', err: err as Error });
    }
  }, [worker, codeStore.code, props, onExecute]);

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
