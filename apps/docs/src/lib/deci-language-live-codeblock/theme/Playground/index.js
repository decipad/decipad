import React, { useState, Fragment } from 'react';
import clsx from 'clsx';
import Editor from 'react-simple-code-editor';
import Highlight, { Prism } from 'prism-react-renderer';
import useIsBrowser from '@docusaurus/useIsBrowser';
import styles from './styles.module.css';
import defaultTheme from './default.theme';

function identityFn(o) {
  return o;
}

function Header({children}) {
  return <div className={clsx(styles.playgroundHeader)}>{children}</div>;
}

function LivePreview() {
  return <div>Live Preview</div>;
}

function LiveError() {
  return <div>Live Error</div>;
}

function ResultWithHeader() {
  return (
    <>
      <Header>Result</Header>
      <div className={styles.playgroundPreview}>
        <LivePreview />
        <LiveError />
      </div>
    </>
  );
}

function EditorWithHeaderAndResuts({
  code,
  transformCode = identityFn,
  theme,
  language
}) {
  const [codeValue, setCodeValue] = useState(code);

  const highlightCode = (c) => (
    <Highlight
      Prism={Prism}
      code={c}
      theme={theme || defaultTheme}
      language={language}
    >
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
      <Header>Live Editor</Header>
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
