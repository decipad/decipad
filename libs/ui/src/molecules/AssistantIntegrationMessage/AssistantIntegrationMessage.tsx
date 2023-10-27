/* eslint decipad/css-prop-named-variable: 0 */
import { Button, CodeEditor, InputField, p14Regular } from '@decipad/ui';
import {
  AIResponseRating,
  AIResponseType,
  ExecutionContext,
  TExecution,
} from '@decipad/react-contexts';
import { css } from '@emotion/react';
import {
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useState,
} from 'react';
import { ErrorMessageType, WorkerMessageType } from '@decipad/safejs';
import { DeciAI } from '../../icons';
import { componentCssVars, cssVar } from '../../primitives';
import { useWorker } from './useWorker';
import { ResultPreview } from './ResultPreview';
import {
  columnTypeCoercionsToRec,
  importFromUnknownJson,
} from '@decipad/import';
import {
  ELEMENT_INTEGRATION,
  IntegrationTypes,
  useTEditorRef,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { TOperation, insertNodes, setSelection } from '@udecode/plate';

const wrapperStyles = css({
  display: 'flex',
  padding: '8px 0px',
  width: '100%',
  gap: 8,
});

const avatarStyles = css({
  width: 28,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '2px 0px',
  flexShrink: 0,
  borderRadius: '50%',
  backgroundColor: componentCssVars('AIAssistantBackgroundColor'),

  '& svg': {
    width: 16,
    height: 16,

    '& path': {
      fill: componentCssVars('AIAssistantTextColor'),
    },
  },
});

const contentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '2px 0px',
  color: cssVar('textHeavy'),
  borderRadius: 8,

  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -40,
    width: 40,
    height: '100%',
  },
});

const errorContentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '6px 12px',
  borderRadius: 8,
  backgroundColor: cssVar('stateDangerBackground'),
  color: cssVar('stateDangerText'),
});

const loadingContentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '6px',
  borderRadius: 8,
  color: cssVar('textSubdued'),
});

const codePanelStyles = css({
  background: cssVar('backgroundSubdued'),
  padding: '10px 10px',
  width: 220,
  display: 'flex',
  justifyContent: 'space-between',
  borderRadius: 8,
  marginBottom: 10,
});

type CodePanelProps = {
  code: string;
  setCode: Dispatch<SetStateAction<string | undefined>>;
};

const CodePanel = ({ code, setCode }: CodePanelProps) => {
  const [codeVisible, setCodeVisible] = useState(false);
  const [log, setLog] = useState<TExecution<boolean>[]>(
    [] as TExecution<boolean>[]
  );
  return (
    <>
      <div css={codePanelStyles}>
        Fetch request
        <button onClick={() => setCodeVisible((v) => !v)}>
          {codeVisible ? 'Hide code' : 'Show code'}
        </button>
      </div>
      {codeVisible ? (
        <CodeEditor
          code={code}
          setCode={(sourcecode) => setCode(sourcecode)}
          lang="javascript"
          log={log}
          setLog={setLog}
        />
      ) : null}
    </>
  );
};

type Preview =
  | {
      status: 'not asked';
    }
  | {
      status: 'loading';
    }
  | {
      status: 'error';
      msg: string;
    }
  | {
      status: 'success';
      result: string;
    };

type AssistantAIMessageProps = {
  readonly text: string;
  readonly notebookId: string;
  readonly envVarNames: string[];
  readonly type: AIResponseType;
  readonly rating?: AIResponseRating;
  readonly canRegenerate?: boolean;
  readonly handleLikeResponse: () => void;
  readonly handleDislikeResponse: () => void;
  readonly handleRegenerateResponse: () => void;
  readonly applyChanges: (ops: TOperation[]) => void;
};

const jsonToResult = (json: string) => {
  return importFromUnknownJson(JSON.parse(json), {
    columnTypeCoercions: columnTypeCoercionsToRec({}),
  });
};

export const AssistantIntegrationMessage: React.FC<AssistantAIMessageProps> = ({
  text,
  notebookId,
  type,
  envVarNames,
}) => {
  const [code, setCode] = useState(type === 'success' ? text : undefined);
  const [envVars, setEnvVars] = useState<[string, string][]>(
    envVarNames.map((name) => [name, ''])
  );
  const [resultJSON, setResultJSON] = useState<Preview>({
    status: 'not asked',
  });
  const [timeOfLastRun, setTimeofLastRun] = useState<string | null>(null);
  const { onExecute } = useContext(ExecutionContext);

  const msgStream = useCallback(
    (msg: WorkerMessageType) => {
      // error
      if (typeof msg.result !== 'string') {
        setResultJSON({ status: 'error', msg: msg.result.message });
        return;
      }

      // Check we have valid JSON, then save the JSON anyway.
      try {
        JSON.parse(msg.result);
      } catch (e) {
        setResultJSON({ status: 'error', msg: 'Unable to parse JSON.' });
      }
      setTimeofLastRun(new Date().toISOString());
      setResultJSON({ status: 'success', result: msg.result });
    },
    [onExecute, setResultJSON]
  );

  const errorStream = useCallback(
    (msg: ErrorMessageType) => {
      console.error('err', msg);
      // Print the logs
      for (const workerLog of msg.logs) {
        onExecute({ status: 'log', log: workerLog });
      }
      setResultJSON({ status: 'error', msg: msg.result.message });
      // onExecute({ status: 'error', err: msg.result });
    },
    [onExecute, setResultJSON]
  );

  const worker = useWorker(msgStream, errorStream, notebookId);

  const runCode = useCallback(() => {
    setResultJSON({ status: 'loading' });
    const codeWithEnvVars = `const process = { env: { ${envVars
      .map(([k, v]) => `"${k}": ${JSON.stringify(v)}`)
      .join(', ')} }};\n\n${code}`;

    worker?.execute(codeWithEnvVars);
  }, [worker, code, setResultJSON, onExecute, envVars]);

  const editor = useTEditorRef();

  const insertIntegration = useCallback(() => {
    if (!code) throw new Error('no code');
    if (resultJSON.status !== 'success') throw new Error('no results');
    // Using getState because I don't want the hook to refresh when store is changing.
    const newIntegration: IntegrationTypes.IntegrationBlock = {
      id: nanoid(),
      type: ELEMENT_INTEGRATION,
      children: [{ text: 'SomethingOrOther' }],
      typeMappings: [],
      integrationType: {
        type: 'codeconnection',
        code: code,
        latestResult: resultJSON.result,
        timeOfLastRun: timeOfLastRun,
      },
    };

    // const x: TOperation = {
    //   type: 'insert_node';
    //   path: TPath;
    //   node: N;
    // }

    // 1 is the first thing after h1, shouldn't happen but
    const path = editor.selection?.anchor.path[0] || 1;
    insertNodes(editor, newIntegration, {
      at: [path],
    });
    const anchor = { offset: 0, path: [path, 0] };
    setTimeout(() => setSelection(editor, { anchor, focus: anchor }), 0);
  }, [editor]);

  return (
    <div css={wrapperStyles}>
      <div css={avatarStyles}>
        <DeciAI />
      </div>
      <div css={contentStyles}>
        {type === 'pending' && <div css={loadingContentStyles}>{text}</div>}
        {type === 'error' && <div css={errorContentStyles}>{text}</div>}
        {type === 'success' && code && (
          <>
            <CodePanel code={code} setCode={setCode} />
            {envVars.map(([name, value]) => {
              return (
                <label>
                  {name}:{' '}
                  <InputField
                    type="text"
                    value={value}
                    onChange={(newValue) =>
                      setEnvVars((prev) => {
                        return prev.map(([n, v]): [string, string] => {
                          return n === name ? [n, newValue] : [n, v];
                        });
                      })
                    }
                  />
                  <br />
                </label>
              );
            })}
            <Button
              type="primaryBrand"
              onClick={() => {
                runCode();
              }}
              disabled={resultJSON.status === 'loading'}
            >
              Fetch Data
            </Button>
            {resultJSON.status === 'loading' && (
              <div css={loadingContentStyles}>Fetching results</div>
            )}
            {resultJSON.status === 'error' && (
              <div css={errorContentStyles}>{resultJSON.msg}</div>
            )}
            {resultJSON.status === 'success' && code && (
              <ResultPreview
                result={jsonToResult(resultJSON.result)}
                name="whatever"
                setName={() => {}}
                setTypeMapping={() => {}}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};
