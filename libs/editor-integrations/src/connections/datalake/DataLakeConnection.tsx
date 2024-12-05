/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useResourceUsage } from '@decipad/react-contexts';
import DatePicker from 'react-datepicker';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { DataLakeRunner, varIdentifierRegex } from '@decipad/notebook-tabs';
import type { ConnectionProps } from '../types';

const AVAILABLE_TABS = [
  { id: 'code', label: 'Query' },
  { id: 'preview', label: 'Preview' },
] as const;

const DataLakeConnectionWrapper = styled.div({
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

  // Date
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  useEffect(() => {
    runner.setOptions({ runner: { time: selectedDate?.getTime() } });
  }, [runner, selectedDate]);

  const onDateChange = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  return (
    <DataLakeConnectionWrapper>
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
          <section
            css={{
              display: 'flex',
              flexDirection: 'row',
              gap: '8px',
              width: '300px',
            }}
          >
            <label>Time:</label>
            <DatePicker
              dateFormat="yyyy/MM/dd"
              selected={selectedDate}
              onChange={onDateChange}
            />
          </section>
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
    </DataLakeConnectionWrapper>
  );
};
