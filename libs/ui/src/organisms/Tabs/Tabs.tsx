import styled from '@emotion/styled';
import { FC } from 'react';
import { componentCssVars, cssVar } from '../../primitives';

export interface TabsProps {
  readonly tabs: Array<{ id: string; name: string }>;
  readonly activeTabId: number;
  readonly onClick: (index: number) => void;
  readonly onCreateTab: () => void;
}

export const Tabs: FC<TabsProps> = ({
  tabs,
  activeTabId,
  onClick,
  onCreateTab,
}) => (
  <Main>
    {tabs.map(({ id, name }, index) => (
      <SingleTab
        key={id}
        isActive={index === activeTabId}
        onClick={() => onClick(index)}
      >
        {name}
      </SingleTab>
    ))}
    <button onClick={onCreateTab}>Create tab</button>
  </Main>
);

const Main = styled.div({
  zIndex: 10,
  width: '100%',
  overflowX: 'auto',
  display: 'flex',
  height: '40px',
  backgroundColor: componentCssVars('ButtonTertiaryDefaultBackground'),
  borderBottomLeftRadius: '16px',
  borderBottomRightRadius: '16px',
});

const SingleTab = styled.div<{ isActive: boolean }>((props) => ({
  width: '110px',
  height: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '16px',
  ...(props.isActive && {
    backgroundColor: cssVar('backgroundMain'),
    borderRadius: '0px 0px 16px 16px',
  }),
}));
