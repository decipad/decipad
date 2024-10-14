/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useResourceUsage } from '@decipad/react-contexts';
import type { ConnectionProps, Parameter } from '../types';
import { useCallback, useState } from 'react';
import { CodeEditor, OptionsList, TextAndIconButton } from '@decipad/ui';
import { ExternalProvider } from '@decipad/graphql-client';
import { Play } from 'libs/ui/src/icons';
import { useNavigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { assertInstanceOf } from '@decipad/utils';
import { useWorkspaceConnections } from '../../hooks/useWorkspaceConnections';
import styled from '@emotion/styled';
import { SQLRunner, varIdentifierRegex } from '../../runners/mysql';
import { CompletionContext, CompletionResult } from '@codemirror/autocomplete';

const SQL: Array<ExternalProvider> = ['mysql', 'postgresql'];

export const SQLConnectionPicker: FC<ConnectionProps> = ({
  externalData,
  setExternalData,
  workspaceId,
  runner,
}) => {
  assertInstanceOf(runner, SQLRunner);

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
          runner.setOptions({ runner: { url: c.dataUrl! } });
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

export const SQLConnection: FC<ConnectionProps> = ({
  runner,
  onRun,
  sqlQueryParameters,
  setSqlQueryParameters,
  sqlParameterisableVariables,
}) => {
  assertInstanceOf(runner, SQLRunner);

  const { queries } = useResourceUsage();
  const [query, setQuery] = useState(runner.options.runner.query ?? '');

  const variableCompletions = useCallback(
    (context: CompletionContext): CompletionResult | null => {
      // We have to exclude the }} because it only matches before the cursor
      let word = context.matchBefore(/{{\s*([_$a-z][_$a-z0-9]*)\s*/i);
      if (!word || (word.from == word.to && !context.explicit)) return null;
      return {
        from: word.from + 2, // + 2 accounts for {{
        options: Object.keys(sqlParameterisableVariables).map((varName) => ({
          label: varName,
          type: 'variable',
        })),
      };
    },
    [sqlParameterisableVariables]
  );

  return (
    <SQLConnectionWrapper>
      <CodeEditor
        code={query}
        setCode={(q) => {
          const identifiers = q.matchAll(varIdentifierRegex);
          const matchStrings = new Set(
            [...identifiers].map((match) => {
              return match[1];
            })
          );
          const parameters = [...matchStrings].map((str): Parameter => {
            const existingParameter = sqlQueryParameters.find(
              ({ name: n }) => n === str
            );
            return {
              name: str,
              type: undefined,
              variableName: existingParameter?.variableName,
            };
          });
          setSqlQueryParameters(parameters);

          runner.setOptions({ runner: { query: q } });
          setQuery(q);
        }}
        completions={variableCompletions}
        lang="sql"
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
