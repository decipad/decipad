/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useResourceUsage } from '@decipad/react-contexts';
import type { ConnectionProps } from '../types';
import { useState } from 'react';
import {
  CodeEditor,
  ContentEditableInput,
  LiveCode,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  TextAndIconButton,
} from '@decipad/ui';
import { Play } from 'libs/ui/src/icons';
import { assertInstanceOf } from '@decipad/utils';
import styled from '@emotion/styled';
import { PortalledPreview } from '../ResultPreview';
import { css } from '@emotion/react';
import {
  DataLakeRunner,
  SQLRunner,
  varIdentifierRegex,
} from '@decipad/notebook-tabs';

const AVAILABLE_TABS = [
  { id: 'code', label: 'Query' },
  { id: 'preview', label: 'Preview' },
] as const;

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

export const DataLakeConnection: FC<ConnectionProps> = (props) => {
  const { runner, onRun } = props;
  assertInstanceOf(runner, DataLakeRunner);

  const { queries } = useResourceUsage();
  const [query, setQuery] = useState(runner.options.runner.query ?? '');

  const [_, setVarIdentifiers] = useState<RegExpMatchArray[]>([]);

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
            code={query}
            setCode={(q) => {
              const identifiers = q.matchAll(varIdentifierRegex);
              setVarIdentifiers([...identifiers]);
              runner.setOptions({ runner: { query: q } });
              setQuery(q);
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
          <PortalledPreview
            {...props}
            varNameInput={
              props.type === 'create' && (
                <LiveCode type="table" meta={[]}>
                  <ContentEditableInput
                    value={props.varName}
                    onChange={props.onChangeVarName}
                  />
                </LiveCode>
              )
            }
          />
        </TabsContent>
      </TabsRoot>
    </SQLConnectionWrapper>
  );
};
