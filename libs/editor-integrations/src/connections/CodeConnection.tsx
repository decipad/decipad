/* eslint-disable no-param-reassign */
import { type TExecution } from '@decipad/react-contexts';
import type { FC } from 'react';
import { useState } from 'react';
import { CodeEditor } from '@decipad/ui';
import type { ConnectionProps } from './types';
import { CodeRunner } from '../runners';
import { assertInstanceOf } from '../utils';

export const CodeConnection: FC<ConnectionProps> = ({ runner }) => {
  assertInstanceOf(runner, CodeRunner);

  const [code, setCode] = useState('');
  const [log, setLog] = useState<TExecution<boolean>[]>([]);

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
