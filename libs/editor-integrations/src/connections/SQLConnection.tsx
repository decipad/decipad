/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { CodeEditor, StatusLine } from '@decipad/ui';
import { Play } from 'libs/ui/src/icons';
import styled from '@emotion/styled';
import { ConnectionProps } from './types';
import { Button } from 'libs/ui/src/ui/button';

export const SQLConnection: FC<ConnectionProps<'mysql' | 'datalake'>> = ({
  runner,
  onRun,
  info,
}) => {
  const [query, setQuery] = useState(runner.options.runner.query ?? '');

  useEffect(() => {
    setQuery(runner.options.runner.query ?? '');
  }, [runner]);

  return (
    <SQLConnectionWrapper>
      <StyledHeader>
        <Button
          variant="secondary"
          size="sm"
          onClick={onRun}
          className="text-slate-700 text-sm"
        >
          <Play /> Run <p className="text-slate-500 text-xs">(⌘ ⇧ Enter)</p>
        </Button>
      </StyledHeader>
      <CodeEditor
        code={query}
        setCode={(q) => {
          runner.setOptions({ runner: { query: q } });
          setQuery(q);
        }}
        lang="sql"
        onRun={onRun}
      />
      <footer>
        <StatusLine type="javascript" logs={info} />
      </footer>
    </SQLConnectionWrapper>
  );
};

const SQLConnectionWrapper = styled.div({
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  alignItems: 'end',
  position: 'relative',
  header: {
    position: 'absolute',
    top: '0',
    right: '0',
    zIndex: '100',
    alignSelf: 'stretch',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'end',
  },
});

const StyledHeader = styled.header({
  padding: '8px',
});
