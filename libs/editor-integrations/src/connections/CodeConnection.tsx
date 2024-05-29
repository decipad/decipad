/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useState } from 'react';
import { CodeEditor } from '@decipad/ui';
import type { ConnectionProps } from './types';
import { CodeRunner } from '../runners';
import { assertInstanceOf } from '../utils';
import { TExecution } from '@decipad/react-contexts';

export const CodeConnection: FC<ConnectionProps> = ({ runner }) => {
  assertInstanceOf(runner, CodeRunner);

  const [code, setCode] = useState('');
  const [log, setLog] = useState<TExecution[]>([]);

  return (
    <CodeEditor
      lang="javascript"
      code={code}
      setCode={(newCode) => {
        runner.code = newCode;
        setCode(newCode);
      }}
      log={log}
      setLog={setLog}
    />
  );
};
