import type { FC } from 'react';
import { useResourceUsage } from '@decipad/react-contexts';
import type { ConnectionProps } from '../types';
import { useState } from 'react';
import { CodeEditor, OptionsList, TextAndIconButton } from '@decipad/ui';
import { ExternalProvider } from '@decipad/graphql-client';
import { Play } from 'libs/ui/src/icons';
import { useNavigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { assertInstanceOf } from '@decipad/utils';
import { LegacyRunner } from '../../runners/types';
import { useWorkspaceConnections } from '../../hooks/useWorkspaceConnections';
import styled from '@emotion/styled';

const SQL: Array<ExternalProvider> = ['mysql', 'postgresql'];

export const SQLConnectionPicker: FC<ConnectionProps> = ({
  externalData,
  setExternalData,
  workspaceId,
  runner,
}) => {
  assertInstanceOf(runner, LegacyRunner);

  const conn = useWorkspaceConnections(workspaceId, SQL);
  const nav = useNavigate();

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
        extraOption={{
          label: '+ SQL Connection',
          callback() {
            nav(
              workspaces({})
                .workspace({ workspaceId })
                .connections({})
                .sqlConnections({}).$
            );
          },
        }}
      />
    </div>
  );
};

export const SQLConnection: FC<ConnectionProps> = ({ runner, onRun, info }) => {
  assertInstanceOf(runner, URLRunner);

  const { queries } = useResourceUsage();
  const [query, setQuery] = useState(runner.getQuery());

  return (
    <SQLConnectionWrapper>
      <CodeEditor
        code={query}
        setCode={(q) => {
          runner.setQuery(q);
          setQuery(q);
        }}
        lang="sql"
        log={info}
      />
      <TextAndIconButton
        text="Run"
        size="normal"
        iconPosition="left"
        color="brand"
        onClick={onRun}
        disabled={queries.hasReachedLimit}
      >
        <Play />
      </TextAndIconButton>
    </SQLConnectionWrapper>
  );
};

const SQLConnectionWrapper = styled.div({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});
