/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useState } from 'react';
import { CodeEditor, TextAndIconButton } from '@decipad/ui';
import { useResourceUsage } from '@decipad/react-contexts';
import { Play } from 'libs/ui/src/icons/Play';
import { assertInstanceOf } from '@decipad/utils';
import { ConnectionProps } from '../types';
import styled from '@emotion/styled';
import { CodeRunner } from '../../runners';
import { codePlaceholder } from '@decipad/editor-utils';

export const CodeConnection: FC<ConnectionProps> = ({ runner, onRun }) => {
  assertInstanceOf(runner, CodeRunner);

  const [code, setCode] = useState(
    runner.options.runner.code ?? codePlaceholder()
  );
  const { queries } = useResourceUsage();

  return (
    <CodeConnectionWrapper>
      <CodeEditor
        lang="javascript"
        code={code}
        setCode={(newCode) => {
          runner.setOptions({ runner: { code: newCode } });
          setCode(newCode);
        }}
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
    </CodeConnectionWrapper>
  );
};

const CodeConnectionWrapper = styled.div({
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

