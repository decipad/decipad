import React, { useState } from 'react';
import clsx from 'clsx';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from "prismjs/components/prism-core";
import useIsBrowser from '@docusaurus/useIsBrowser';
import styles from './styles.module.css';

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

function EditorWithHeaderAndResuts({ code, transformCode = identityFn }) {
  const [codeValue, setCodeValue] = useState(code);
  const doHighlight = (c) => highlight(c, languages.plain);


  return (
    <>
      <Header>Live Editor</Header>
      <div className={styles.playgroundEditor}>
        <Editor
          value={codeValue}
          onValueChange={(c) => setCodeValue(transformCode(c))}
          highlight={doHighlight}
        />
      </div>
      <ResultWithHeader code={codeValue} />
    </>
  );
}

export default function Playground({children, transformCode}) {
  const isBrowser = useIsBrowser();
  return (
    <div className={styles.playgroundContainer}>
      {isBrowser && (
        <EditorWithHeaderAndResuts
          code={isBrowser ? children.replace(/\n$/, '') : ''}
          transformCode={transformCode}
        />
      )}
    </div>
  );
}
