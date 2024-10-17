/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useResourceUsage } from '@decipad/react-contexts';
import type { ConnectionProps } from '../types';
import { useCallback, useRef, useState } from 'react';
import {
  CodeEditor,
  OptionsList,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  TextAndIconButton,
} from '@decipad/ui';
import { ExternalProvider } from '@decipad/graphql-client';
import { Play } from 'libs/ui/src/icons';
import { useNavigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { assertInstanceOf } from '@decipad/utils';
import { useWorkspaceConnections } from '../../hooks/useWorkspaceConnections';
import styled from '@emotion/styled';
import { SQLRunner, varIdentifierRegex } from '../../runners/mysql';
import { PortalledPreview } from '../ResultPreview';
import { css } from '@emotion/react';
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

/** Matches on `{{var_name}}` etc. */
export const varIdentifierRegex = /{{\s*([_$a-z][_$a-z0-9]*)\s*}}/gi;

const AVAILABLE_TABS = [
  { id: 'code', label: 'Code' },
  { id: 'preview', label: 'Preview' },
] as const;

export const SQLConnection: FC<ConnectionProps> = (props) => {
  const {
    runner,
    sqlParameterisableVariables,
    sqlQueryParameters,
    onRun,
    setSqlQueryParameters,
  } = props;
  assertInstanceOf(runner, SQLRunner);

  const { queries } = useResourceUsage();
  const [query, setQuery] = useState(runner.options.runner.query ?? '');

  const variableCompletions = useCallback(
    (context: CompletionContext): CompletionResult | null => {
      // We have to exclude the }} because it only matches before the cursor
      let word = context.matchBefore(/{{\s*([_$a-z][_$a-z0-9]*)\s*/i);
      if (!word || (word.from == word.to && !context.explicit)) return null;
      const offset = word.text.match(/{{\s*/)?.[0]?.length;
      if (offset === undefined) return null; // this should never happen
      return {
        from: word.from + offset,
        options: Object.keys(sqlParameterisableVariables).map((varName) => ({
          label: varName,
          type: 'variable',
        })),
      };
    },
    [sqlParameterisableVariables]
  );

  const prevParameters = useRef<Set<string>>(new Set());

  return (
    <SQLConnectionWrapper>
      <TabsRoot defaultValue="code" styles={css({ display: 'contents' })}>
        <TabsList fullWidth>
          {AVAILABLE_TABS.map((tab) => {
            return (
              <TabsTrigger
                name={tab.id}
                key={tab.id}
                trigger={{ label: tab.label }}
              />
            );
          })}
        </TabsList>
        <TabsContent name="code">
          <CodeEditor
            completions={[variableCompletions]}
            code={query}
            setCode={(q) => {
              const identifiers = q.matchAll(varIdentifierRegex);
              const matchedQueryParameters = new Set(
                [...identifiers].map((match) => {
                  return match[1];
                })
              );

              const updatedParameters = Object.fromEntries(
                [...matchedQueryParameters].map(
                  (paramName): [string, string | null] => {
                    if (sqlQueryParameters[paramName]) {
                      // if we can find it in the old params, use that
                      return [paramName, sqlQueryParameters[paramName]];
                    } else if (sqlParameterisableVariables[paramName]) {
                      // if it's not in the old params, but we can find it in the variables, default to that variable
                      return [
                        paramName,
                        sqlParameterisableVariables[paramName].blockId,
                      ];
                    } else {
                      // fall back to null
                      return [paramName, null];
                    }
                  }
                )
              );
              console.log('updated parameters', updatedParameters);

              runner.setOptions({
                runner: { query: q, parameters: updatedParameters },
              });

              setSqlQueryParameters(updatedParameters);
              setQuery(q);
              prevParameters.current = matchedQueryParameters;
            }}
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
        </TabsContent>
        <TabsContent name="preview">
          <PortalledPreview {...props} />
        </TabsContent>
      </TabsRoot>
    </SQLConnectionWrapper>
  );
};

const SQLConnectionWrapper = styled.div({
  height: '100%',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  '[role=tabpanel]': {
    display: 'contents',
  },
});
