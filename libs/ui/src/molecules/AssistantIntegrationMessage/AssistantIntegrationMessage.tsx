/* eslint decipad/css-prop-named-variable: 0 */
import {
  Button,
  CodeEditor,
  InputField,
  Tooltip,
  p14Regular,
} from '@decipad/ui';
import {
  AIResponseRating,
  AIResponseType,
  ExecutionContext,
  TExecution,
} from '@decipad/react-contexts';
import { css } from '@emotion/react';
import copyToClipboard from 'copy-to-clipboard';
import {
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useState,
} from 'react';
import { ErrorMessageType, WorkerMessageType } from '@decipad/safejs';
import { DeciAI, Duplicate, ThumbsDown, ThumbsUp } from '../../icons';
import { componentCssVars, cssVar, p14Medium } from '../../primitives';
import { useWorker } from './useWorker';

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

const buttonContainerStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px',
  width: '100%',
});

const buttonStyles = css(p14Medium, {
  height: 28,
  padding: '1px 8px 0px',
  borderRadius: 4,
  backgroundColor: componentCssVars('AIAssistantBackgroundColor'),
  color: componentCssVars('AIAssistantTextColor'),
  cursor: 'pointer',

  '&:hover': {
    backgroundColor: componentCssVars('AIAssistantBackgroundHoverColor'),
    color: componentCssVars('AIAssistantTextColor'),
  },

  '&:active': {
    boxShadow: `0px 0px 0px 2px ${cssVar('backgroundDefault')}`,
  },
});

const iconButtonStyles = css(p14Medium, {
  height: 24,
  width: 24,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 4,
  cursor: 'pointer',

  '& > svg': {
    width: 16,
    height: 16,
  },

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
  },

  '&:active': {
    backgroundColor: cssVar('backgroundHeavy'),
  },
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
};

export const AssistantIntegrationMessage: React.FC<AssistantAIMessageProps> = ({
  text,
  notebookId,
  type,
  rating,
  canRegenerate,
  envVarNames,
  handleLikeResponse,
  handleDislikeResponse,
  handleRegenerateResponse,
}) => {
  const [code, setCode] = useState(type === 'success' ? text : undefined);
  const [envVars, setEnvVars] = useState<[string, string][]>(
    envVarNames.map((name) => [name, ''])
  );
  const [_resultPreview, setResultPreview] = useState<string | undefined>(
    undefined
  );
  const { onExecute } = useContext(ExecutionContext);

  const msgStream = useCallback(
    (msg: WorkerMessageType) => {
      console.log('msg', msg);
      // error
      if (typeof msg.result !== 'string') {
        // onExecute({ status: 'error', err: msg.result });
        return;
      }

      try {
        setResultPreview(msg.result);

        // onExecute({ status: 'success', ok: true });
      } catch (err) {
        setResultPreview(undefined);
        console.error(err);
      }
    },
    [onExecute, setResultPreview]
  );

  const errorStream = useCallback(
    (msg: ErrorMessageType) => {
      console.error('err', msg);
      // Print the logs
      for (const workerLog of msg.logs) {
        onExecute({ status: 'log', log: workerLog });
      }
      setResultPreview(undefined);
      // onExecute({ status: 'error', err: msg.result });
    },
    [onExecute, setResultPreview]
  );

  const worker = useWorker(msgStream, errorStream, notebookId);

  const runCode = useCallback(() => {
    try {
      const codeWithEnvVars = `const process = { env: { ${envVars
        .map(([k, v]) => `"${k}": ${JSON.stringify(v)}`)
        .join(', ')} }};\n\n${code}`;

      console.log(codeWithEnvVars);
      worker?.execute(codeWithEnvVars);
    } catch (err) {
      console.error(err);
      setResultPreview(undefined);
    }
  }, [worker, code, setResultPreview, onExecute]);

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
            >
              Run
            </Button>
          </>
        )}
        {type !== 'pending' && (
          <div css={buttonContainerStyles}>
            {canRegenerate && (
              <button onClick={handleRegenerateResponse} css={buttonStyles}>
                Regenerate
              </button>
            )}
            <Tooltip
              trigger={
                <button
                  onClick={handleLikeResponse}
                  css={iconButtonStyles}
                  data-selected={rating === 'like'}
                  data-testid="like-button"
                >
                  <ThumbsUp />
                </button>
              }
            >
              Like response
            </Tooltip>
            <Tooltip
              trigger={
                <button
                  onClick={handleDislikeResponse}
                  css={iconButtonStyles}
                  data-selected={rating === 'dislike'}
                  data-testid="dislike-button"
                >
                  <ThumbsDown />
                </button>
              }
            >
              Dislike response
            </Tooltip>
            {type !== 'error' && (
              <Tooltip
                trigger={
                  <button
                    onClick={() => copyToClipboard(text)}
                    css={iconButtonStyles}
                    data-selected={rating === 'dislike'}
                    data-testid="copy-button"
                  >
                    <Duplicate />
                  </button>
                }
              >
                Copy response to clipboard
              </Tooltip>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
