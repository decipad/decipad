import React, { Fragment, useState, useEffect } from 'react';
import clsx from 'clsx';
import Editor from 'react-simple-code-editor';
import Highlight, { Prism } from 'prism-react-renderer';
// eslint-disable-next-line import/no-unresolved
import useIsBrowser from '@docusaurus/useIsBrowser';
// eslint-disable-next-line import/no-unresolved
import usePrismTheme from '@theme/hooks/usePrismTheme';
import styles from './styles.module.css';

// global shenanigans
const { Buffer } = require('buffer');

if (!('Buffer' in global)) {
  global.Buffer = Buffer;
}

const process = require('process');

if (!('process' in global)) {
  global.process = process;
}

if (!('React' in global)) {
  global.React = React;
}

const { runCode } = require('@decipad/language');
const {
  ResultContent,
} = require('../../../../../../../libs/ui/src/lib/Editor/Blocks/Result/Result.component');

function identityFn(o) {
  return o;
}

// function Header({ children }) {
//   return <div className={clsx(styles.playgroundHeader)}>{children}</div>;
// }

function Preview({ result }) {
  return (
    <div className={styles.playgroundPreview}>
      <ResultContent {...result} />
    </div>
  );
}

function LivePreviewOrError({ code: liveCode }) {
  const [code, setCode] = useState(null);
  const [needsCompute, setNeedsCompute] = useState(false);
  const [result, setResult] = useState(undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      if (code !== liveCode) {
        if (code == null) {
          setNeedsCompute(true);
          setCode(liveCode);
        } else {
          const timeout = setTimeout(() => {
            setNeedsCompute(true);
            setCode(liveCode);
          }, 500);
          return () => clearTimeout(timeout);
        }
      }
      if (code && needsCompute) {
        try {
          setNeedsCompute(false);
          setResult(await runCode(code));
          setError(null);
        } catch (err) {
          if (result == null) {
            setError(err);
          } else {
            const timeout = setTimeout(() => {
              setError(err);
            }, 2000);
            return () => clearTimeout(timeout);
          }
        }
      }
    })();
  }, [liveCode, code, error, result, needsCompute]);
  if (error) {
    return <LiveError error={error} />;
  }
  return <Preview result={result} />;
}

function LiveError({ error }) {
  return <div className={styles.playgroundError}>{error.message || error}</div>;
}

function ResultWithHeader({ code }) {
  return (
    <>
      <div>
        <LivePreviewOrError code={code} />
      </div>
    </>
  );
}

function EditorWithHeaderAndResuts({ code, transformCode = identityFn }) {
  const [codeValue, setCodeValue] = useState(code);
  const prismTheme = usePrismTheme();

  const highlightCode = (c) => (
    <Highlight Prism={Prism} code={c} theme={prismTheme} language="js">
      {({ tokens, getLineProps, getTokenProps }) => (
        <Fragment>
          {tokens.map((line, i) => (
            // eslint-disable-next-line react/jsx-key
            <div {...getLineProps({ line, key: i })}>
              {line.map((token, key) => (
                // eslint-disable-next-line react/jsx-key
                <span {...getTokenProps({ token, key })} />
              ))}
            </div>
          ))}
        </Fragment>
      )}
    </Highlight>
  );

  return (
    <>
      <div className={styles.playgroundEditor}>
        <Editor
          value={codeValue}
          onValueChange={(c) => setCodeValue(transformCode(c))}
          highlight={highlightCode}
        />
      </div>
      <ResultWithHeader code={codeValue} />
    </>
  );
}

export default function Playground({ children, ...props }) {
  const isBrowser = useIsBrowser();
  return (
    <div className={styles.playgroundContainer}>
      {isBrowser && (
        <EditorWithHeaderAndResuts
          code={isBrowser ? children.replace(/\n$/, '') : ''}
          {...props}
        />
      )}
    </div>
  );
}
