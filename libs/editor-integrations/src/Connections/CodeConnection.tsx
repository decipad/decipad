import { javascript } from '@codemirror/lang-javascript';
import { codePlaceholder } from '@decipad/editor-utils';
import { importFromUnknownJson } from '@decipad/import';
import {
  ExecutionContext,
  useCodeConnectionStore,
  useThemeFromStore,
} from '@decipad/react-contexts';
import { cssVar, deciCodeThemeDark, deciCodeThemeLight } from '@decipad/ui';
import { css } from '@emotion/react';
import CodeMirror from '@uiw/react-codemirror';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import { Code } from 'libs/ui/src/icons';
import {
  ComponentProps,
  FC,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ConnectionProps } from './Connection';

const thisCodePlaceholder = codePlaceholder();

export const CodeConnection: FC<ConnectionProps> = (props) => {
  const codeStore = useCodeConnectionStore();

  const [startExecution, setStartExecution] = useState('');
  const [stopExecution, setStopExecution] = useState('');
  const [errorExecution, setErrorExecution] = useState('');

  const { onExecute, info } = useContext(ExecutionContext);

  const handleCode = useCallback<
    NonNullable<ComponentProps<typeof CodeMirror>['onChange']>
  >(
    (value, _update) => {
      codeStore.set({ code: value });

      setStartExecution('');
      setStopExecution('');
      setErrorExecution('');
    },
    [codeStore]
  );

  const msgStream = useCallback(
    (msg: string) => {
      codeStore.set({ latestResult: msg });
      try {
        const jsonMsg = JSON.parse(msg);
        if (jsonMsg == null) {
          setStopExecution(
            'Done! Function returned undefined/null, ignore this if its intentional.'
          );
          return onExecute({ status: 'warning', err: 'No value returned' });
        }

        const res = importFromUnknownJson(jsonMsg, {});
        props.setResultPreview(res);
        setStopExecution('Completed!');
        onExecute({ status: 'success', ok: true });
      } catch (err) {
        console.error(err);
        onExecute({
          status: 'error',
          err,
        });
      }
    },
    [codeStore, onExecute, props]
  );

  const errorStream = useCallback(
    (err: Error) => {
      onExecute({ status: 'error', err });
      setErrorExecution(err.message);
    },
    [onExecute]
  );

  const worker = useWorker(msgStream, errorStream);

  const runCode = useCallback(() => {
    try {
      // fixme: this should have a setTimeout?
      // to inform things crashed, etc?
      // this way we can have a responsive UI
      // and avoid abuse.
      // We set success on running the parse, so
      // in here we should fail on timeout?
      // also users might pay for longer executions
      setStartExecution('Starting...');
      // first execution might not have any change (template)
      worker?.execute(codeStore.code || thisCodePlaceholder);
    } catch (err) {
      console.error(err);
      onExecute({ status: 'error', err });
    }
  }, [worker, codeStore.code, onExecute]);

  useEffect(() => {
    if (info.status === 'run') {
      onExecute({ status: 'unset' });
      runCode();
    }
  }, [info, info.status, onExecute, runCode]);

  const [isDarkMode] = useThemeFromStore();

  const theme = useMemo(() => {
    return isDarkMode ? deciCodeThemeDark : deciCodeThemeLight;
  }, [isDarkMode]);

  return (
    <div css={mainStyles}>
      <CodeMirror
        value={codeStore.code || thisCodePlaceholder}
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
          <div css={{ display: 'flex', alignItems: 'center' }}>
            <div css={iconWrapper}>
              <Code />
            </div>
            Output
          </div>
        </div>
        <div css={outputStyles}>{startExecution}</div>
        {errorExecution && (
          <div css={outputStyles}>
            <span css={outputErrorLabel}>[Error] </span>
            {errorExecution}
          </div>
        )}
        <div css={[outputStyles, stopExecutionStyles]}>{stopExecution}</div>
      </div>
    </div>
  );
};

const mainStyles = css({
  width: '100%',
  '.cm-focused': {
    outline: 0,
  },
});

const outputWrapperStyles = css({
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

const stopExecutionStyles = css({
  color: cssVar('variableHighlightTextColor'),
});

const outputErrorLabel = css({
  color: cssVar('errorColor'),
});
