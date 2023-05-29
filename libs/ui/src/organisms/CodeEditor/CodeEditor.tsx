import { javascript } from '@codemirror/lang-javascript';
import { codePlaceholder } from '@decipad/config';
import {
  ExecutionContext,
  TExecution,
  useCodeConnectionStore,
  useThemeFromStore,
} from '@decipad/react-contexts';
import { css } from '@emotion/react';
import CodeMirror from '@uiw/react-codemirror';
import {
  ComponentProps,
  Dispatch,
  FC,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Tooltip } from '../../atoms';
import { Code, Copy } from '../../icons';
import {
  codeLog,
  cssVar,
  deciCodeThemeDark,
  deciCodeThemeLight,
  setCssVar,
} from '../../primitives';

interface CodeEditorProps {
  log: TExecution<boolean>[];
  setLog: Dispatch<SetStateAction<TExecution<boolean>[]>>;
}

const thisCodePlaceholder = codePlaceholder();

export const CodeEditor: FC<CodeEditorProps> = ({ log, setLog }) => {
  const codeStore = useCodeConnectionStore();
  const { onExecute, info } = useContext(ExecutionContext);

  if (codeStore.code === '') {
    codeStore.set({ code: thisCodePlaceholder });
  }

  const handleCode = useCallback<
    NonNullable<ComponentProps<typeof CodeMirror>['onChange']>
  >(
    (value, _update) => {
      codeStore.set({ code: value });
      onExecute({ status: 'unset' });
    },
    [codeStore, onExecute]
  );

  useEffect(() => {
    if (info.status !== 'unset') {
      setLog((logEntries: TExecution<boolean>[]) => [info, ...logEntries]);
    }
  }, [info, info.status, setLog]);

  const [isDarkMode] = useThemeFromStore();

  const theme = useMemo(() => {
    return isDarkMode ? deciCodeThemeDark : deciCodeThemeLight;
  }, [isDarkMode]);

  const [userCopyPastedCode, setUserCopyPastedCode] = useState(false);

  return (
    <>
      <div css={copyPasteWrapperStyle}>
        <Tooltip
          variant="small"
          open={userCopyPastedCode}
          trigger={
            <div
              css={copyPasteButtonStyle}
              onClick={() => {
                navigator.clipboard.writeText(codeStore.code);
                setUserCopyPastedCode(true);
                setTimeout(() => setUserCopyPastedCode(false), 1000);
              }}
            >
              <Copy />
            </div>
          }
        >
          <p>Copied!</p>
        </Tooltip>
      </div>

      <div css={mainStyles}>
        <CodeMirror
          value={codeStore.code}
          height="285px"
          extensions={[javascript()]}
          onChange={handleCode}
          theme={theme}
          basicSetup={{
            autocompletion: false,
            highlightActiveLineGutter: false,
            highlightActiveLine: false,
          }}
        />
        <div css={outputWrapperStyles}>
          <div
            css={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <div
              css={{
                display: 'flex',
                left: -2,
                position: 'relative',
                alignItems: 'center',
                marginBottom: 4,
              }}
            >
              <div css={iconWrapper}>
                <Code />
              </div>
              Output
            </div>
          </div>
          {log.map((logEntry) => (
            <>
              {logEntry.status === 'run' && (
                <div css={outputStyles}>
                  <span css={successExecutionStyles}>&#9989;</span> Running
                </div>
              )}
              {logEntry.status === 'error' && (
                <div css={outputStyles}>
                  <span css={outputErrorLabel}>&#9888;&#65039;</span>{' '}
                  {logEntry.err.toString()}
                </div>
              )}
              {logEntry.status === 'success' && (
                <div css={outputStyles}>
                  <span css={successExecutionStyles}>&#9989;</span> Code has
                  successful run!
                </div>
              )}
              {logEntry.status === 'warning' && (
                <div css={outputStyles}>
                  <span css={warningExecutionStyles}>&#9888;&#65039;</span>{' '}
                  {logEntry.err.toString()}
                </div>
              )}
            </>
          ))}
        </div>
      </div>
    </>
  );
};

const mainStyles = css({
  width: '100%',
  '.cm-focused': {
    outline: 0,
  },
});

const outputWrapperStyles = css(codeLog, {
  overflow: 'scroll',
  borderRadius: '0 0 12px 12px',
  height: '113px', // as per design
  backgroundColor: cssVar('highlightColor'),
  marginTop: '-3px',
  borderBottom: `1px solid ${cssVar('borderHighlightColor')}`,
  padding: '10px',
});

const iconWrapper = css({
  width: '16px',
  height: '16px',
  display: 'inline-block',
  marginTop: '-2px',
  verticalAlign: 'middle',
});

const outputStyles = css({
  padding: '2px 0',
});

const successExecutionStyles = css({
  color: 'transparent',
  textShadow: `0 0 0 ${cssVar('variableHighlightTextColor')}`,
});

const warningExecutionStyles = css({
  color: 'transparent',
  textShadow: `0 0 0 ${cssVar('toastWarning')}`,
});

const outputErrorLabel = css({
  color: 'transparent',
  textShadow: `0 0 0 ${cssVar('errorColor')}`,
});

const copyPasteWrapperStyle = css({
  height: 20,
  width: 20,
  borderRadius: 4,
  position: 'absolute',
  top: 150,
  right: 45,
  backgroundColor: cssVar('backgroundColor'),
  zIndex: 13,
  cursor: 'pointer',
  ':hover': {
    backgroundColor: cssVar('tintedBackgroundColor'),
    outline: `solid 1px ${cssVar('strongHighlightColor')}`,
  },
});
const copyPasteButtonStyle = css({
  width: 20,
  height: 20,
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
});
