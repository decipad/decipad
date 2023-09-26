import styled from '@emotion/styled';
import { FC, useEffect, useRef, useState } from 'react';
import { componentCssVars, cssVar } from '../../primitives';

export interface TabsProps {
  readonly tabs: Array<{ id: string; name: string }>;
  readonly activeTabId: string;
  readonly onClick: (id: string) => void;
  readonly onCreateTab: () => string;
  readonly onRenameTab: (tabId: string, name: string) => void;
  readonly onDeleteTab: (tabId: string) => void;
}

export const Tabs: FC<TabsProps> = ({
  tabs,
  activeTabId,
  onClick,
  onCreateTab,
  onRenameTab,
  onDeleteTab,
}) => {
  const [newTabId, setNewTabId] = useState<string | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (newTabId) {
      inputRef.current?.focus();
    }
  }, [newTabId]);

  return (
    <Main>
      {tabs.map(({ id, name }) => {
        if (id === newTabId) {
          return (
            <NewTab key={id}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const value = inputRef.current?.value;
                  if (value == null) return;

                  onRenameTab(newTabId, value);
                  setNewTabId(undefined);
                }}
              >
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Name..."
                  pattern=".*[^ ].*"
                  required
                />
                <input type="submit" hidden />
              </form>
            </NewTab>
          );
        }

        return (
          <SingleTab
            key={id}
            isActive={id === activeTabId}
            onClick={() => onClick(id)}
          >
            {name}
            <button
              onClick={() => {
                onDeleteTab(id);
              }}
            >
              D
            </button>
          </SingleTab>
        );
      })}
      <button
        onClick={() => {
          const id = onCreateTab();
          setNewTabId(id);
        }}
      >
        Create tab
      </button>
    </Main>
  );
};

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

const NewTab = styled.div({
  width: '110px',
  height: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '16px',
  input: {
    width: '100%',
    border: 0,
    borderRadius: '4px',
    padding: '4px',
  },
});
