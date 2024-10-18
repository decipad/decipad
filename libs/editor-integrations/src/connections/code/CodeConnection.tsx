/* eslint-disable no-param-reassign */
import type { FC } from 'react';
import { useState } from 'react';
import {
  CodeEditor,
  TabsContent,
  TabsRoot,
  TextAndIconButton,
  TabsList,
  TabsTrigger,
  LiveCode,
  ContentEditableInput,
  SegmentButtons,
  cssVar,
} from '@decipad/ui';
import { useResourceUsage } from '@decipad/react-contexts';
import { Play } from 'libs/ui/src/icons/Play';
import { assertInstanceOf } from '@decipad/utils';
import { ConnectionProps } from '../types';
import styled from '@emotion/styled';
import { CodeRunner } from '../../runners';
import { codePlaceholder } from '@decipad/editor-utils';
import { PortalledPreview } from '../ResultPreview';
import { css } from '@emotion/react';
import {
  ImperativePanelHandle,
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";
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
        <SegmentButtons buttons={[
          {
            children: (
              <TextAndIconButton
                text="Run" size="fit" color="default" iconPosition="left"
                disabled={queries.hasReachedLimit}
              >
                <Play />
              </TextAndIconButton>),
            onClick: onRun
          }
        ]} />
      </header >
      <PanelGroup direction="horizontal">
        <Panel css={PanelStyle} >
          <CodeEditor
            lang="javascript"
            code={code}
            setCode={(newCode) => {
              runner.setOptions({ runner: { code: newCode } });
              setCode(newCode);
            }}
          />
        </Panel>
        <PanelResizeHandle css={PanelResizeHandleStyle} />
        <Panel css={PanelStyle} collapsible minSize={20} >
          <PortalledPreview
            {...props}
            varNameInput={<></>}
          />
        </Panel>
      </PanelGroup>
    </CodeConnectionWrapper >
  );
};

const PanelResizeHandleStyle = css({
  //width: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '::after': {
    content: '" "',
    display: 'inline-block',
    maxHeight: '5em',
    height: '100%',
    width: '4px',
    margin: '0 4px',
    background: cssVar("borderDefault"),
  }
});

const PanelStyle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '16px',
  border: `1px solid ${cssVar("borderDefault")}`,
  overflow: 'clip',
  "&[data-panel-size=\"0.0\"]": {
    border: "none",
  }
});

const CodeConnectionWrapper = styled.div({
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  '[role=tabpanel]': {
    display: 'contents',
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
  }
});
