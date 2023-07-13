import { useSQLConnectionStore } from '@decipad/react-contexts';
import { CodeEditor } from '@decipad/ui';
import { FC } from 'react';
import { ConnectionProps } from './types';

export const SQLConnection: FC<ConnectionProps> = ({ setResultPreview }) => {
  const sqlStore = useSQLConnectionStore();

  return (
    <CodeEditor
      code={sqlStore.Query}
      setCode={(code) => sqlStore.Set({ Query: code })}
      lang="sql"
      log={[]}
      setLog={() => {}}
    />
  );
};
