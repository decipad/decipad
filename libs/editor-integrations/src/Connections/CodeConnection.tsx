import { importFromUnknownJson, tableFlip } from '@decipad/import';
import {
  ExecutionContext,
  TExecution,
  useCodeConnectionStore,
  useConnectionStore,
} from '@decipad/react-contexts';
import type { ErrorMessageType, WorkerMessageType } from '@decipad_org/safejs';
import { FC, useCallback, useContext, useEffect, useState } from 'react';
import { useWorker } from '../hooks';
import { ConnectionProps } from './types';
import {
  Button,
  CodeEditor,
  InputField,
  Spinner,
  TextareaField,
  grey200,
  teal600,
} from '@decipad/ui';
import {
  RemoteData,
  useRdFetch,
} from 'libs/editor-components/src/AIPanel/hooks';
import { css } from '@emotion/react';

const fieldsetStyles = css({
  display: 'flex',
  alignItems: 'end',
  gridGap: 8,
  marginBottom: 20,
});

const fetchButtonStyles = css({
  backgroundColor: teal600.rgb,
  whiteSpace: 'nowrap',
  '&:disabled': {
    backgroundColor: grey200.rgb,
  },
});
const textAreaStyles = css({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  marginBottom: 20,
  textarea: {
    flex: 1,
  },
});

type AiPanelProps = {
  url: string;
  setUrl: (s: string) => void;
  exampleRes: string;
  setExampleRes: (s: string) => void;
  prompt: string;
  setPrompt: (s: string) => void;
  onSubmit: () => void;
  generationRD: RemoteData<any>;
};

const AiPanel = ({
  url,
  setUrl,
  exampleRes,
  setExampleRes,
  prompt,
  setPrompt,
  onSubmit,
  generationRD,
}: AiPanelProps) => {
  const [fetchResStatus, setFetchResStatus] = useState<
    'not asked' | 'loading' | 'error'
  >('not asked');

  const fetchRes = useCallback(() => {
    setFetchResStatus('loading');

    fetch(url)
      .then(async (res) => {
        let result = await res.text();
        // Attempt to format JSON if possible
        try {
          const parsed = JSON.parse(result);
          result = JSON.stringify(parsed, null, 2);
        } catch (e) {}
        setExampleRes(result);
        setFetchResStatus('not asked');
      })
      .catch(() => {
        setFetchResStatus('error');
      });
  }, [url, setExampleRes, setFetchResStatus]);

  const loading =
    fetchResStatus === 'loading' || generationRD.status === 'loading';

  return (
    <>
      <form
        css={fieldsetStyles}
        onSubmit={(e) => {
          e.preventDefault();
          fetchRes();
        }}
      >
        <InputField
          label="API Endpoint URL"
          autoFocus
          type="url"
          small
          value={url}
          onChange={setUrl}
          disabled={loading}
        />
        <Button disabled={!url} type="primary" styles={fetchButtonStyles}>
          Fetch Data
        </Button>
      </form>
      <TextareaField
        label="Example Response"
        value={exampleRes}
        onChange={setExampleRes}
        disabled={loading}
        styles={textAreaStyles}
      />
      <form
        css={fieldsetStyles}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <InputField
          label="Instructions"
          small
          type="text"
          value={prompt}
          onChange={setPrompt}
          disabled={loading}
        />

        <Button type="primary" styles={fetchButtonStyles}>
          {generationRD.status === 'loading' ? <Spinner /> : 'Create Code'}
        </Button>
      </form>
    </>
  );
};

export const CodeConnection: FC<ConnectionProps> = (props) => {
  const { stage } = useConnectionStore();
  const { setCode, setLatestResult, code, showAi, toggleShowAi } =
    useCodeConnectionStore();
  const { onExecute, info } = useContext(ExecutionContext);
  const [log, setLog] = useState<TExecution<boolean>[]>(
    [] as TExecution<boolean>[]
  );
  const { setResultPreview } = props;

  useEffect(() => {
    if (stage === 'connect') {
      onExecute({ status: 'unset' });
      setLog([]);
    }
  }, [onExecute, stage]);

  const msgStream = useCallback(
    (msg: WorkerMessageType) => {
      const logsFromWorker = msg.logs.map((logLine: string) => ({
        status: 'log',
        log: logLine,
      })) as TExecution<boolean>[];

      if (logsFromWorker.length > 0) {
        logsFromWorker.forEach((logLine) =>
          setTimeout(() => onExecute(logLine), 0)
        );
      }

      // error
      if (typeof msg.result !== 'string') {
        onExecute({ status: 'error', err: msg.result });
        return;
      }

      setLatestResult(msg.result);
      try {
        let jsonMsg = JSON.parse(msg.result);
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
    [onExecute, setLatestResult, setResultPreview]
  );

  const errorStream = useCallback(
    (msg: ErrorMessageType) => {
      // Print the logs
      for (const workerLog of msg.logs) {
        onExecute({ status: 'log', log: workerLog });
      }
      setResultPreview(undefined);
      onExecute({ status: 'error', err: msg.result });
    },
    [onExecute, setResultPreview]
  );

  const worker = useWorker(msgStream, errorStream);

  const runCode = useCallback(() => {
    try {
      worker?.execute(code);
    } catch (err) {
      console.error(err);
      setResultPreview(undefined);
      onExecute({ status: 'error', err: err as Error });
    }
  }, [worker, code, setResultPreview, onExecute]);

  useEffect(() => {
    if (info.status === 'run') {
      onExecute({ status: 'unset' });
      setLog([{ status: 'run' }]);
      runCode();
    }
  }, [info.status, onExecute, runCode]);

  const [rd, fetchRd] = useRdFetch('/api/ai/generate-fetch-js');

  const [url, setUrl] = useState('');
  const [exampleRes, setExampleRes] = useState('');
  const [prompt, setPrompt] = useState('');
  useEffect(() => {
    switch (rd.status) {
      case 'error': {
        console.error(rd.error);
        return;
      }
      case 'loading': {
        return;
      }
      case 'not asked': {
        return;
      }
      case 'success': {
        toggleShowAi(false);
        setCode(rd.result.completion.replace(/\n  /g, '\n'));
      }
    }
  }, [rd]);

  return (
    <>
      {showAi ? (
        <AiPanel
          url={url}
          setUrl={setUrl}
          exampleRes={exampleRes}
          setExampleRes={setExampleRes}
          prompt={prompt}
          setPrompt={setPrompt}
          onSubmit={() => {
            fetchRd({
              url,
              exampleRes,
              prompt,
            });
          }}
          generationRD={rd}
        />
      ) : (
        <CodeEditor
          code={code}
          setCode={(sourcecode) => setCode(sourcecode)}
          log={log}
          setLog={setLog}
        />
      )}
    </>
  );
};
