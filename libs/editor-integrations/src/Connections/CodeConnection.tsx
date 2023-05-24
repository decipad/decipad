import {
  ComponentProps,
  FC,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { css } from '@emotion/react';
import { javascript } from '@codemirror/lang-javascript';
import CodeMirror from '@uiw/react-codemirror';
import { Button, cssVar } from '@decipad/ui';
import { Code, Shapes } from 'libs/ui/src/icons';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import {
  useConnectionStore,
  useCodeConnectionStore,
} from '@decipad/react-contexts';
import { nanoid } from 'nanoid';
import { importFromUnknownJson } from '@decipad/import';

const codePlaceholder = `const res = await fetch('myapi.com');
const data = await res.json();
return data;`;

export const CodeConnection: FC = () => {
  const codeStore = useCodeConnectionStore();
  const mainStore = useConnectionStore();

  const [startExecution, setStartExecution] = useState('');
  const [stopExecution, setStopExecution] = useState('');
  const [errorExecution, setErrorExecution] = useState('');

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
      try {
        const jsonMsg = JSON.parse(msg);
        if (jsonMsg == null) {
          setStopExecution(
            'Done! Function returned undefined/null, ignore this if its intentional.'
          );
          return;
        }

        const res = importFromUnknownJson(jsonMsg, {});
        mainStore.setResultPreview(res);
        setStopExecution('Completed!');
      } catch (error) {
        console.error(error);
      }
    },
    [mainStore]
  );

  const errorStream = useCallback((err: Error) => {
    setErrorExecution(err.message);
  }, []);

  // ---- Dealing with worker ----
  // This component will have a seperate worker from others, and it will kill it when
  // unmounted.
  // This allows the testing/creation of a new code connection to be seperate from the
  // code connection integration itself.
  const workerId = useRef(nanoid());
  const worker = useWorker(workerId.current, [msgStream, errorStream]);
  useEffect(() => {
    return () => {
      worker.kill();
    };
  }, [worker]);

  const runCode = useCallback(() => {
    setStartExecution('Starting...');
    worker.execute(codeStore.code);
  }, [worker, codeStore.code]);

  return (
    <div css={mainStyles}>
      <CodeMirror
        value={codeStore.code}
        height="331px"
        extensions={[javascript()]}
        onChange={handleCode}
        placeholder={codePlaceholder}
        basicSetup={{
          autocompletion: false,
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
          <div>
            <Button type="primaryBrand" size="extraSlim" onClick={runCode}>
              <div css={{ width: '16px', height: '16px', marginRight: '2px' }}>
                <Shapes />
              </div>
              Run
            </Button>
          </div>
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
