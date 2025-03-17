/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import type { ConnectionProps } from '../types';
import { useState } from 'react';
import { CodeEditor, StatusLine, TextAndIconButton } from '@decipad/ui';
import { Play } from 'libs/ui/src/icons';
import { assertInstanceOf } from '@decipad/utils';
import styled from '@emotion/styled';
import { SQLRunner } from '@decipad/notebook-tabs';

export const SQLConnection: FC<ConnectionProps> = (props) => {
  const { runner, onRun } = props;
  assertInstanceOf(runner, SQLRunner);

  const [query, setQuery] = useState(runner.options.runner.query ?? '');

  return (
    <SQLConnectionWrapper>
      <StyledHeader>
        <TextAndIconButton
          text="Run"
          size="fit"
          color="default"
          iconPosition="left"
          disabled={false}
          onClick={onRun}
        >
          <Play />
        </TextAndIconButton>
      </StyledHeader>
      <CodeEditor
        code={query}
        setCode={(q) => {
          runner.setOptions({ runner: { query: q } });
          setQuery(q);
        }}
        lang="sql"
      />
      <footer>
        <StatusLine type="javascript" logs={props.info} />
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
