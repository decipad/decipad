import { useResourceUsage, type TExecution } from '@decipad/react-contexts';
import type { FC } from 'react';
import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  CodeEditor,
  InputField,
  Spinner,
  TextareaField,
  componentCssVars,
  cssVar,
} from '@decipad/ui';
import { css } from '@emotion/react';
import type { RemoteData } from 'libs/editor-components/src/AIPanel/hooks';
import { useRdFetch } from 'libs/editor-components/src/AIPanel/hooks';
import { useDeciVariables } from '../hooks';
import type { ConnectionProps } from './types';
import { useCodeRunner } from '../runners';

const fieldsetStyles = css({
  display: 'grid',
  gridTemplateColumns: '1fr min-content',
  gridGap: 8,
  marginBottom: 20,
});

const fetchButtonStyles = css({
  backgroundColor: componentCssVars('AiSendButtonStrokeColor'),
  whiteSpace: 'nowrap',
  gridGap: 8,
  '&:disabled': {
    backgroundColor: cssVar('backgroundDefault'),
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
  maxQueryExecution: boolean;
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
  maxQueryExecution,
}: AiPanelProps) => {
  const [res, setRes] = useState<RemoteData<string>>({
    status: 'not asked',
  });

  const fetchRes = useCallback(() => {
    setRes({ status: 'loading' });

    fetch(url)
      .then(async (r) => {
        const result = await r.text();
        setRes({ status: 'success', result });
      })
      .catch(() => {
        setRes({
          status: 'error',
          error:
            'Failed to fetch example response. Either retry or enter data manually below.',
        });
      });
  }, [url, setRes]);

  useEffect(() => {
    if (res.status === 'success') {
      let { result } = res;
      // Attempt to format JSON if possible
      try {
        result = JSON.stringify(JSON.parse(result), null, 2);
      } catch (e) {
        // do nothing
      }
      setExampleRes(result);
    }
  }, [res, setExampleRes]);

  const loading = res.status === 'loading' || generationRD.status === 'loading';
  const createCodeButton = (
    <Button
      type="primary"
      styles={fetchButtonStyles}
      disabled={loading || maxQueryExecution}
    >
      {generationRD.status === 'loading' ? (
        <>
          <Spinner />
          Generating
        </>
      ) : (
        'Create Code'
      )}
    </Button>
  );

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
          size="small"
          error={res.status === 'error' ? res.error : undefined}
          submitButton={
            <Button
              disabled={!url || loading || maxQueryExecution}
              type="primary"
              styles={fetchButtonStyles}
            >
              Fetch Data
            </Button>
          }
          value={url}
          onChange={setUrl}
          disabled={loading}
        />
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
          size="small"
          type="text"
          value={prompt}
          onChange={setPrompt}
          disabled={loading}
          submitButton={createCodeButton}
          error={
            generationRD.status === 'error' ? generationRD.error : undefined
          }
        />
      </form>
    </>
  );
};

export const CodeConnection: FC<ConnectionProps> = ({
  notebookId,
  workspaceId,
}) => {
  const [code, setCode] = useState('');
  const [showAi, setShowAi] = useState(false);

  const deciVariables = useDeciVariables();
  // TODO, vars wont update;
  const runner = useCodeRunner(notebookId, deciVariables);

  useEffect(() => {
    runner.code = code;
  }, [code, runner]);

  const [log, setLog] = useState<TExecution<boolean>[]>([]);

  const { ai } = useResourceUsage();

  const [rd, fetchRd] = useRdFetch('generate-fetch-js');

  const [url, setUrl] = useState('');
  const [exampleRes, setExampleRes] = useState('');
  const [prompt, setPrompt] = useState('');

  const onSubmitAi = async () => {
    fetchRd({
      url,
      exampleRes,
      prompt,
      workspaceId,
    });
  };

  if (showAi) {
    return (
      <AiPanel
        url={url}
        setUrl={setUrl}
        exampleRes={exampleRes}
        setExampleRes={setExampleRes}
        prompt={prompt}
        setPrompt={setPrompt}
        onSubmit={onSubmitAi}
        generationRD={rd}
        maxQueryExecution={ai.hasReachedLimit}
      />
    );
  }

  return (
    <CodeEditor
      lang="javascript"
      code={code}
      setCode={setCode}
      log={log}
      setLog={setLog}
    />
  );
};
