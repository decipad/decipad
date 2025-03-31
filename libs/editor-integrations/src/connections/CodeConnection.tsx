/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useState } from 'react';
import {
  CodeEditor,
  TextAndIconButton,
  SegmentButtons,
  StatusLine,
  VoidBlock,
} from '@decipad/ui';
import { useResourceUsage } from '@decipad/react-contexts';
import { Play } from 'libs/ui/src/icons/Play';
import styled from '@emotion/styled';
import { codePlaceholder } from '@decipad/editor-utils';
import { ConnectionProps } from './types';

export const CodeConnection: FC<ConnectionProps<'codeconnection'>> = ({
  runner,
  onRun,
  onSave,
  info,
}) => {
  const [code, setCode] = useState(
    runner.options.runner.code ?? codePlaceholder()
  );
  const { queries } = useResourceUsage();

  return (
    <CodeConnectionWrapper>
      <header>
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
      <VoidBlock dontPreventDefault>
        <CodeEditor
          lang="javascript"
          code={code}
          setCode={(newCode) => {
            runner.setOptions({ runner: { code: newCode } });
            setCode(newCode);
          }}
          onRun={onRun}
          onSave={onSave}
        />
      </VoidBlock>
      <footer>
        <StatusLine type="javascript" logs={info} />
      </footer>
    </CodeConnectionWrapper>
  );
};

const CodeConnectionWrapper = styled.div({
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  alignItems: 'end',
  position: 'relative',

  '> div': {
    width: '100%',
  },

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
