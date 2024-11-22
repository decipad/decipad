/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useState } from 'react';
import {
  CodeEditor,
  TextAndIconButton,
  LiveCode,
  ContentEditableInput,
  SegmentButtons,
  TabsContent,
  TabsRoot,
  TextAndIconButton,
  TabsList,
  TabsTrigger,
  LiveCode,
  ContentEditableInput,
} from '@decipad/ui';
import { useResourceUsage } from '@decipad/react-contexts';
import { Play } from 'libs/ui/src/icons/Play';
import { assertInstanceOf } from '@decipad/utils';
import { ConnectionProps } from '../types';
import styled from '@emotion/styled';
import { CodeRunner } from '../../runners';
import { codePlaceholder } from '@decipad/editor-utils';
import { SplitPreview } from '../SplitPreview';

export const CodeConnection: FC<ConnectionProps> = (props) => {
  const { runner, onRun } = props;
  assertInstanceOf(runner, CodeRunner);

  const [code, setCode] = useState(
    runner.options.runner.code ?? codePlaceholder()
  );
  const { queries } = useResourceUsage();

  return (
    <CodeConnectionWrapper>
      <header>
        <LiveCode type="table" meta={[]}>
          <ContentEditableInput
            value={props.varName}
            onChange={props.onChangeVarName}
          />
        </LiveCode>
        <span style={{ flexGrow: 1 }} />
        <SegmentButtons
          buttons={[
            {
              children: (
                <TextAndIconButton
                  text="Run"
                  size="fit"
                  color="default"
                  iconPosition="left"
                  disabled={queries.hasReachedLimit}
                >
                  <Play />
                </TextAndIconButton>
              ),
              onClick: onRun,
            },
          ]}
        />
      </header>
      <SplitPreview conn={props}>
        <CodeEditor
          lang="javascript"
          code={code}
          setCode={(newCode) => {
            runner.setOptions({ runner: { code: newCode } });
            setCode(newCode);
          }}
        />
      </SplitPreview>
    </CodeConnectionWrapper>
  );
};

const CodeConnectionWrapper = styled.div({
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  header: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
});
