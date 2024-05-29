import type { FC } from 'react';
import type { TExecution } from '@decipad/react-contexts';
import type { ConnectionProps } from '../types';
import { useState } from 'react';
import { CodeEditor, OptionsList } from '@decipad/ui';
import { assertInstanceOf } from '../../utils';
import { URLRunner } from '../../runners';
import { useWorkspaceConnections } from '../../hooks';
import { ExternalProvider } from '@decipad/graphql-client';

const SQL: Array<ExternalProvider> = ['mysql', 'postgresql'];

export const SQLConnection: FC<ConnectionProps> = ({
  runner,
  workspaceId,
  externalData,
  setExternalData,
}) => {
  assertInstanceOf(runner, URLRunner);

  const conn = useWorkspaceConnections(workspaceId, SQL);

  const [query, setQuery] = useState('');
  const [log, setLog] = useState<TExecution<boolean>[]>([]);

  return (
    <div>
      <OptionsList
        name={externalData?.dataSourceName ?? undefined}
        label="Select SQL Connection"
        selections={conn.map((c) => ({
          ...c,
          name: c.dataSourceName ?? '',
        }))}
        onSelect={(c) => {
          runner.setUrl(c.dataUrl!);
          setExternalData(c);
        }}
      />
      <CodeEditor
        code={query}
        setCode={(q) => {
          runner.setQuery(q);
          setQuery(q);
        }}
        lang="sql"
        log={log}
        setLog={setLog}
      />
    </div>
  );
};
